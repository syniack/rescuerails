#!/usr/bin/env node
/*
 * RescueRails on-chain proof (Stellar TESTNET only).
 *
 * What it does:
 *   1. Generates a FRESH random donor keypair in memory (no existing account,
 *      no stored secret anywhere; the secret is never printed or saved).
 *   2. Funds it with test XLM via Friendbot.
 *   3. Sends a 25 test-XLM donation to the public demo campaign account with
 *      memo RR:milo-rescue, then a 25 test-XLM brand-match payment with memo
 *      RR:milo-rescue:MATCH.
 *   4. Prints both transaction hashes + Stellar Expert (testnet) links.
 *
 * The demo campaign account's secret is NOT needed and NOT used — receiving
 * payments needs only its public key. Test XLM has no monetary value.
 *
 * Run (only after owner approval):
 *   npm install @stellar/stellar-sdk@13.3.0   # one-time, in this folder
 *   node scripts/proof-testnet.js
 */
const StellarSdk = require('@stellar/stellar-sdk');

const CAMPAIGN_ACCOUNT = 'GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK';
const CAMPAIGN_ID = 'milo-rescue';
const AMOUNT = '25';

async function main() {
  const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
  const donor = StellarSdk.Keypair.random(); // secret stays in memory only
  console.log('Fresh testnet donor:', donor.publicKey());

  const fb = await fetch('https://friendbot.stellar.org?addr=' + encodeURIComponent(donor.publicKey()));
  if (!fb.ok) throw new Error('Friendbot failed: ' + fb.status);
  console.log('Friendbot funded donor with test XLM.');

  async function pay(memo) {
    const acc = await server.loadAccount(donor.publicKey());
    const tx = new StellarSdk.TransactionBuilder(acc, {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase: StellarSdk.Networks.TESTNET, // pinned: never mainnet
    })
      .addOperation(StellarSdk.Operation.payment({
        destination: CAMPAIGN_ACCOUNT,
        asset: StellarSdk.Asset.native(),
        amount: AMOUNT,
      }))
      .addMemo(StellarSdk.Memo.text(memo))
      .setTimeout(60)
      .build();
    tx.sign(donor);
    return server.submitTransaction(tx);
  }

  const donation = await pay('RR:' + CAMPAIGN_ID);
  console.log('Donation tx:', donation.hash);
  console.log('  https://stellar.expert/explorer/testnet/tx/' + donation.hash);
  const match = await pay('RR:' + CAMPAIGN_ID + ':MATCH');
  console.log('Match tx:   ', match.hash);
  console.log('  https://stellar.expert/explorer/testnet/tx/' + match.hash);
  console.log('Paste both hashes into README "On-chain proof" and SUBMISSION.md.');
}

main().catch(e => {
  console.error('Error:', e.response?.data?.extras?.result_codes || e.message);
  process.exit(1);
});
