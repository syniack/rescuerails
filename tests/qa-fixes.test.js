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
  .includes('Match transaction: https://horizon-testnet.stellar.org/transactions/bbb'));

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
assert.ok(L.html.includes('he does not appear publicly, so there is no interview video'), 'honest pilot privacy label');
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

// Main re-QA fixes (2026-12-26): >7 decimals, timeout/error+retry per card,
// RTL isolate, wallet balance status, escrow expiry toggle, QR caption.
// 2. Amounts with >7 decimal places rejected explicitly, never into SEP-7.
assert.strictEqual(L.validateAmount('1.12345678'), null);
assert.strictEqual(L.validateAmount(1.12345678), null);
assert.strictEqual(L.validateAmount('0.00000001'), null);
assert.strictEqual(L.validateAmount('1.1234567'), 1.1234567);
assert.strictEqual(L.validateAmount('25.0000000'), 25);
assert.strictEqual(L.decimalPlaces('1.12345678'), 8);
assert.strictEqual(L.amountErrorKey('1.12345678'), 'amountDecimalsError');
assert.strictEqual(L.amountErrorKey('0'), 'amountError');
assert.strictEqual(L.amountErrorKey('25'), '');
assert.ok(!L.sep7Uri({id:'milo-rescue',account:ACCT}, '1.12345678').includes('amount='),
  '>7dp amount must not enter SEP-7 URI/QR');
assert.ok(L.sep7Uri({id:'milo-rescue',account:ACCT}, '1.1234567').includes('amount=1.1234567'));

// 1. Fetch timeout + per-card error/retry + disable-until-loaded.
assert.strictEqual(L.HORIZON_TIMEOUT_MS, 10000);
for (const needle of ['new AbortController()', 'fetchWithTimeout(url)',
  'data-retry-total', 'totalLoadError', 'totalDisabledReason',
  "c.loadState==='error'", "c.loadState='error'", "loadState:'loading'",
  'loadCampaignTotals', 'updateCampaignsFromPayments',
  'const enabled=valid&&loaded', 'disabled=!enabled'])
  assert.ok(L.html.includes(needle), 'timeout/retry fix missing: ' + needle);

// 3. RTL: ratios/numbers isolated LTR; plus/test-XLM fragments translated.
for (const needle of ['class="num-ltr"', 'dir="ltr"', 'unicode-bidi:isolate',
  "t('plusWord')", "t('testXlmLabel')", 'heroMiloText'])
  assert.ok(L.html.includes(needle), 'RTL fix missing: ' + needle);
assert.ok(!L.html.includes('— plus ${seed'), 'hardcoded plus must be gone');
for (const code of ['ar', 'fa', 'he']) {
  assert.ok(!L.I18N[code].statMilo.includes('test XLM'), code + ' statMilo untranslated test XLM');
  assert.notStrictEqual(L.I18N[code].plusWord, 'plus', code + ' plusWord');
  assert.notStrictEqual(L.I18N[code].testXlmLabel, 'test XLM', code + ' testXlmLabel');
}

// 4. Wallet ready status shows Horizon balance and clears stale prompt.
for (const needle of ['refreshWalletBalance', 'renderWalletStatus', 'walletBalance',
  "horizon-testnet.stellar.org/accounts/'+wallet.publicKey()",
  "b.asset_type==='native'", "t('createWalletFirst')"])
  assert.ok(L.html.includes(needle), 'wallet balance fix missing: ' + needle);

// 5. Escrow expiry hidden until escrow checkbox checked.
assert.ok(L.html.includes('id="escrowExpiryWrap" hidden'), 'escrow expiry hidden by default');
assert.ok(L.html.includes('function syncEscrowExpiry()'), 'syncEscrowExpiry');
assert.ok(L.html.includes("$('escrowExpiryWrap').hidden=!$('escrowMatch').checked"),
  'expiry visibility follows escrow checkbox');

// 6. QR caption under every QR, translated.
assert.ok(L.html.includes('data-qr-caption="${c.id}"'), 'QR caption element');
assert.ok(L.html.includes("t('qrCaption')"), 'QR caption uses i18n');
assert.ok(L.html.indexOf('data-sep7-qr="${c.id}"') < L.html.indexOf('data-qr-caption="${c.id}"'),
  'caption below QR');

