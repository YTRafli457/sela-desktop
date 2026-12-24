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
