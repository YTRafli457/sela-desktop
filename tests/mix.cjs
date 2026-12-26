const M=require('../ui/mix.js'),assert=require('node:assert/strict')
const make=(order,items)=>Object.fromEntries(M.groups.map(k=>[k,M.config(k,{order,items})]))
const time=n=>Object.fromEntries(M.groups.map(k=>[k,n]))
for(const order of [...M.orders,'mix','stack']){
 const cfg=make(order,['acid','echo','still','zoom'])
 for(const c of Object.values(cfg)){c.hidden=['acid'];c.weights.zoom=0}
 const engine=M.create('test')
 for(let n=0;n<200;n++){
  const result=engine.run(cfg,time(n))
  assert.deepEqual(engine.run(cfg,time(n)),result)
  assert(Object.values(result).flat().every(id=>!id||id==='echo'||id==='still'))
 }
}
const test=M.create('demo'),cfg=make('combo',[])
for(const [k,n] of Object.entries({effects:5,backgrounds:6,filters:4}))cfg[k].items=Array.from({length:n},(_,i)=>String(i))
const all=new Set(Array.from({length:120},(_,i)=>JSON.stringify(test.run(cfg,time(i)))))
assert.equal(all.size,120)
const smart=make('smart',['a','b','c','d'])
for(let n=0;n<100;n++){
 const picks=Array.from({length:4},(_,i)=>test.run(smart,time(n*4+i)).effects)
 assert.equal(new Set(picks).size,4)
}
const weighted=make('weighted',['a','b']);weighted.effects.weights={a:90,b:10};weighted.effects.anti=false
const many=Array.from({length:2000},(_,i)=>test.run(weighted,time(i)).effects)
assert(many.filter(x=>x==='a').length>1650)
const single=make('weighted',['x']);single.effects.cool=4
assert.equal(test.run(single,time(5)).effects,'x')
single.effects.items=[]
assert.equal(test.run(single,time(5)).effects,null)
const cool=make('random',['1','2','3','4']);cool.effects.cool=2
let history=[]
for(let n=0;n<200;n++){
 const current=test.run(cool,time(n)).effects
 assert(!history.includes(current))
 history=[...history.slice(-1),current]
}
console.log('OK: Selected Only, hidden, zero, word/line clocks, 120 combinations, shuffle, weights, cooldown')