// i18n parity for the new keys in all 24 languages, English default, no Urdu.
const newKeys = ['plusWord','testXlmLabel','amountDecimalsError','totalLoadError',
  'totalDisabledReason','qrCaption','walletBalance'];
assert.strictEqual(Object.keys(L.LANGUAGES).length, 24);
assert.strictEqual(Object.keys(L.LANGUAGES)[0], 'en');
assert.ok(!L.I18N.ur, 'no Urdu dictionary');
for (const code of Object.keys(L.LANGUAGES)) {
  assert.strictEqual(Object.keys(L.I18N[code]).length, Object.keys(L.I18N.en).length,
    code + ' key parity');
  for (const k of newKeys) assert.ok(L.I18N[code][k], code + ' missing ' + k);
}
console.log('main re-QA fixes PASS');

// 1b. fetchWithTimeout actually aborts a hanging fetch.
(async () => {
  const realFetch = global.fetch;
  global.fetch = (url, opts) => new Promise((_, reject) => {
    opts.signal.addEventListener('abort', () => reject(new Error('AbortError')));
  });
  try {
    await assert.rejects(() => L.fetchWithTimeout('https://example.invalid/', 20),
      /AbortError/);
  } finally { global.fetch = realFetch; }
  console.log('fetch timeout abort PASS');
})().catch(e => { console.error(e); process.exit(1); });

// Incident fix 2026-12-26: empty amount must never clamp/default/submit;
// confirm-before-signing; hero live-bound at 101/500; expiry validation;
// readable QR placeholder; stale-claim scan.
assert.strictEqual(L.validateAmount(''), null);
assert.strictEqual(L.validateAmount('   '), null);
assert.strictEqual(L.amountErrorKey(''), 'amountEmptyError');
for (const needle of ['function syncSubmitGuard()', "$('amount').oninput=syncSubmitGuard",
  "$('donateBtn').disabled=!(amtValid&&expiryValid)",
  "$('escrowCreateBtn').disabled=!amtValid",
  'function askConfirm(boxId,summary,onConfirm)', 'data-confirm-yes', 'data-confirm-no',
  "askConfirm('confirmBox'", "askConfirm('escrowConfirmBox'",
  'confirmSummaryText(', 'id="confirmBox"', 'id="escrowConfirmBox"',
  'function walletGate(outId)', 'href="#hWallet"', "t('goWalletStep')"])
  assert.ok(L.html.includes(needle), 'submit guard/confirm missing: ' + needle);
// No silent amount clamp/default anywhere in submit paths.
for (const banned of ['Math.max(1,parseFloat', "parseFloat($('amount')",
  "parseFloat($('escrowMins')", "parseFloat($('newGoal')", '||60)', 'amount||1', 'amt||1'])
  assert.ok(!L.html.includes(banned), 'silent amount default still present: ' + banned);
// Confirm summary carries exact amount/asset/campaign/memo (+expiry).
const cs = L.confirmSummaryText('donate', 'Milo — long-stay cat rescue', 25, 'XLM', 'RR:milo-rescue');
assert.ok(cs.includes('25') && cs.includes('XLM') && cs.includes('Milo') && cs.includes('RR:milo-rescue'), cs);
const ce = L.confirmSummaryText('escrow', 'Milo', 25, 'XLM', 'RR:milo-rescue', { expiry: 60 });
assert.ok(ce.includes('60') && ce.includes('RR:milo-rescue'), ce);
// Hero is live-bound: loading/error states, template placeholders, no hard-coded 100.
assert.ok(!L.html.includes('100/500') && !L.html.includes('100 / 500'),
  'index.html must not hard-code stale 100/500');
assert.ok(L.html.includes('id="heroMiloText">Milo: Loading on-chain total'),
  'hero static fallback is loading state');
assert.ok(L.html.includes('id="statMiloValue">… / 500'), 'stat chip loading state');
assert.ok(L.html.includes('function updateHeroMilo()') && L.html.includes('c.summary=summarise('),
  'hero bound to Horizon summary');
