#!/usr/bin/env node
/*
 * RescueRails judge verification (Stellar TESTNET, READ-ONLY).
 * Checks the five Milo proof transactions on Horizon: successful, memo,
 * payment amount/asset/destination. No keys, no signing, nothing submitted.
 *   node scripts/verify-proof.js
 * Exits non-zero if any proof does not match. Needs internet (Horizon).
 */
const HORIZON = 'https://horizon-testnet.stellar.org';
const CAMPAIGN_ACCOUNT = 'GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK';
const PROOFS = [
  { label: 'Donation', amount: '25.0000000', memo: 'RR:milo-rescue',
    hash: '08fb3e764209f393543a3c5f3527f46ebbb3f9c52f9beadb9cf2c0af7b98ea1f' },
  { label: 'Brand match', amount: '25.0000000', memo: 'RR:milo-rescue:MATCH',
    hash: 'aaf361ed5877e86f778d368f6e0160bfec417a719e42c160f6df63d2432ecac4' },
  { label: 'SEP-7 QR wallet donation', amount: '25.0000000', memo: 'RR:milo-rescue',
    hash: '187ccaf9b7482bdf5e59949a8dddfe135dd985978ef5bfa5a4a8f6e3c44b5e89' },
  { label: 'E2E video SEP-7 QR donation', amount: '25.0000000', memo: 'RR:milo-rescue',
    hash: '8fee306bf691698cf6cfc046e6b93a0f42719ebe3a1008b2c91b8bd5ba7961c9' },
  { label: 'Wallet-validation donation 2026-12-26', amount: '1.0000000', memo: 'RR:milo-rescue',
    hash: '40136bb014efdcac4fe192942d9fca7e709e728446fe6ed303ab1b1e023f7f3f' },
];

// Pure check, unit-tested offline: tx = Horizon transaction, payments = records.
function evaluate(proof, tx, payments) {
  const errors = [];
  if (!tx || tx.successful !== true) errors.push('not successful');
  if (!tx || tx.memo !== proof.memo) errors.push('memo mismatch: ' + (tx && tx.memo));
  const pay = (payments || []).find(p => p.type === 'payment' && p.to === CAMPAIGN_ACCOUNT);
  if (!pay) errors.push('no payment to campaign account');
  else {
    if (pay.amount !== proof.amount) errors.push('amount mismatch: ' + pay.amount);
    if (pay.asset_type !== 'native') errors.push('asset not native XLM: ' + pay.asset_type);
  }
  return errors;
}

async function main() {
  let total = 0, failed = 0;
  for (const proof of PROOFS) {
    const txRes = await fetch(HORIZON + '/transactions/' + proof.hash);
    if (!txRes.ok) throw new Error('Horizon tx ' + proof.hash + ': HTTP ' + txRes.status);
    const tx = await txRes.json();
    const payRes = await fetch(HORIZON + '/transactions/' + proof.hash + '/payments?limit=100');
    if (!payRes.ok) throw new Error('Horizon payments ' + proof.hash + ': HTTP ' + payRes.status);
    const payments = (await payRes.json())._embedded.records;
    const errors = evaluate(proof, tx, payments);
    if (errors.length) { failed++; console.log('FAIL', proof.label, proof.hash, errors.join('; ')); }
    else { total += parseFloat(proof.amount); console.log('OK  ', proof.label, proof.amount, 'test XLM', proof.memo, proof.hash); }
  }
  console.log('Verified total:', total.toFixed(7), 'test XLM (expected 101.0000000 = 101/500)');
  if (failed || total !== 101) process.exit(1);
  console.log('All 5 Milo proof transactions verified on Horizon testnet.');
}

if (require.main === module) main().catch(e => { console.error('Error:', e.message); process.exit(1); });
module.exports = { PROOFS, CAMPAIGN_ACCOUNT, evaluate };
