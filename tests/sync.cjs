const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const matcher=require('../ui/sync.js')
const item={trackName:'Tiba',artistName:'Artis',duration:90,albumName:'Satu',syncedLyrics:'[00:00]a'}
const select=xs=>matcher.choose(xs,'Tiba (Official Video)','Artis',90,'Satu')
assert.equal(select([{...item,duration:203},{...item,artistName:'Lain'}]),undefined)
assert.equal(select([{...item,albumName:'Lain'},item]),item)
let nodes={},covers=[],count=0
const context={matcher,window:{},$:id=>nodes[id]??={value:'',oninput(){},checked:false},performance,clearTimeout,setTimeout,manualLyrics:false,mode:'win',time:0,key:'',epoch:1,version:0,custom:false,track(){count++},detectGenre(){},note(){},displayCover(c){covers.push(c)}}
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

// A browser can paint between loading player.js and desktop.js.
let earlyFrame
doc.body.classList={contains:()=>false}
registry.seek.style.setProperty=()=>{}
const early=vm.createContext({Audio:class{},document:doc,window:{},matchMedia:()=>({matches:false}),performance,requestAnimationFrame(fn){earlyFrame=fn}})
for(const file of ['timing','audio','sync','player']){
 vm.runInContext(fs.readFileSync('ui/'+file+'.js','utf8'),early)
}
earlyFrame(33)
assert.equal(registry.status.textContent,'Demo visual • tanpa audio')
console.log('OK: player can paint before the desktop bridge loads')