assert.ok(L.heroMiloText(null, 500, 'loading').includes('Loading'), 'hero loading text');
assert.ok(L.heroMiloText({ total: 101, count: 5, donors: 3, matched: 25 }, 500, 'loaded')
  .includes('101 / 500'), 'hero renders live 101/500');
assert.ok(L.heroMiloText({ total: 101, count: 5, donors: 3, matched: 25 }, 500, 'loaded')
  .includes('5 donations'), 'hero renders live count');
for (const code of Object.keys(L.LANGUAGES)) {
  const h = L.I18N[code].heroMilo;
  for (const ph of ['{total}', '{goal}', '{count}', '{donors}', '{matched}'])
    assert.ok(h.includes(ph), code + ' heroMilo missing ' + ph);
  assert.ok(!h.includes('100'), code + ' heroMilo stale 100');
  // Exactly one warning emoji, round-trips via textContent assignment.
  assert.strictEqual((L.I18N[code].testnetWarn.match(/⚠/g) || []).length, 1,
    code + ' testnetWarn single warning icon');
  for (const k of ['confirmDonate','confirmEscrow','confirmClaim','confirmBtn',
    'cancelBtn','expiryError','amountEmptyError','goWalletStep','qrDisabled'])
    assert.ok(L.I18N[code][k], code + ' missing ' + k);
}
assert.ok(L.html.includes("$('testnetWarn').textContent=t('testnetWarn')"),
  'warning text set (not appended) on language switch');
// Expiry validation: whole minutes 1..10080 only.
assert.strictEqual(L.validateExpiryMins('60'), 60);
assert.strictEqual(L.validateExpiryMins('1'), 1);
assert.strictEqual(L.validateExpiryMins('10080'), 10080);
for (const bad of ['', ' ', '0', '-5', '1.5', '60.0', '10081', 'junk', '1e3', null, undefined])
  assert.strictEqual(L.validateExpiryMins(bad), null, 'expiry must reject ' + bad);
assert.ok(L.html.includes('id="expiryError"') && L.html.includes("t('expiryError')"),
  'expiry error element + i18n');
// QR placeholder readable text when disabled.
assert.ok(L.html.includes('class="qr-placeholder"') && L.html.includes("t('qrDisabled')"),
  'QR placeholder text');
assert.ok(L.html.includes('.qr-placeholder{display:grid'), 'QR placeholder styling');
// Arabic status strings fully translated (no leftover test XLM fragment).
assert.ok(!L.I18N.ar.pendingIn.includes('test XLM') && !L.I18N.ar.onchainFrom.includes('test XLM'),
  'Arabic status fragments translated');
// Spanish hero/form spacing: no glued number+word in key strings.
for (const k of ['heroMilo','heroCta','amountError','amountEmptyError','confirmDonate','qrDisabled'])
  assert.ok(!/\d[a-záéíóúñ]{3,}/.test(L.I18N.es[k].replace(/\{[^}]+\}/g, '')),
    'es spacing glued in ' + k + ': ' + L.I18N.es[k]);
// Mobile hero/CTA responsive CSS present (430px falls under 560px breakpoint).
assert.ok(L.html.includes('.hero-cta{flex-direction:column;align-items:stretch}'),
  'mobile hero CTA stacks');
assert.ok(L.html.includes('.stats{grid-template-columns:repeat(2,1fr)}'),
  'mobile stat chips 2-col');
