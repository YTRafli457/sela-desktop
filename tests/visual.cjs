const assert=require('node:assert/strict'),T=require('../ui/timing.js'),F=require('../ui/effects.js')
const sample=T.lrc('[offset:100]\n[00:01.10]<00:01.10>Su<00:01.30>ara <00:02.10>laut\n[00:05.00]Langit senja')
assert.equal(sample[0][0],1)
assert.deepEqual(sample[0][2],[[1,'Su'],[1.2,'ara '],[2,'laut']])
assert.equal(T.locate(sample,5),1)
assert.equal(T.locate(sample,.2),-1)
assert.equal(T.locate(sample,1.3),0)
assert.equal(T.letters('👨‍👩‍👧‍👦').length,1)
assert.equal(T.words([1,'a dua tiga'],2)[2][0]<2,true)
assert.equal(T.pick([0,1,2],'a',[0,1]),2)
assert.equal(T.rand('fixed'),T.rand('fixed'))
for(let i=0;i<50;i++)for(const p of [0,.2,.5,1]){
 const state=F.pose([i],p,0,3,{strength:.8,amplitude:6,hz:16,zoom:.45,angle:10,blur:6,glow:5},.6,1)
 assert(Object.values(state).every(Number.isFinite))
}
console.log('Timing, seek, seed and 50 effect transforms passed')
const P=require('../ui/focus.js')
assert.deepEqual(P.average([255,0,0,255,0,0,255,255,0,0,0,0]),[128,0,128])
assert.equal(P.average([1,2,3,0]),null)
const luminance=x=>P.lum(x.slice(1).match(/../g).map(d=>parseInt(d,16)))
const ratio=(a,b)=>{const l=[a,b].map(luminance);return (.05+Math.max(...l))/(.05+Math.min(...l))}
for(const theme of ['album','ref','dark','light','rain'])for(let i=0;i<100;i++){
 const [paper,ink,mark,onMark]=P.palette(theme,[i*17%256,i*23%256,i*7%256],i)
 assert(ratio(paper,ink)>4.5)
 assert(ratio(mark,onMark)>4.5)
}
console.log('OK: average and contrast for five palettes')
const lines=[[0,'a'],[4,'b'],[8,'c']]
assert.equal(T.locate(lines,T.adjust(2,2)),1)
assert.equal(T.locate(lines,T.adjust(5.9,-2)),0)
assert.equal(T.locate(lines,T.adjust(6,-2)),1)
assert.equal(T.adjust(3.7,.3),4)
for(let n=-20;n<=20;n++){
 assert.equal(T.adjust(10,n/10),(100+n)/10)
}
assert.equal(T.normalizeShift(-5),-2)
assert.equal(T.normalizeShift(5),2)
assert.equal(T.normalizeShift(NaN),0)
console.log('Lyric clock: all 41 positions OK')
const rests=T.lrc('[00:01]A\n[00:03][instrumental]\n[00:07]B\n[00:10]\n[ar:Test]')
assert.deepEqual(rests.map(row=>row[1]),['A','','B',''])
assert.equal(rests[T.locate(rests,5)][1],'')
assert.equal(T.pick([1,0],'pick-zero',[],{0:1e6}),0)
assert.equal(T.pick([1,0],'pick-zero',[1]),0)
console.log('OK: timed rests and weighted selection of effect zero')
global.SelaTiming=T
const D=require('../ui/design.js')
assert.equal(D.scenes.length,39)
for(const [name,[bg,ink,mark,on]] of Object.entries(D.colors)){
 assert(ratio(bg,ink)>4.5,name+' text')
 assert(ratio(mark,on)>4.5,name+' highlight')
}
const voice=[2,'Keep moving (moving)',[[2,'Keep '],[2.4,'moving '],[3,'(moving)']]]
const saved=JSON.stringify(voice),vocals=D.echo(voice)
assert.deepEqual(vocals.row,[2,'Keep moving',[[2,'Keep '],[2.4,'moving ']]])
assert.equal(vocals.at,3)
assert.equal(JSON.stringify(voice),saved)
assert.equal(D.echo([3,'(instrumental)'],voice),null)
assert.equal(D.echo([4,'City (live version)']),null)
assert.equal(D.echo([4,'I hear you (indah sekali)']).back,'indah sekali')
assert.equal(D.echo([5,'(moving)'],[2,'Keep moving']).row[1],'Keep moving')
assert.equal(D.echo([10,'(moving)'],[2,'Keep moving']),null)
for(const count of [2,3,4]){
 const r=[2,'One two three four five six']
 assert.equal(Array.from({length:count},(_,n)=>D.projectRow(r,n,count)[1]).join(' '),r[1])
}
assert.deepEqual(D.scene('random',7,{palette:true,motion:true},'seed'),D.scene('random',7,{palette:true,motion:true},'seed'))
console.log('OK: 39 immersive choices, palettes, vocal timing, source preservation and splits')

// Every possible subset is allowed. An empty selection leaves lyrics plain.
assert.deepEqual(D.selection({look:'mix'}),[])
assert.deepEqual(D.selection({look:'still'}),['still'])
assert.deepEqual(D.selection({effects:['echo','still','echo',false,'bad']}),['echo','still'])
assert.equal(D.looks.length,15)
for(let mask=1;mask<2**D.looks.length;mask++){
 const chosen=D.looks.filter((_,n)=>mask&(1<<n))
 assert.deepEqual(D.selection({effects:chosen}),chosen)
 for(let i=0;i<=chosen.length;i++){
  const expected=chosen[i%chosen.length]
  assert.equal(D.effectFor(chosen,i,false,'paper').name,expected)
  assert.equal(D.effectFor(chosen,i,true).motion,'plain')
 }
}
console.log('OK: 32767 effect combinations, legacy settings, deterministic rotation and reduced motion')

assert.equal(D.backgrounds.length,44)
assert.deepEqual(D.selectionOfBackgrounds({theme:'rain'}),['rain'])
assert.deepEqual(D.selectionOfBackgrounds({backgrounds:['light','acid','acid','invalid','dark']}),['light','acid','dark'])
assert.equal(D.backgroundFor([],24),'aura')
for(let i=0;i<123;i++)assert.equal(D.backgroundFor(D.backgrounds,i),D.backgrounds[i%44])
console.log('OK: 44 backgrounds, legacy migration, invalid input and independent rotation')

require('./template-format.cjs')
require('./mix.cjs')
require('./art.cjs')
