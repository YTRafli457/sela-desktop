// One logical clock for the lyric stage, template playback and all projected views.
window.Director=(()=>{
 const M=SmartMix,t=Experience.t,storage='sela.director.1',keys=M.groups,out=Experience.out
 const defaults={motion:'both',limit:1,distortion:.6,shake:.6,brightness:1,dim:0,contrast:true,shadow:true,min:1,max:3,auto:true,transition:'fade',res:1,drop:false,gain:1,smooth:.45}
 const read=()=>{try{return JSON.parse(localStorage.getItem(storage))||{}}catch{return {}}}
 let saved=read(),cfg={},opt={},picks={},art={},rev=0,lastToken='',manual=0,previous=-1,beat=0,elapsed=0,prevNow=0,beatWas=false,wordRow=null,words=[],wordEnd,section=0,seq=0,requested,localFrame,remote=null
 let mirrored=false,remoteSig='',isolated=false
 let seed=saved.seed||Math.random().toString(36).slice(2),engine=M.create(seed)
 const snapshot=()=>({cfg,opt,art,seed})
 const available=(k,a)=>M.clean(a).filter(x=>!cfg[k].hidden.includes(x)&&x!=='random')
 function reset(src){
  for(const k of keys)cfg[k]=M.config(k,src?.cfg?.[k]||{})
  opt={...defaults}
  for(const k of Object.keys(defaults))if(typeof defaults[k]===typeof src?.opt?.[k])opt[k]=src.opt[k]
  art=src?.art||{}
  if(src?.seed&&typeof src.seed==='string')seed=src.seed
  engine=M.create(seed);lastToken='';requested=undefined;rev++
 }
 reset(saved)
 const focus=FocusView.settings
 if(focus.backgrounds.includes('random')){
  focus.backgrounds=focus.backgrounds.filter(k=>k!=='random')
  cfg.backgrounds.order='smart'
 }
 function sync(){
  for(const k of ['effects','backgrounds'])cfg[k].items=focus[k]=available(k,focus[k])
  for(const input of document.querySelectorAll('#looks input'))input.parentElement.hidden=cfg.effects.hidden.includes(input.dataset.look)
  for(const option of $('faceList').options)option.hidden=cfg.fonts.hidden.includes(option.value)
  $('autoEffects').textContent=t('Clear','Kosongkan')
  focus.theme=focus.backgrounds[0]||'aura'
  rev++
 }
 function save(refresh=true){
  sync()
  if(!out)try{localStorage.setItem(storage,JSON.stringify(snapshot()))}catch{Experience.notice(t('Storage full','Penyimpanan penuh'))}
  if(refresh)FocusView.refresh()
 }
 function select(k,list){
  const a=available(k,list)
  cfg[k].items=a
  if(['effects','backgrounds'].includes(k))focus[k]=a
  if(a.length&&cfg[k].order==='off')cfg[k].order=a.length===1?'fixed':'smart'
  save()
 }
 const isOn=k=>cfg[k].order!=='off'&&cfg[k].items.length
 const needs=()=>!!(isOn('gradients')||isOn('filters')||keys.some(k=>isOn(k)&&cfg[k].clock==='beat'))
 const cap=()=>opt.auto?({Low:1,Balanced:3,High:5,Ultra:8}[Studio.config.quality]||3):8
 function update(ts,i,row,until,timecode){
  const dt=Math.min(.1,Math.max(0,(ts-prevNow)/1000));prevNow=ts
  if(previous!==generation){
   previous=generation;beat=0;seq++;wordRow=null
   if(!out)window.MixUI?.onSong()
  }
  if(running)elapsed+=dt
  let word=-1
  if(row!==wordRow||wordEnd!==until){
   wordRow=row;wordEnd=until
   words=row?SelaTiming.words(row,until):[]
   if(i<0)section=0
   else if(keys.some(k=>cfg[k].clock==='section')){
    section=i
    while(section>0&&rows[section-1][1].trim()&&rows[section][0]-rows[section-1][0]<7)section--
   }
  }
  if(words.length)word=SelaTiming.locate(words,timecode+Studio.config.wordShift)
  const audio=needs()||($('options').open&&Experience.tab==='art')?Templates.levels():null
  const edge=!!(audio?.active&&!audio.silent&&(audio.onset||audio.pulse>.91))
  if(edge&&!beatWas)beat++
  beatWas=edge
  const signal=window.StageArt?.measure(audio,dt,opt)
  const times={}
  for(const k of keys){
   const c=cfg[k]
   times[k]=({line:Math.max(0,i),word:generation+'-'+i+'-'+Math.max(0,word),section:generation+'-'+section,song:seq-1,beat:generation+'-'+beat,interval:Math.floor(elapsed/c.interval),manual})[c.clock]
   if(manual&&c.clock!=='manual')times[k]=typeof times[k]==='number'?times[k]+manual:times[k]+'-'+manual
  }
  const token=rev+'|'+generation+'|'+cap()+'|'+keys.map(k=>times[k]).join('/')
  if(token!==lastToken){
   lastToken=token
   picks=engine.run(cfg,times,cap(),opt.min,opt.max)
   if(out&&remote)picks={...picks,...remote}
   if((!out||isolated)&&cfg.templates.order!=='off'&&picks.templates!==requested){
    requested=picks.templates
    const id=requested
    if(id)Templates.load(id).catch(()=>{if(requested===id){Templates.use(null);Experience.notice(t('Selected template unavailable.','Template pilihan tidak tersedia.'))}})
    else Templates.use(null)
   }
  }
  window.StageArt?.paint(ts,dt,signal,picks,opt,art)
  localFrame=picks
  return picks
 }
 function receive(src,override,own=false){
  if(!out||!src)return
  isolated=own;mirrored=!override;remote=null;remoteSig=''
  const fingerprint=JSON.stringify(src)
  if(fingerprint!==receive.last){reset(src);receive.last=fingerprint}
  if(override){cfg.effects.items=focus.effects;cfg.backgrounds.items=focus.backgrounds}
 }
 function follow(frame,clock){
  if(!out||!mirrored||!frame)return
  const next=JSON.stringify(frame)
  if(next!==remoteSig){remoteSig=next;remote=frame;lastToken=''}
  window.StageArt?.align(clock)
 }
 function linked(id){
  if(out)return
  if(!id&&cfg.templates.order==='off')return
  if(id&&(cfg.templates.hidden.includes(id)||M.weight(cfg.templates,id)===0)){Templates.use(null);Experience.notice(t('Restore this template or raise its weight first.','Pulihkan template atau naikkan bobotnya dulu.'));return}
  cfg.templates.items=id?[id]:[]
  cfg.templates.order=id?'fixed':'off'
  cfg.templates.fixed=id||''
  requested=id
  save()
 }
 sync();save(false);FocusView.refresh()
 return {save,select,receive,follow,update,sync,snapshot,reset,available,cap,linked,get cfg(){return cfg},get opt(){return opt},get art(){return art},get picks(){return picks},get frame(){return localFrame},get audio(){return needs()||($('options').open&&Experience.tab==='art')},next:()=>{manual++;lastToken=''}}
})()