// Exercise the actual player + desktop bridge using synthetic snapshots, no network or media.
async function desktopChecks(){
 const pending=new Map(),storage=new Map([['sela.media.v1','{"online":false}']]),requests=[],fetches=[]
 const bodyClasses=new Set()
 const body={removeAttribute(){},classList:{
  add:k=>bodyClasses.add(k),remove:k=>bodyClasses.delete(k),
  toggle:(k,on)=>on?bodyClasses.add(k):bodyClasses.delete(k)
 }}
 const audio={...elem(),pause(){},load(){},removeAttribute(){}}
 const ids={audio,modal:{close(){}},genre:{...elem(),options:[{}]}}
 const document={...doc,body,getElementById:id=>ids[id]??=elem()}
 const invoke=(name,args)=>new Promise(resolve=>requests.push({name,args,resolve}))
 const env=vm.createContext({
  window:{document,__TAURI__:{core:{invoke}}},document,Audio:class{},
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  matchMedia:()=>({matches:false}),performance,requestAnimationFrame(){},
  setTimeout:(f,ms)=>{pending.set(f,ms);return f},clearTimeout:f=>pending.delete(f),
  fetch:(url,options)=>new Promise(resolve=>fetches.push({url,signal:options.signal,resolve})),
  AbortController,AbortSignal,URLSearchParams
 })
 const run=s=>vm.runInContext(s,env)
 const flush=()=>new Promise(resolve=>setImmediate(resolve))
 const fire=ms=>{
  const found=[...pending].filter(([,delay])=>delay===ms)
  assert.equal(found.length,1,'timer '+ms)
  const fn=found[0][0]
  pending.delete(fn);fn()
 }
 run(code)
 await flush()
 assert.equal(run('mode'),'win')
 assert(bodyClasses.has('waiting'))
 assert(!html.includes('id="online"'))
 assert.equal(fetches.length,0)
 assert.equal(requests[0].name,'current_media')
 assert.equal(requests[0].args.wantCover,true)
 const one={title:'Track A',artist:'Artist',album:'A',duration:60,position:3,playing:true}
 requests[0].resolve(one);await flush()
 assert.equal(ids.song.textContent,one.title)
 assert.deepEqual([...pending.values()].sort(),[500,650])
 assert.equal(fetches.length,0)
 assert(!bodyClasses.has('waiting'))
 ids.titleInput.value='Unsubmitted title'
 fire(650);await flush()
 assert.equal(fetches.length,1)
 assert.match(fetches[0].url,/api\/get\?track_name=Track\+A&artist_name=Artist&album_name=A&duration=60/)
 // File selected after request start. Even a transport that ignores abort must lose.
 await ids.lrc.onchange({target:{files:[{text:async()=>'[00:00]Old line'}]}})
 assert(fetches[0].signal.aborted)
 fetches[0].resolve({ok:true,json:async()=>[{trackName:one.title,artistName:one.artist,duration:60,syncedLyrics:'[00:00]Late reply'}]})
 await flush()
 assert.equal(run('rows[0][1]'),'Old line')
 assert.equal(fetches.length,1)
 const covers=[]
 env.displayCover=src=>covers.push(src)
 env.receive({...one,cover:'first'},100)
 const two={...one,title:'Track B',album:'B',cover:'first'}
 env.receive(two,200)
 assert.equal(run('lyricKind'),'status')
 assert.notEqual(run('rows[0][1]'),'Old line')
 env.receive(two,3900)
 assert.deepEqual(covers,['first'])
 env.receive({...two,cover:'second'},4000)
 assert.deepEqual(covers,['first','second'])
 env.receive({...two,title:'Track C',cover:'second'},4100)
 env.receive({...two,title:'Track C',cover:'second'},8000)
 assert.equal(covers.at(-1),'second')
 assert.equal(covers.length,3)
 await ids.lrc.onchange({target:{files:[{text:async()=>'[00:00]User line'}]}})
 env.queueLyrics()
 assert.equal(run('rows[0][1]'),'User line')
 assert.deepEqual([...pending.values()],[500])
 fire(500);await flush()
 fire(8000);await flush()
 assert.equal(run('running'),false)
 assert.deepEqual([...pending.values()],[3000])
 fire(3000);await flush()
 requests[2].resolve({...two,title:'Track C',position:12});await flush()
 requests[1].resolve(one);await flush()
 assert.equal(ids.song.textContent,'Track C')
 assert.equal(run('time'),12)
 assert.equal(run('rows[0][1]'),'User line')
 assert.deepEqual([...pending.values()],[500])
 fire(500);await flush();fire(8000);await flush()
 fire(3000);await flush();fire(8000);await flush()
 fire(3000);await flush()
 assert.equal(run('pendingReads'),2)
 assert.equal(requests.length,5)
 requests[3].resolve(one);await flush()
 fire(3000);await flush()
 ids.follow.onclick()
 requests[4].resolve(one);requests[5].resolve(two);await flush()
 assert.equal(run('mode'),'demo')
 assert.equal(pending.size,0)
 ids.autoFollow.checked=false;ids.autoFollow.onchange()
 env.mediaPreferences()
 assert.equal(run('mode'),'demo')
 assert.deepEqual(JSON.parse(storage.get('sela.media.v1')),{auto:false})
 run("change('local');track('Local','Artist',30);queueLyrics()")
 fire(650);await flush()
 assert.equal(fetches.length,2)
 fetches[1].resolve({ok:true,json:async()=>[{trackName:'Local',artistName:'Artist',duration:30,syncedLyrics:'[00:00]Test result'}]})
 await flush()
 assert.equal(run('rows[0][1]'),'Test result')
 run("change('win')")
 env.receive(one,9000)
 assert.equal(run('rows[0][1]'),'Old line')
 assert.equal(pending.size,0)
 env.receive({...one,title:'Advertisement',artist:'',album:''},9200)
 assert.equal(pending.size,0)
 assert.equal(fetches.length,2)
 assert.equal(run('window.selaAd'),true)
 env.receive({...one,title:'Sponsored message',artist:'  SPOTify ',album:'Campaign'},9300)
 assert.equal(run('window.selaAd'),true)
 assert.equal(pending.size,0)
 env.receive({...one,title:'',artist:'Spotify'},9350)
 assert.equal(run('window.selaAd'),true)
 assert.equal(pending.size,0)
 env.receive({...one,title:'New track',artist:'Spotify Sessions'},9400)
 assert.equal(run('window.selaAd'),false)
 env.receive(two,9500)
 assert.equal(run('window.selaAd'),false)
 let finishRead
 const reading=ids.lrc.onchange({target:{files:[{text:()=>new Promise(resolve=>finishRead=resolve)}]}})
 env.receive(one,9600)
 finishRead('[00:00]Wrong track');await reading
 assert.equal(run('rows[0][1]'),'Old line')
 assert.equal(pending.size,0)
 console.log('OK: Windows startup, automatic lookup, file priority, late results, replay, covers, ads and disconnect')
}
desktopChecks().catch(e=>{console.error(e);process.exitCode=1})
