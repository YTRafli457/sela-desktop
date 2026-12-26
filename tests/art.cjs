const {Reactive,GradientPaint:G}=require('../ui/gradient.js'),assert=require('node:assert/strict')
global.TemplateIO=require('../ui/template-io.js')
const P=require('../ui/patterns.js'),measure=Reactive.meter()
const v={rate:48000,active:true,fft:new Uint8Array(4096),pulse:.94,energy:.75,bass:.88,rms:.2,wave:[.04,-.9]}
v.fft.fill(255,12,29)
const a=measure(v,.1,{gain:1,smooth:.42})
assert(a.bass>.6&&a.treble===0&&a.peak>.5)
for(let i=0;i<40;i++)measure(null,.1,{gain:1,smooth:.42})
assert.equal(a.bass,0)
assert.equal(G.names.length,14)
assert.equal(Object.keys(G.palettes).length,19)
for(const id of Object.keys(P.names)){
 const doc=P.scene(id);assert(doc.layers.some(l=>['spectrum','wave'].includes(l.kind)))
 assert.deepEqual(doc,TemplateIO.clean(JSON.parse(JSON.stringify(doc))))
}
console.log('OK: FFT bands, decay, peak and 13 native template round trips')
