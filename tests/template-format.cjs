// Synthetic data only. Never include an imported third-party template in the repo.
const assert=require('node:assert/strict')
const io=require('../ui/template-io.js')
const renderer=require('../ui/template-render.js')
const {deflateRawSync}=require('node:zlib')
function archive(doc,name='scene.json',corrupt=false){
 const entry=Buffer.from(name),raw=Buffer.from(JSON.stringify(doc)),data=deflateRawSync(raw)
 const a=Buffer.alloc(30),b=Buffer.alloc(46),e=Buffer.alloc(22)
 a.writeUInt32LE(0x04034b50);a.writeUInt16LE(20,4);a.writeUInt16LE(8,8)
 a.writeUInt32LE(corrupt?0:io.checksum(raw),14)
 a.writeUInt32LE(data.length,18);a.writeUInt32LE(raw.length,22);a.writeUInt16LE(entry.length,26)
 b.writeUInt32LE(0x02014b50);a.copy(b,6,4,30)
 e.writeUInt32LE(0x06054b50);e.writeUInt16LE(1,8);e.writeUInt16LE(1,10)
 e.writeUInt32LE(b.length+entry.length,12);e.writeUInt32LE(a.length+entry.length+data.length,16)
 return new File([a,entry,data,b,entry,e],'example.viz')
}
const native={schema:'sela.visualizer',version:1,name:'Demo',layers:[{kind:'spectrum'},{kind:'wave'},{kind:'particles'},{kind:'cover'}]}
const read=doc=>io.read(new File([JSON.stringify(doc)],'example.dat'))
const root={ver:'10',objType:'Root',compositions:[{elements:[
 {objType:'AudioProvider',lowerHz:{v:50},higherHz:{v:150},hzLinearFactor:{v:1}},
 {objType:'Bars',ShapePath:{v:'Circle'},Segment1:{v:'Line'}},
 {objType:'Bars',ShapePath:{v:'HorizontalLine'}},{objType:'Waveform'},{objType:'Particles'},
 {objType:'Image',customImage:{v:'local:absent.png'}},{objType:'Unknown'}
]}]}
;(async()=>{
 for(const file of ['orbit','aurora']){
  const demo=JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname,'../docs/'+file+'.sela'),'utf8'))
  const normalized=(await read(demo)).doc
  assert.deepEqual((await read(normalized)).doc,normalized)
 }
 const progress=[]
 const {doc,report}=await io.read(archive(root),n=>progress.push(n))
 assert.equal(progress.at(-1),1)
 assert.deepEqual(doc.layers.map(l=>l.kind),['spectrum','spectrum','wave','particles','cover','fill'])
 assert.deepEqual(doc.layers.slice(0,2).map(l=>l.form),['circle','linear'])
 assert(report.warnings.includes('asset')&&report.warnings.includes('unsupported'))
 assert.deepEqual((await read(doc)).doc,doc)
 const a=await read(native)
 assert.deepEqual((await read(a.doc)).doc,a.doc)
 const fft=new Uint8Array(4096);fft[16]=255
 const frame={active:true,rate:51200,fft,wave:[-.5,.25,.5,-.25]}
 const [spectrum,,wave]=doc.layers
 assert.equal(renderer.sample(spectrum,frame,.5),1)
 assert.equal(renderer.sample(spectrum,frame,0),0)
 assert.equal(renderer.sample(spectrum,renderer.silent,.5),0)
 assert.equal(renderer.sample(wave,frame,.25),.25)
 assert.equal(renderer.sample(wave,frame,0),-.5)
 await assert.rejects(io.read(archive(root,'scene.json',true)),/crc/)
 await assert.rejects(io.read(archive(root,'folder/scene.json')),/path/)
 await assert.rejects(io.read(archive({...root,ver:'11'})),/version/)
 await assert.rejects(read({...native,version:2}),/version/)
 await assert.rejects(read({...native,layers:[{kind:'group',source:0}]}),/cycle/)
 await assert.rejects(read({...native,layers:[{kind:'group',source:1}]}),/link/)
 await assert.rejects(read({...native,layers:[{kind:'image',asset:'id'}],assets:{id:'https://invalid.example'}}),/image/)
 await assert.rejects(read({...native,layers:[{kind:'spectrum',low:400,high:100}]}),/band/)
 await assert.rejects(read({...native,layers:Array(97).fill({kind:'wave'})}),/limit/)
 await assert.rejects(read({...native,layers:[{kind:'script'}]}),/layer/)
 await assert.rejects(io.read({size:io.MAX+1}),/limit/)
 console.log('Template ZIP, native round trip, layer graph, limits, silence, frequency and waveform passed')
})().catch(error=>{console.error(error);process.exitCode=1})
