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
console.log('All RescueRails logic tests pass');
