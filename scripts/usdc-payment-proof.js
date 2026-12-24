#!/usr/bin/env node
/*
 * RescueRails USDC payment proof (Stellar TESTNET only, experimental feature).
 *
 * Circle's testnet USDC faucet is web/captcha-only, so this script obtains
 * testnet USDC the scriptable way: a path payment on the testnet DEX
 * (XLM -> Circle-issuer USDC, order book checked live). Then:
 *   1. Fresh in-memory sender + campaign keypairs (secrets never printed/saved).
 *   2. Friendbot funds both; both add the Circle testnet USDC trustline.
 *   3. Sender path-receives 1 USDC from the DEX (sendMax 100 test XLM).
 *   4. Sender pays 1 USDC to the campaign account, memo RR:milo-rescue.
 *   5. Horizon verifies the campaign USDC balance.
 * The seeded demo campaign account still has no USDC trustline, so USDC in
 * the demo UI remains labelled experimental; this proves the payment rail.
 *
 * Run: npm install && node scripts/usdc-payment-proof.js
 */
const StellarSdk = require('@stellar/stellar-sdk');
const USDC = new StellarSdk.Asset('USDC',
  'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5');
const HORIZON = 'https://horizon-testnet.stellar.org';
const server = new StellarSdk.Horizon.Server(HORIZON);

async function friendbot(pub) {
  const r = await fetch('https://friendbot.stellar.org?addr=' + encodeURIComponent(pub));
  if (!r.ok) throw new Error('Friendbot failed: ' + r.status);
}
async function submit(kp, ops, memo) {
  const acc = await server.loadAccount(kp.publicKey());
  const b = new StellarSdk.TransactionBuilder(acc, {
    fee: StellarSdk.BASE_FEE, networkPassphrase: StellarSdk.Networks.TESTNET });
  ops(b);
  if (memo) b.addMemo(StellarSdk.Memo.text(memo));
  const tx = b.setTimeout(120).build(); tx.sign(kp);
  return server.submitTransaction(tx);
}
async function main() {
  const sender = StellarSdk.Keypair.random();
  const campaign = StellarSdk.Keypair.random();
  console.log('Sender (public):  ', sender.publicKey());
  console.log('Campaign (public):', campaign.publicKey());
  await friendbot(sender.publicKey()); await friendbot(campaign.publicKey());
  for (const kp of [sender, campaign])
    await submit(kp, b => b.addOperation(
      StellarSdk.Operation.changeTrust({ asset: USDC })), 'RR:usdc-trustline');
  console.log('USDC trustlines added on both accounts.');
  const buy = await submit(sender, b => b.addOperation(
    StellarSdk.Operation.pathPaymentStrictReceive({
      sendAsset: StellarSdk.Asset.native(), sendMax: '100',
      destination: sender.publicKey(), destAsset: USDC, destAmount: '1', path: [],
    })), 'RR:usdc-dex-buy');
  console.log('DEX path payment (XLM -> 1 USDC) tx:', buy.hash);
  const pay = await submit(sender, b => b.addOperation(
    StellarSdk.Operation.payment({
      destination: campaign.publicKey(), asset: USDC, amount: '1' })),
    'RR:milo-rescue');
  console.log('USDC donation payment tx:', pay.hash);
  const check = await (await fetch(HORIZON + '/accounts/' + campaign.publicKey())).json();
  const line = check.balances.find(x => x.asset_code === 'USDC' &&
    x.asset_issuer === USDC.getIssuer());
  if (!line || parseFloat(line.balance) < 1) throw new Error('Campaign USDC balance not verified');
  console.log('Horizon verified campaign USDC balance:', line.balance);
  console.log(JSON.stringify({ sender: sender.publicKey(), campaign: campaign.publicKey(),
    dexBuyTx: buy.hash, usdcPaymentTx: pay.hash, campaignUsdcBalance: line.balance }, null, 2));
}
main().catch(e => {
  console.error('Error:', e.response?.data?.extras?.result_codes || e.message);
  process.exit(1);
});
