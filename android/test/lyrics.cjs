const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const el=()=>({hidden:false,classList:{toggle(){},remove(){},add(){}},children:[],dataset:{}})
const nodes={}, get=id=>nodes[id]??=el()
const document={getElementById:get,querySelector:get,querySelectorAll:()=>[],body:el()}
let now=0,call,timer,request
const context={document,innerHeight:750,performance:{now:()=>now},localStorage:{},setTimeout:f=>{timer=f},clearTimeout:()=>{timer=null},setInterval(){},Sela:{lookup:(id,title,artist)=>{call={id,title,artist}},open:id=>{request=id}}}
context.window=context
for(const name of ['ui/timing.js','ui/sync.js','android/assets/app.js'])vm.runInNewContext(fs.readFileSync(name,'utf8'),context)
const session={app:'com.spotify.music',title:'Track',artist:'Artist',duration:40000,position:4000,playing:true,speed:1,access:true}
context.session(session)
assert(!timer)
get('online').checked=true
get('online').onchange()
timer()
assert.equal(call.title,'Track')
const old=call.id
context.session({...session,title:'Track two'})
timer()
const reply=(id,title)=>context.response({id,type:'remote',text:JSON.stringify([{trackName:title,artistName:'Artist',duration:40,syncedLyrics:'[00:00]Start\n[00:05]Next'}])})
reply(old,'Track')
assert.notEqual(get('line').textContent,'Start')
reply(call.id,'Track two')
assert.equal(get('line').textContent,'Start')
get('shift').oninput({target:{value:'10'}})
assert.equal(get('line').textContent,'Next')
get('reset').onclick()
get('file').onclick()
context.response({id:request,type:'local',text:'[00:01]Local file\n[00:05]Second'})
assert.equal(get('line').textContent,'Local file')
reply(call.id,'Track two')
assert.equal(get('line').textContent,'Local file')
context.session({...session,title:'Track two',playing:false})
now=2000
context.paint()
assert.equal(get('line').textContent,'Local file')
context.session({...session,title:'Track two',position:7000})
assert.equal(get('line').textContent,'Second')
context.session({...session,title:'Track two',position:-1})
assert.match(get('line').textContent,/posisi/)
context.session({access:false})
assert.equal(get('welcome').hidden,false)
console.log('Opt-in, stale results, lyric timing, local override, pause, seek and missing position passed')
