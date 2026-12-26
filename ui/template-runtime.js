// Local-only template storage. Metadata and large payloads have separate stores.
const TemplateStore=(()=>{
 let opened
 async function tx(write,fn){
  if(!opened)opened=new Promise((ok,fail)=>{
   const req=indexedDB.open('studio.rafli.sela.templates',1)
   req.onupgradeneeded=()=>{for(const key of ['catalog','documents'])req.result.createObjectStore(key)}
   req.onsuccess=()=>ok(req.result)
   req.onerror=()=>fail(Error('storage'))
  })
  const db=await opened
  return new Promise((ok,fail)=>{
   const t=db.transaction(['catalog','documents'],write?'readwrite':'readonly')
   const req=fn(t.objectStore('catalog'),t.objectStore('documents'))
   t.oncomplete=()=>ok(req.result)
   t.onabort=()=>fail(Error('storage'))
  })
 }
 return {list:()=>tx(false,c=>c.getAll()),get:id=>tx(false,(_,d)=>d.get(id)),
  put:(meta,doc)=>tx(true,(c,d)=>{if(doc)d.put(doc,meta.id);return c.put(meta,meta.id)}),
  remove:id=>tx(true,(c,d)=>{d.delete(id);return c.delete(id)})}
})()
window.Templates=(()=>{
 const t=Experience.t,out=Experience.out,R=TemplateRender
 const canvas=$('templateStage'),render=R.create(canvas),storageKey='sela.viz.playback.v1'
 const logo=new Image();logo.src='mark.svg'
 const prefs={mode:'hybrid',mix:false,defaultId:'',random:false}
 if(!out)try{
  const v=JSON.parse(localStorage.getItem(storageKey))
  for(const k in prefs)if(typeof v?.[k]===typeof prefs[k])prefs[k]=v[k]
 }catch{}
 let active=null,serial=0,rev=0,preview=null,lastPaint=-Infinity,lastPreview=0,lastAudio=-Infinity,waiting=false
 let system=R.silent,fault=false,capturing=false,received=0,lastCover,remoteCover,remoteConfig,shuffleKey=''
 const persist=()=>{if(!out)try{localStorage.setItem(storageKey,JSON.stringify(prefs))}catch{Experience.notice(t('Preferences unavailable','Preferensi tidak tersedia'))}}
 function configure(values){
  Object.assign(prefs,values);persist();rev++;shuffleKey=''
  if('mix' in values){fault=false;if(!values.mix)stop()}
 }
 async function images(doc){
  const map=new Map()
  for(const [id,src] of Object.entries(doc.assets)){
   const img=new Image();img.src=src;await img.decode();map.set(id,img)
  }
  return map
 }
 async function use(doc,id='',remember=false){
  const n=++serial
  const scene=doc?TemplateIO.clean(doc):null
  const map=scene?await images(scene):null
  if(serial!==n)return
  active=scene?{doc:scene,images:map,id}:null
  if(remember)configure({defaultId:id})
  rev++;lastPaint=-Infinity;render.clear()
 }
 async function load(id,remember=false){
  const before=serial,doc=Patterns.scene(id)||await TemplateStore.get(id)
  if(!doc)throw Error('storage')
  if(serial===before)await use(doc,id,remember)
 }
 function stop(){
  system=R.silent
  if(capturing){capturing=false;invoke('visual_audio',{enabled:false}).catch(()=>{})}
 }
 function policy(){
  const o=Studio.config,p=Experience.prefs
  return {quality:o.quality,heavy:o.heavy,calm:FocusView.settings.reduce||reduced.matches||o.reduce||o.safe,
   noCamera:o.safe||o.noCamera,noFlash:o.safe||o.noFlash,speed:p.speed,intensity:Math.min(p.intensity,window.Director?.opt.limit??1),shake:window.Director?.opt.shake??1,
   sensitivity:p.sensitivity,bass:p.bass,fps:o.fps,react:o.react}
 }
 function levels(){
  if(!running||window.selaAd)return R.silent
  if(out)return performance.now()-received<360?system:R.silent
  if(!Studio.config.react)return R.silent
  if(mode==='local'&&!stream){
   const a=SelaAudio.measure(audioEl,time)
   return a.active?a:R.silent
  }
  return mode==='win'&&prefs.mix&&performance.now()-received<360?system:R.silent
 }
 async function poll(){
  waiting=capturing=true
  try{
   const a=await invoke('visual_audio',{enabled:true})
   if(!capturing)return
   system=a?{...a,fft:Uint8Array.from(a.fft),wave:Float32Array.from(a.wave),active:true,
    energy:Math.min(1,3*a.rms+.35*a.bass),silent:a.rms<.003,onset:a.pulse>.93}:R.silent
   received=performance.now()
  }catch{if(capturing){fault=true;stop();Experience.notice(t('Windows output unavailable. Toggle analysis to retry.','Output Windows belum tersedia. Aktifkan ulang analisis.'))}}
  finally{waiting=false}
 }
 function artwork(){return out?remoteCover:acceptedCover?cover:null}
 function snapshot(){
  let picture=''
  if(artwork()&&active?.doc.layers.some(l=>l.kind==='cover')){
   const temp=document.createElement('canvas');temp.width=temp.height=384
   try{temp.getContext('2d').drawImage(cover,0,0,384,384);picture=temp.toDataURL('image/jpeg',.9)}catch{}
  }
  return {doc:active?.doc,mode:prefs.mode,picture}
 }
 async function receive(s){
  if(!out)return
  prefs.mode=s.mode
  remoteCover=null
  if(s.picture){const img=new Image();img.src=s.picture;img.decode().then(()=>{if(img.src===s.picture&&remotePicture===s.picture)remoteCover=img}).catch(()=>{})}
  remotePicture=s.picture
  await use(s.doc)
 }
 let remotePicture=''
 function showing(){
  return !!active&&prefs.mode!=='off'&&!window.selaAd&&!window.templateOverride&&
   (prefs.mode!=='fallback'||lyricKind!=='lyrics'||!rows.length)&&
   (prefs.mode!=='dj'||Experience.scene?.family==='dj')&&
   (out||mode!=='win'||key!=='idle')
 }

 function only(){return prefs.mode==='only'||prefs.mode==='fallback'||lyricKind!=='lyrics'}
 function resize(c,w,h,quality){
  const max=({Low:600,Balanced:1100,High:1440,Ultra:1920})[quality]||1120
  const f=Math.min(max/Math.max(1,w,h),devicePixelRatio||1)*(window.Director?.opt.res||1)
  w=Math.max(1,Math.round(w*f));h=Math.max(1,Math.round(h*f))
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 }
 function tick(now){
  requestAnimationFrame(tick)
  const studio=Immersive.active
  const show=showing()&&(studio||FocusView.enabled)
  const stage=$('focusStage'),visible=show&&!studio
  stage.classList.toggle('usingTemplate',visible);stage.classList.toggle('vizOnly',visible&&only())
  if(canvas.hidden===visible)canvas.hidden=!visible
  const need=show||preview||studio||Displays.projecting||window.Director?.audio||FocusView.enabled&&(Experience.scene?.family==='dj'||stage.dataset.theme==='bratBeat')
  if(!out){
   if(acceptedCover!==lastCover){lastCover=acceptedCover;rev++}
   if(need&&running&&!window.selaAd&&mode==='win'&&invoke&&prefs.mix&&!fault&&Studio.config.react){
    if(!waiting&&now-lastAudio>27){lastAudio=now;poll()}
   }else if(capturing)stop()
   if(need&&Displays.projecting&&now-lastSent>32){
    lastSent=now
    const a=levels()
    Displays.sendLevels(a.active?{active:true,rate:a.rate,bass:a.bass,pulse:a.pulse,rms:a.rms,silent:a.silent,energy:a.energy,
     fft:a.fft,wave:a.wave.length>256?Float32Array.from({length:256},(_,i)=>a.wave[Math.floor(i*a.wave.length/256)]):a.wave}:R.silent)
   }
  }
  if(!show&&!preview)return
  const o=remoteConfig||policy()
  const complexity=active?.doc.layers.length||0
  const interval=1000/(o.calm?15:Math.min(o.fps,o.quality==='Low'?24:complexity>20?30:60))
  if(now-lastPaint<interval-1&&!preview)return
  const opts={...o,logo:logo.naturalWidth?logo:null,lyrics:lyricKind==='lyrics'?rows[SelaTiming.locate(rows,lyricTime())]?.[1]:'',cover:artwork(),title:$('song').textContent,length:duration}
  const a=levels()
  if(show&&now-lastPaint>=interval-1&&(!preview||Displays.projecting)&&(running||now-lastPaint>300||time!==lastPosition)){
   lastPosition=time
   lastPaint=now
   const box=studio?$('studioStage'):canvas
   resize(canvas,box.clientWidth,box.clientHeight,o.quality)
   render.paint(active.doc,active.images,a,time,opts)
  }
  if(preview&&now-lastPreview>=Math.max(32,interval-1)){
   lastPreview=now
   const c=preview.canvas
   resize(c,c.clientWidth,c.clientHeight,o.quality)
   const simulate=!running||mode==='demo'
   const position=simulate?24+(now/1000)%135:time
   preview.render.paint(preview.doc,preview.images,simulate?R.demo(position):a,position,{...opts,length:simulate?180:duration})
   const label=simulate?t('Simulation · no audio','Simulasi · tanpa audio'):
    a.active&&!a.silent?(mode==='win'?t('Live · Windows output','Langsung · output Windows'):t('Live · local audio','Langsung · audio lokal')):
     fault?t('Output unavailable','Output tidak tersedia'):t('No audio signal','Tanpa sinyal audio')
   if(preview.badge.textContent!==label)preview.badge.textContent=label
  }
 }
 let lastSent=0,lastPosition=-1
 if(!out&&prefs.defaultId)window.addEventListener('load',()=>{
  const c=window.Director?.cfg.templates
  if(c&&(c.order!=='off'||c.hidden.includes(prefs.defaultId)||SmartMix.weight(c,prefs.defaultId)===0))return
  load(prefs.defaultId).catch(()=>Experience.notice(t('Cannot open default template','Template bawaan gagal dibuka')))
 },{once:true})
 requestAnimationFrame(tick)
 window.addEventListener('pagehide',stop)
 return {prefs,configure,images,levels,load,use,policy,snapshot,receive,only,
  get revision(){return rev},get id(){return active?.id},get name(){return active?.doc.name},
  receivePolicy:p=>{if(out)remoteConfig=p},receiveAudio:a=>{if(out){system=a;received=performance.now()}},
  preview:v=>{preview?.render.clear();preview=v?{...v,render:R.create(v.canvas)}:null;lastPaint=-Infinity},
  studio:(g,w,h)=>{if(!showing())return false;g.drawImage(canvas,0,0,w,h);return true}}
})()
