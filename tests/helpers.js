const fs = require('fs');
// Extract the pure-logic block from index.html (single source of truth).
function loadLogic() {
  const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
  const start = html.indexOf('function escapeHtml'), end = html.indexOf('// Demo campaigns');
  const ctx = {};
  const names = ['memoFor','parseMemo','summarise','progressPct','ASSETS','sep7Uri','parseSep7Uri',
    'assetKeyOfPayment','summariseByAsset','crc16','b32encode','b32decode','muxedAddress',
    'parseMuxedAddress','escrowClaimants','escrowState','fetchAllPages','I18N','LANGUAGES','isRtlLang','t',
    'receiptText','posterText','validateAmount','amountErrorKey','validateExpiryMins','MAX_EXPIRY_MINS','confirmSummaryText','heroMiloText','donationsWordFor','donorsWordFor','decimalPlaces','fetchWithTimeout','HORIZON_TIMEOUT_MS','maskAddress','displayTitle','MAX_AMOUNT','SEED_LEDGER','seedFor','escapeHtml','slugifyCampaignId','toStroops','formatStroops','isInflow','summariseEscrow'];
  eval(html.slice(start, end) + '\n;' + names.map(n => `ctx.${n}=typeof ${n}!=='undefined'?${n}:undefined`).join(';') + ';');
  ctx.setLang=c=>{LANG=c}; ctx.html = html;
  return ctx;
}
module.exports = { loadLogic };
