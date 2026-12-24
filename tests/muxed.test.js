const assert = require('assert');
const { muxedAddress, parseMuxedAddress } = require('./helpers').loadLogic();
const ACCT = 'GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK';
// Test vectors generated with @stellar/stellar-sdk 13.3.0 MuxedAccount (CAP-27)
const VECTORS = {
  '0': 'MDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVIAAAAAAAAAAAABHBI',
  '1': 'MDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVIAAAAAAAAAAAAFXQI',
  '2': 'MDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVIAAAAAAAAAAAAIGDI',
  '3': 'MDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVIAAAAAAAAAAAAMWSI',
  '123456789': 'MDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVIAAAAAAAOW6NCXAMS',
};
for (const [id, addr] of Object.entries(VECTORS)) {
  assert.strictEqual(muxedAddress(ACCT, id), addr, 'encode id ' + id);
  assert.strictEqual(addr.length, 69);
  assert.deepStrictEqual(parseMuxedAddress(addr), { account: ACCT, id }, 'decode id ' + id);
}
// Campaign ids 1/2/3 are distinct addresses over the same base account
assert.strictEqual(new Set([1, 2, 3].map(i => muxedAddress(ACCT, i))).size, 3);
// Corrupted checksum / wrong version must throw, not silently parse
assert.throws(() => parseMuxedAddress(VECTORS['1'].slice(0, -1) + 'A'));
assert.throws(() => parseMuxedAddress(ACCT));
assert.throws(() => muxedAddress(ACCT, -1));
assert.throws(() => muxedAddress('not-an-account', 1));
console.log('muxed.test.js PASS');