// Stale-claim scan over current-claim docs: 101/500 + incident tx present;
// any remaining 100/500 must be date-labelled on the same line (historical).
const fs2 = require('fs');
for (const doc of ['README.md', 'SUBMISSION.md', 'REVIEW_PACK_OTHER_AI.md', 'OTHER_AI_REVIEW_PROMPT.md']) {
  if (!fs2.existsSync(__dirname + '/../' + doc)) continue; // review pack is local-only, not in public repo
  const text = fs2.readFileSync(__dirname + '/../' + doc, 'utf8');
  assert.ok(text.includes('101/500') || text.includes('101 / 500'), doc + ' current 101/500 claim');
  assert.ok(text.includes('40136bb0'), doc + ' incident tx prefix');
  assert.ok(text.includes('5 donations'), doc + ' 5 donations claim');
}
for (const doc of ['README.md', 'SUBMISSION.md']) {
  for (const line of fs2.readFileSync(__dirname + '/../' + doc, 'utf8').split('\n')) {
    if (/100(\.00)?\s*\/\s*500/.test(line))
      assert.ok(/2026-12-2[345]|as of|filming|75 → 100/.test(line),
        doc + ' undated stale claim: ' + line);
  }
}
for (const doc of ['README.md', 'SUBMISSION.md']) {
  const text = fs2.readFileSync(__dirname + '/../' + doc, 'utf8');
  assert.ok(/Screenshots[^.]*2026-12-26[^.]*101\/500|screenshots\/campaigns-sep7\.png[\s\S]{0,120}2026-12-26[\s\S]{0,80}101\/500/.test(text),
    doc + ' screenshot retake claim 2026-12-26 at 101/500');
  assert.ok(!text.includes('retake at 101/500 on publish'),
    doc + ' stale screenshot-retake instruction');
}
console.log('incident fix 2026-12-26 PASS');
console.log('screenshot claim 2026-12-26 PASS');
// Main re-QA 2026-12-27: confirm microcopy, matched-included, Horizon-only, escrow structure
assert.ok((L.html.match(/data-i18n="confirmHint"/g)||[]).length>=2,'confirm hint near Send + escrow');
assert.ok(L.html.includes("matchedIncluded"),'matched included i18n');
assert.ok(!L.html.includes('Stellar Expert'),'no Stellar Expert (tx not found there)');
assert.ok(!L.html.includes('</section>\n<p id="escrowPending"'),'escrow pending inside card');
assert.ok(L.html.includes('for="escrowMins"'),'escrow expiry label linked');
console.log('main re-QA 2026-12-27 PASS');

// Arabic dual/plural + escrow label wrap (Main spot-check 2026-12-28)
L.setLang('ar');
assert.strictEqual(L.donationsWordFor(5),'تبرعات');
assert.strictEqual(L.donorsWordFor(3),'متبرعين');
assert.strictEqual(L.donationsWordFor(2),'تبرعان');
assert.strictEqual(L.donorsWordFor(2),'متبرعان');
assert.strictEqual(L.donorsWordFor(11),'متبرعًا');
const arHero=L.heroMiloText({total:101,count:5,donors:3,matched:25},500,'loaded');
assert.ok(arHero.includes('5 تبرعات')&&arHero.includes('3 متبرعين')&&!arHero.includes('متبرعان'),'ar hero plural: '+arHero);
assert.ok(arHero.includes('25 XLM تجريبي مطابق مشمول في إجمالي 101'),'ar matched included: '+arHero);
L.setLang('en');
assert.ok(L.I18N.en.escrowMatchLabel.endsWith('.')&&L.I18N.ar.escrowMatchLabel.endsWith('.'),'escrow label period');
assert.ok(L.html.includes('class="check-label"><input id="escrowMatch"'),'escrow label flex wrap');
assert.ok(!('ur' in L.LANGUAGES)&&Object.keys(L.LANGUAGES).length===24,'24 languages, no Urdu');
console.log('arabic plural + escrow label PASS');

// Pilot privacy claim 2026-12-28: rescuer does not appear publicly; no stale interview-video promise in any language/docs.
assert.ok(!L.html.includes("interview video is in progress"),"no stale interview claim html");
for (const code of Object.keys(L.LANGUAGES)) assert.ok(L.I18N[code].pilotStory.length>50,code+" pilotStory present");
for (const doc of ["README.md","SUBMISSION.md"]) { const t=fs2.readFileSync(__dirname+"/../"+doc,"utf8"); assert.ok(t.includes("does not")&&t.includes("appear publicly"),doc+" privacy claim"); assert.ok(!t.includes("interview video is\nin progress")&&!t.includes("interview video in progress"),doc+" no stale interview"); }
console.log("pilot privacy claim 2026-12-28 PASS");
