#!/usr/bin/env node
/*
 * RescueRails claimable-balance match escrow proof (Stellar TESTNET only).
 *
 * Demonstrates CAP-23 claimable balances as sponsor-match escrow:
 *   1. Fresh in-memory keypairs: sponsor, campaign, sponsor-refund.
 *      Secrets are never printed or saved; only public accounts/hashes print.
 *   2. All three funded via Friendbot (test XLM, no monetary value).
 *   3. Escrow A (25 test XLM): campaign may claim BEFORE expiry
 *      (predicateBeforeAbsoluteTime), refund account may reclaim
 *      NOT(before expiry). Campaign claims immediately (goal-met path).
 *   4. Escrow B (5 test XLM, short expiry): nobody claims; after expiry the
 *      refund account reclaims (goal-missed path).
 *   5. Each step verified against Horizon; prints public tx hashes only.
 *
 * Run: npm install && node scripts/claimable-escrow-proof.js
 */
const StellarSdk = require('@stellar/stellar-sdk');

const HORIZON = 'https://horizon-testnet.stellar.org';
const server = new StellarSdk.Horizon.Server(HORIZON);
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function friendbot(pub) {
  const r = await fetch('https://friendbot.stellar.org?addr=' + encodeURIComponent(pub));
  if (!r.ok) throw new Error('Friendbot failed for ' + pub + ': ' + r.status);
}
async function submit(sourceKp, buildOps, memo) {
  const acc = await server.loadAccount(sourceKp.publicKey());
  const b = new StellarSdk.TransactionBuilder(acc, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: StellarSdk.Networks.TESTNET, // pinned: never mainnet
  });
  buildOps(b);
  if (memo) b.addMemo(StellarSdk.Memo.text(memo));
  const tx = b.setTimeout(120).build();
  tx.sign(sourceKp);
  return server.submitTransaction(tx);
}
async function claimableFor(claimant) {
  const r = await fetch(HORIZON + '/claimable_balances?claimant=' + claimant + '&limit=50');
  if (!r.ok) throw new Error('Horizon claimable_balances HTTP ' + r.status);
  const d = await r.json();
  return d._embedded.records;
}
function escrowClaimants(campaignPub, refundPub, expiryUnix) {
  return [
    new StellarSdk.Claimant(campaignPub,
      StellarSdk.Claimant.predicateBeforeAbsoluteTime(String(expiryUnix))),
    new StellarSdk.Claimant(refundPub,
      StellarSdk.Claimant.predicateNot(
        StellarSdk.Claimant.predicateBeforeAbsoluteTime(String(expiryUnix)))),
  ];
}
async function createEscrow(sponsor, campaign, refund, amount, expiryUnix, memo) {
  const before = new Set((await claimableFor(campaign.publicKey())).map(x => x.id));
  const res = await submit(sponsor, b => b.addOperation(
    StellarSdk.Operation.createClaimableBalance({
      asset: StellarSdk.Asset.native(), amount: String(amount),
      claimants: escrowClaimants(campaign.publicKey(), refund.publicKey(), expiryUnix),
    })), memo);
  const fresh = (await claimableFor(campaign.publicKey())).filter(x => !before.has(x.id));
  if (fresh.length !== 1) throw new Error('Expected 1 new claimable balance, got ' + fresh.length);
  return { createHash: res.hash, balanceId: fresh[0].id, record: fresh[0] };
}
async function claim(kp, balanceId, memo) {
  const res = await submit(kp, b => b.addOperation(
    StellarSdk.Operation.claimClaimableBalance({ balanceId })), memo);
  const check = await fetch(HORIZON + '/claimable_balances/' + balanceId);
  if (check.status !== 404) throw new Error('Balance still exists after claim: HTTP ' + check.status);
  return res.hash;
}

async function main() {
  const sponsor = StellarSdk.Keypair.random();
  const campaign = StellarSdk.Keypair.random();
  const refund = StellarSdk.Keypair.random();
  console.log('Sponsor (public): ', sponsor.publicKey());
  console.log('Campaign (public):', campaign.publicKey());
  console.log('Refund (public):  ', refund.publicKey());
  for (const kp of [sponsor, campaign, refund]) await friendbot(kp.publicKey());
  console.log('Friendbot funded all three with test XLM.');

  // Escrow A: goal-met path, campaign claims before expiry.
  const expiryA = Math.floor(Date.now() / 1000) + 3600;
  const a = await createEscrow(sponsor, campaign, refund, 25, expiryA, 'RR:milo-rescue:ESCROW');
  console.log('Escrow A created 25 test XLM, expiry', new Date(expiryA * 1000).toISOString());
  console.log('  balanceId:', a.balanceId);
  console.log('  create tx:', a.createHash);
  const claimHash = await claim(campaign, a.balanceId, 'RR:milo-rescue:CLAIM');
  console.log('Escrow A claimed by campaign. claim tx:', claimHash);

  // Escrow B: goal-missed path, refund reclaims after short expiry.
  const expiryB = Math.floor(Date.now() / 1000) + 25;
  const b = await createEscrow(sponsor, campaign, refund, 5, expiryB, 'RR:milo-rescue:ESCROW');
  console.log('Escrow B created 5 test XLM, expiry', new Date(expiryB * 1000).toISOString());
  console.log('  balanceId:', b.balanceId);
  console.log('  create tx:', b.createHash);
  const waitMs = expiryB * 1000 - Date.now() + 6000;
  if (waitMs > 0) { console.log('Waiting for expiry (' + Math.round(waitMs / 1000) + 's)…'); await sleep(waitMs); }
  const reclaimHash = await claim(refund, b.balanceId, 'RR:milo-rescue:RECLAIM');
  console.log('Escrow B reclaimed by refund account. reclaim tx:', reclaimHash);

  console.log('\nProof summary (public only):');
  console.log(JSON.stringify({
    sponsor: sponsor.publicKey(), campaign: campaign.publicKey(), refund: refund.publicKey(),
    escrowA: { amount: '25', balanceId: a.balanceId, createTx: a.createHash, claimTx: claimHash, expiry: expiryA },
    escrowB: { amount: '5', balanceId: b.balanceId, createTx: b.createHash, reclaimTx: reclaimHash, expiry: expiryB },
  }, null, 2));
}
main().catch(e => {
  console.error('Error:', e.response?.data?.extras?.result_codes || e.message);
  process.exit(1);
});
