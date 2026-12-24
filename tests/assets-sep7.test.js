const assert = require('assert');
const L = require('./helpers').loadLogic();
const ACCT = 'GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK';
const c = { id: 'milo-rescue', account: ACCT, title: 'Milo', goal: 500 };

// SEP-7 round-trip (QR payload decode): XLM has no asset params, USDC carries issuer
for (const [asset, amount] of [['XLM', 25], ['USDC', 10], ['XLM', 0]]) {
  const uri = L.sep7Uri(c, amount, asset);
  const back = L.parseSep7Uri(uri);
  assert.strictEqual(back.destination, ACCT);
  assert.strictEqual(back.memo, 'RR:milo-rescue');
  assert.strictEqual(back.memo_type, 'MEMO_TEXT');
  assert.strictEqual(back.network_passphrase, 'Test SDF Network ; September 2015');
  assert.strictEqual(back.amount, amount > 0 ? String(amount) : null);
  if (asset === 'USDC') {
    assert.strictEqual(back.asset_code, 'USDC');
    assert.strictEqual(back.asset_issuer, 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5');
  } else {
    assert.strictEqual(back.asset_code, null);
    assert.strictEqual(back.asset_issuer, null);
  }
}
assert.strictEqual(L.parseSep7Uri('https://example.com'), null);
assert.strictEqual(L.ASSETS.USDC.issuer.length, 56);

// Per-asset totals never mix; XLM headline excludes USDC
const payments = [
  { amount: '25', from: 'GA', memo: 'RR:milo-rescue', asset_type: 'native' },
  { amount: '25', from: 'GB', memo: 'RR:milo-rescue:MATCH', asset_type: 'native' },
  { amount: '10', from: 'GA', memo: 'RR:milo-rescue', asset_type: 'credit_alphanum4',
    asset_code: 'USDC', asset_issuer: L.ASSETS.USDC.issuer },
  { amount: '7', from: 'GC', memo: 'RR:milo-rescue', asset_type: 'credit_alphanum4',
    asset_code: 'USDC', asset_issuer: 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF' },
  { amount: '99', from: 'GD', memo: 'RR:other', asset_type: 'native' },
];
assert.deepStrictEqual(L.summarise(payments, 'milo-rescue'),
  { total: 50, totalStroops: '500000000', matched: 25, matchedStroops: '250000000', count: 2, donors: 2 });
const by = L.summariseByAsset(payments, 'milo-rescue');
assert.strictEqual(by.XLM.total, 50);
assert.strictEqual(by.USDC.total, 10); // only Circle-issuer USDC counts as USDC
assert.strictEqual(by.USDC.count, 1);
console.log('assets-sep7.test.js PASS');
