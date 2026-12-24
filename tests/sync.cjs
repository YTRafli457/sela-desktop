const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const matcher=require('../ui/sync.js')
const item={trackName:'Tiba',artistName:'Artis',duration:90,albumName:'Satu',syncedLyrics:'[00:00]a'}
const select=xs=>matcher.choose(xs,'Tiba (Official Video)','Artis',90,'Satu')
assert.equal(select([{...item,duration:203},{...item,artistName:'Lain'}]),undefined)
assert.equal(select([{...item,albumName:'Lain'},item]),item)
let nodes={},covers=[],count=0
const context={matcher,window:{},$:id=>nodes[id]??={value:'',oninput(){},checked:false},performance,clearTimeout,setTimeout,mode:'win',time:0,key:'',epoch:1,version:0,custom:false,track(){count++},detectGenre(){},note(){},displayCover(c){covers.push(c)}}
vm.runInNewContext(fs.readFileSync('ui/desktop.js','utf8'),context)
let x={app:'Player',title:'A',artist:'B',position:22,playing:true,cover:'one'}
context.receive(x,100);context.receive({...x,title:'C'},500)
assert.deepEqual(covers,['one'])
context.receive({...x,title:'C',cover:'two',position:3,playing:false},900)
assert.deepEqual(covers,['one','two']);assert.equal(context.time,3);assert.equal(context.running,false)
context.receive(null,1000);assert.equal(context.time,0);assert.equal(count,3)
const html=fs.readFileSync('ui/index.html','utf8')
const code=['timing','audio','sync','player','desktop'].map(s=>fs.readFileSync('ui/'+s+'.js','utf8')).join('\n')
new vm.Script(code)
for(const [,id] of code.matchAll(/\$\('([a-zA-Z]+)'\)/g))assert(html.includes('id="'+id+'"'),id)

console.log('OK')
;(async()=>{
 let release, rendered=false
 Object.assign(context,{AbortController,AbortSignal,URLSearchParams,parse:s=>s?[[0,'x']]:[],render(){rendered=true},fetch:()=>new Promise(r=>release=r)})
 context.$('titleInput').value='Tiba'
 context.$('nameInput').value='Artis'
 let pending=context.lookup()
 context.version++
 release({ok:true,json:async()=>[item]})
 await pending
 assert(!rendered)
 let calls=0
 context.fetch=async()=>({ok:true,json:async()=>++calls===1?[]:[item]})
 await context.lookup()
 assert(rendered);assert.equal(calls,2)
 console.log('OK: stale lyrics ignored and fallback works')
})().catch(e=>{console.error(e);process.exitCode=1})
const fakeCanvas={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},setAttribute(){}}
fakeCanvas.canvas=fakeCanvas
const elem=()=>({setAttribute(){},style:{},classList:{toggle(){}},getContext:()=>fakeCanvas,offsetHeight:20,offsetTop:0,children:[],value:'0',replaceChildren(...children){this.children=children}})
const registry={}
const doc={body:{removeAttribute(){}},getElementById:id=>registry[id]??=elem(),createElement:elem,querySelector:elem,querySelectorAll:()=>[]}
doc.getElementById('genre').options=[{}]
vm.runInNewContext(code,{Audio:class{},document:doc,window:{},matchMedia:()=>({matches:false}),performance,requestAnimationFrame(){}})
assert.equal(registry.song.textContent,'Selepas Senja')
console.log('OK: player startup')
