const assert = require('assert');
const L = require('./helpers').loadLogic();
const ACCT = 'GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK';
const MUX = L.muxedAddress(ACCT, 1);

// Slug cap 19 so RR:<slug>:MATCH fits the 28-byte memo limit
assert.strictEqual(L.slugifyCampaignId('A Very Long Campaign Name Here!!').length <= 19, true);
assert.strictEqual(L.memoFor(L.slugifyCampaignId('A Very Long Campaign Name Here'), true).length <= 28, true);
assert.ok(L.memoFor('x'.repeat(40), true).endsWith(':MATCH'));

// escapeHtml neutralises markup in titles/memos
assert.strictEqual(L.escapeHtml('<img src=x onerror="a">\'&'),
  '&lt;img src=x onerror=&quot;a&quot;&gt;&#39;&amp;');
assert.strictEqual(L.escapeHtml(null), '');

// Stroops BigInt math: exact beyond float precision, 7dp parsing/formatting
assert.strictEqual(L.toStroops('25.0000000'), 250000000n);
assert.strictEqual(L.toStroops('0.0000001'), 1n);
assert.strictEqual(L.toStroops('junk'), 0n);
assert.strictEqual(L.formatStroops(1000000000n), '100.0000000');
assert.strictEqual(L.formatStroops(L.toStroops('123456789.1234567') + 1n), '123456789.1234568');

// Inflow filter: outbound payment with campaign memo must not count; muxed counts
const pays = [
  { amount: '25', from: 'GA', to: ACCT, memo: 'RR:milo-rescue', asset_type: 'native' },
  { amount: '25', from: ACCT, to: 'GOTHER', memo: 'RR:milo-rescue', asset_type: 'native' },
  { amount: '10', from: 'GB', to: ACCT, to_muxed: MUX, memo: 'RR:milo-rescue:MATCH', asset_type: 'native' },
  { amount: '99', from: 'GC', to: 'GOTHER', to_muxed: 'MOTHER', memo: 'RR:milo-rescue', asset_type: 'native' },
];
const s = L.summarise(pays, 'milo-rescue', ACCT, MUX);
assert.strictEqual(s.totalStroops, '350000000');
assert.strictEqual(s.matchedStroops, '100000000');
assert.strictEqual(s.count, 2);
assert.strictEqual(L.isInflow({ to_muxed: MUX }, ACCT, MUX), true);
assert.strictEqual(L.isInflow({ to: 'GOTHER' }, ACCT, MUX), false);

// Pending escrow summariser: native + claimant only, separate from raised
const esc = L.summariseEscrow([
  { id: 'b1', asset: 'native', amount: '25.0000000', claimants: [{ destination: ACCT }] },
  { id: 'b2', asset: 'native', amount: '5', claimants: [{ destination: 'GOTHER' }] },
  { id: 'b3', asset: 'USDC:GBBD', amount: '7', claimants: [{ destination: ACCT }] },
], ACCT);
assert.deepStrictEqual(esc, { total: 25, totalStroops: '250000000', count: 1, ids: ['b1'] });

// Receipt carries match hash when present
assert.ok(L.receiptText({ id: 'milo-rescue', title: 'Milo' }, 25, 'XLM', 'aaa', 'bbb')
  .includes('Match transaction: https://stellar.expert/explorer/testnet/tx/bbb'));

// UI wiring invariants
for (const needle of ['join=transactions', 'claimable_balances?claimant=',
  'escrowMatch', 'escrowCreateBtn', 'createClaimableBalance', 'claimClaimableBalance',
  "document.documentElement.dir=isRtlLang(code)?'rtl':'ltr'", "id=\"langSel\"",
  "localStorage.setItem('rescuerails-lang',code)",
  "$('campaignSel').onchange", "$('donateBtn').disabled=true",
  'box-sizing:border-box', 'CAP-23', 'CAP-27', 'experimental'])
  assert.ok(L.html.includes(needle), 'index.html missing: ' + needle);
for (const banned of ['SEP-27', 'claimable balance, SEP-23', 'escrow (SEP-23)'])
  assert.ok(!L.html.includes(banned), 'index.html still contains: ' + banned);
// No second transactions fetch in ledger
assert.ok(!L.html.includes("/transactions?limit=100"), 'ledger must use join=transactions single fetch');
console.log('qa-fixes.test.js PASS');
// v5 judge-path / human-hook invariants
assert.ok(L.html.includes('Try it in 60 seconds'), 'try60 section');
assert.ok(L.html.indexOf('id="try60"') < L.html.indexOf('id="campaigns"'), 'try60 near top');
assert.ok(L.html.includes('500 street cats') && L.html.includes('200+ cats at home and office') && L.html.includes('$1,500 a month'), 'pilot hook');
assert.ok(L.html.includes('interview video is in progress, not yet published'), 'honest video label');
assert.ok(L.html.includes('Why native Stellar primitives'), 'native framing');
assert.ok(L.html.includes('USDC is experimental'), 'usdc label');
// Header: title left, language dropdown top-right, mobile stacks
assert.ok(L.html.includes('class="topbar"') && L.html.includes('class="langbox"'), 'topbar/langbox');
assert.ok(L.html.indexOf('<h1>') < L.html.indexOf('id="langSel"'), 'title before dropdown');
assert.ok(L.html.includes('justify-content:space-between') && L.html.includes('@media(max-width:560px)'), 'responsive topbar');
// Redesign: warm hero, paw graphics, stat chips, animated progress, reduced motion
for (const needle of ['hero-paws', 'class="stats"', 'campaign-card', 'prefers-reduced-motion',
  'role="progressbar"', 'linear-gradient(135deg,#f59e0b,#ec4899'])
  assert.ok(L.html.includes(needle), 'redesign missing: ' + needle);

// QA 6.4 fixes: amount validation, hero CTA, proof-account disclosure, memo note
assert.strictEqual(L.validateAmount(0), null);
assert.strictEqual(L.validateAmount(-5), null);
assert.strictEqual(L.validateAmount(1001), null);
assert.strictEqual(L.validateAmount('junk'), null);
assert.strictEqual(L.validateAmount(25), 25);
assert.strictEqual(L.validateAmount(1000), 1000);
assert.ok(!L.sep7Uri({id:'milo-rescue',account:ACCT}, 0).includes('amount='));
assert.ok(!L.sep7Uri({id:'milo-rescue',account:ACCT}, 999999).includes('amount='));
assert.strictEqual(L.maskAddress(ACCT), 'GDNQBQ…ILBK');
for (const needle of ['hero-cta','heroCta','proofSeparate','memoNote','UlI6bWlsby1yZXNjdWU=',
  'sharedOperator','loadingTotal','raised:null','data-amount-error','amountError',
  'matchHelp','titleMilo','showSep7','ledgerShowing','mine.slice(0,10)'])
  assert.ok(L.html.includes(needle), 'QA fix missing: ' + needle);
assert.ok(L.html.indexOf('hero-cta') < L.html.indexOf('id="mission"'), 'Milo hero above mission');
assert.ok(!L.html.includes('>0.00</b>'), 'no 0.00 first paint');
console.log('qa-6.4 fixes PASS');
