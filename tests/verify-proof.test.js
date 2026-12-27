#!/usr/bin/env node
// Offline tests for scripts/verify-proof.js (read-only judge verification).
const assert = require('assert');
const fs = require('fs');
const { PROOFS, CAMPAIGN_ACCOUNT, evaluate } = require('../scripts/verify-proof.js');

assert.strictEqual(PROOFS.length, 5, 'five Milo proofs');
assert.strictEqual(PROOFS.reduce((s, p) => s + parseFloat(p.amount), 0), 101, 'proofs total 101');
const readme = fs.readFileSync(__dirname + '/../README.md', 'utf8');
const script = fs.readFileSync(__dirname + '/../scripts/verify-proof.js', 'utf8');
for (const p of PROOFS) assert.ok(readme.includes(p.hash), 'README lists ' + p.hash);
// Read-only guarantee: no signing/submission/key material in the verifier.
for (const bad of ['submitTransaction', 'Keypair', '.sign(', 'secret'])
  assert.ok(!script.includes(bad), 'verifier must stay read-only, found ' + bad);
// evaluate(): accepts a matching fixture, rejects memo/amount/failed variants.
const p = PROOFS[0];
const tx = { successful: true, memo: p.memo };
const pay = [{ type: 'payment', to: CAMPAIGN_ACCOUNT, amount: p.amount, asset_type: 'native' }];
assert.deepStrictEqual(evaluate(p, tx, pay), []);
assert.ok(evaluate(p, { successful: false, memo: p.memo }, pay).length);
assert.ok(evaluate(p, { successful: true, memo: 'RR:other' }, pay).length);
assert.ok(evaluate(p, tx, [{ ...pay[0], amount: '1.0000000' }]).length);
assert.ok(evaluate(p, tx, [{ ...pay[0], to: 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF' }]).length);
assert.ok(evaluate(p, tx, []).length);
console.log('verify-proof.test.js PASS');
