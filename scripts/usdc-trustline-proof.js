#!/usr/bin/env node
/*
 * RescueRails USDC trustline proof (Stellar TESTNET only).
 *
 * Creates a fresh in-memory account, funds it via Friendbot, adds a trustline
 * to Circle (Centre) testnet USDC, and verifies the trustline on Horizon.
 * This proves the receiving-side setup a campaign needs before USDC donations
 * can land. It does NOT prove a USDC payment: that also needs a sender who
 * holds testnet USDC (Circle faucet), which is not claimed here.
 *
 * Issuer verified on Horizon testnet 2026-12-23: account home_domain centre.io.
 * Secrets are never printed or saved; only public account/hash print.
 *
 * Run: npm install && node scripts/usdc-trustline-proof.js
 */
const StellarSdk = require('@stellar/stellar-sdk');
const USDC_ISSUER = 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5';
const HORIZON = 'https://horizon-testnet.stellar.org';

async function main() {
  const server = new StellarSdk.Horizon.Server(HORIZON);
  const kp = StellarSdk.Keypair.random(); // secret stays in memory only
  console.log('Fresh testnet account (public):', kp.publicKey());
  const fb = await fetch('https://friendbot.stellar.org?addr=' + encodeURIComponent(kp.publicKey()));
  if (!fb.ok) throw new Error('Friendbot failed: ' + fb.status);
  console.log('Friendbot funded account with test XLM.');

  const acc = await server.loadAccount(kp.publicKey());
  const tx = new StellarSdk.TransactionBuilder(acc, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: StellarSdk.Networks.TESTNET, // pinned: never mainnet
  })
    .addOperation(StellarSdk.Operation.changeTrust({
      asset: new StellarSdk.Asset('USDC', USDC_ISSUER),
    }))
    .addMemo(StellarSdk.Memo.text('RR:usdc-trustline'))
    .setTimeout(120).build();
  tx.sign(kp);
  const res = await server.submitTransaction(tx);
  console.log('Trustline tx:', res.hash);

  const check = await (await fetch(HORIZON + '/accounts/' + kp.publicKey())).json();
  const line = check.balances.find(b => b.asset_code === 'USDC' && b.asset_issuer === USDC_ISSUER);
  if (!line) throw new Error('USDC trustline not found on Horizon after submit');
  console.log('Horizon verified USDC trustline, balance:', line.balance);
  console.log(JSON.stringify({ account: kp.publicKey(), usdcIssuer: USDC_ISSUER,
    trustlineTx: res.hash, usdcBalance: line.balance }, null, 2));
}
main().catch(e => {
  console.error('Error:', e.response?.data?.extras?.result_codes || e.message);
  process.exit(1);
});
