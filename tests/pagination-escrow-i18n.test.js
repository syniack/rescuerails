const assert = require('assert');
const L = require('./helpers').loadLogic();

(async () => {
  // Pagination: follows next links, dedupes overlap, stops at end
  const pages = {
    u1: { _embedded: { records: [{ paging_token: '1' }, { paging_token: '2' }] },
          _links: { next: { href: 'u2' } } },
    u2: { _embedded: { records: [{ paging_token: '2' }, { paging_token: '3' }] },
          _links: { next: { href: 'u3' } } },
    u3: { _embedded: { records: [] }, _links: { next: { href: 'u3' } } },
  };
  const r = await L.fetchAllPages(async u => pages[u], 'u1', 10);
  assert.deepStrictEqual(r.records.map(x => x.paging_token), ['1', '2', '3']);
  assert.strictEqual(r.truncated, false);
  // Cap respected + truncation flagged (never silently partial)
  const capped = await L.fetchAllPages(async u => pages[u], 'u1', 1);
  assert.strictEqual(capped.pages, 1);
  assert.strictEqual(capped.truncated, true);
  // Horizon error propagates (UI shows error + retry, not fake zeros)
  await assert.rejects(() => L.fetchAllPages(async () => { throw new Error('Horizon HTTP 500'); }, 'u1'));

  // Escrow predicates/state (CAP-23 description used by UI + proof script)
  const cl = L.escrowClaimants('GCAMPAIGN', 'GREFUND', 1798053833);
  assert.strictEqual(cl[0].predicate, 'beforeAbsoluteTime(1798053833)');
  assert.strictEqual(cl[1].predicate, 'not(beforeAbsoluteTime(1798053833))');
  assert.strictEqual(L.escrowState(100, 200, false, false), 'claimable-by-campaign');
  assert.strictEqual(L.escrowState(200, 200, false, false), 'reclaimable-by-sponsor');
  assert.strictEqual(L.escrowState(300, 200, true, false), 'claimed');
  assert.strictEqual(L.escrowState(300, 200, false, true), 'reclaimed');

  // i18n: international dropdown, >=20 languages, English default/fallback,
  // full key parity for every language, no Urdu toggle/option.
  const codes = Object.keys(L.LANGUAGES);
  assert.ok(codes.length >= 20, 'need >=20 languages, got ' + codes.length);
  assert.strictEqual(codes[0], 'en');
  assert.ok(!codes.includes('ur') && !L.I18N.ur, 'Urdu must be removed');
  for (const code of codes) {
    assert.ok(L.I18N[code], 'missing dictionary ' + code);
    for (const k of Object.keys(L.I18N.en))
      assert.ok(L.I18N[code][k], 'missing ' + code + ' ' + k);
  }
  assert.strictEqual(L.isRtlLang('ar'), true);
  assert.strictEqual(L.isRtlLang('fa'), true);
  assert.strictEqual(L.isRtlLang('he'), true);
  assert.strictEqual(L.isRtlLang('en'), false);
  assert.ok(L.t('share').length > 0);
  assert.ok(!/Urdu|langBtn/.test(L.html), 'Urdu toggle must be gone');
  // Completeness: whole visible UI translated, not just headings.
  assert.ok(Object.keys(L.I18N.en).length >= 100,
    'need >=100 i18n keys, got ' + Object.keys(L.I18N.en).length);
  const hooks = [...L.html.matchAll(/data-i18n(?:-html|-placeholder|-aria)?="([^"]+)"/g)].map(m => m[1]);
  assert.ok(hooks.length >= 35, 'need >=35 static i18n hooks, got ' + hooks.length);
  for (const k of hooks) assert.ok(L.I18N.en[k], 'hook without dictionary key: ' + k);
  for (const code of ['es', 'fr']) {
    for (const k of ['mission', 'pilotStory', 'tryTitle', 'walletDesc', 'escrowLimits', 'nativeDesc', 'createBtn'])
      assert.notStrictEqual(L.I18N[code][k], L.I18N.en[k], code + ' ' + k + ' must be translated');
  }

  // Receipt/poster text carries tx + honest testnet scope, no mainnet claim
  const receipt = L.receiptText({ id: 'milo-rescue', title: 'Milo' }, 25, 'XLM', 'abc123');
  assert.ok(receipt.includes('horizon-testnet.stellar.org/transactions/abc123'));
  assert.ok(receipt.includes('no monetary value'));
  const poster = L.posterText({ id: 'milo-rescue', title: 'Milo', goal: 500 }, 'web+stellar:pay?x=1');
  assert.ok(poster.includes('RR:milo-rescue') && poster.includes('web+stellar:pay'));

  // UI states present: loading, empty, error+retry, poster, language dropdown, escrow proof
  for (const s of ['Loading ledger from Horizon', 'No on-chain donations for this campaign yet',
                   'Could not load the Horizon ledger', 'ledgerRetry', 'data-poster',
                   'langSel', 'rescuerails-lang', 'localStorage', 'a05ae5481bf3007aa8bcaf088e6d5943dc136435073e196c02fe73cfe8201a13',
                   'Per-asset totals (never mixed)', 'fetchAllPages'])
    assert.ok(L.html.includes(s), 'index.html missing: ' + s);
  console.log('pagination-escrow-i18n.test.js PASS');
})().catch(e => { console.error(e); process.exit(1); });
