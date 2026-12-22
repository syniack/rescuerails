const assert=require('assert'),fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const start=html.indexOf('function memoFor'), end=html.indexOf('// Demo campaigns');
eval(html.slice(start,end));
assert.strictEqual(memoFor('milo-rescue',false),'RR:milo-rescue');
assert.strictEqual(memoFor('milo-rescue',true),'RR:milo-rescue:MATCH');
assert.ok(memoFor('a-very-long-campaign-name-here',true).length<=28);
assert.deepStrictEqual(parseMemo('RR:milo-rescue:MATCH'),{campaign:'milo-rescue',match:true});
assert.strictEqual(parseMemo('hello'),null);
const s=summarise([
 {amount:'25',from:'GA',memo:'RR:milo-rescue'},
 {amount:'25',from:'GB',memo:'RR:milo-rescue:MATCH'},
 {amount:'10',from:'GA',memo:'RR:other'},
 {amount:'99',from:'GC',memo:null}],'milo-rescue');
assert.deepStrictEqual(s,{total:50,matched:25,count:2,donors:2});
assert.strictEqual(progressPct(250,500),50);
assert.strictEqual(progressPct(9999,500),100);
assert.strictEqual(progressPct(10,0),0);
// SEP-7 link: destination, amount, memo, testnet passphrase pinned
const uri=sep7Uri({id:'milo-rescue',account:'GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK'},25);
assert.ok(uri.startsWith('web+stellar:pay?'));
const q=new URLSearchParams(uri.split('?')[1]);
assert.strictEqual(q.get('destination'),'GDNQBQGNLDCQXOQ4JQCDFP4SXKNURWXECVVYVNNL76MTNVA63DMVILBK');
assert.strictEqual(q.get('amount'),'25');
assert.strictEqual(q.get('memo'),'RR:milo-rescue');
assert.strictEqual(q.get('memo_type'),'MEMO_TEXT');
assert.strictEqual(q.get('network_passphrase'),'Test SDF Network ; September 2015');
assert.strictEqual(new URLSearchParams(sep7Uri({id:'x',account:'GABC'},0).split('?')[1]).get('amount'),null);
// Seed ledger: non-zero, every entry flagged simulated
assert.ok(SEED_LEDGER.length>0 && SEED_LEDGER.every(s=>s.simulated===true));
assert.strictEqual(seedFor('milo-rescue'),50);
assert.strictEqual(seedFor('no-such-campaign'),0);
// Honesty invariants: headline/progress is on-chain only, seed never added; ledger auto-loads
assert.ok(!html.includes('c.raised+seed'),'seed must not count toward headline/progress');
assert.ok(html.includes('shown=c.raised'),'headline must be on-chain raised only');
assert.ok(html.includes('not counted above'),'seed separation must be labelled in UI');
assert.ok(html.includes('render(); refreshLedger();'),'ledger must auto-load on page open');
console.log('All RescueRails logic tests pass');
