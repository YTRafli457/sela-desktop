window.MixPresets=(()=>{
 const M=SmartMix,D=Director,t=Experience.t,keyName='sela.mix.presets.1',schema='sela.mix'
 const builtin={
  Galau:['still','rain','Aurora Gradient','Rainy Glass','Midnight'],
  Romance:['dreamy','rose','Dreamy Gradient','Dream Blur','Cherry Blossom'],
  'DJ & Rave':['electric','rave','Neon Rave Gradient','Bloom','RGB Rave',0],
  Hardstyle:['brutal','hard','Bass Pulse Gradient','Chromatic Aberration','Neon Green',6],
  Chill:['marker','dark','Ambient Gradient',null,'Ocean'],
  Aesthetic:['editorial','lavender','Liquid Glass Gradient','Prism','Pastel'],
  'Pink Aesthetic':['aurora','blush','Mesh Gradient','Bloom','Strawberry Milk',3],
  Cinematic:['cinema','dark',null,'Analog Film'],
  'Retro TV':['still','dark',null,'Retro TV',null,8],
  'Night Drive':['marker','dark','Dark Energy','Rearview Mirror','Electric Blue'],
  Minimalist:['marker','light'],'Pure Lyrics':['still','dark'],
  'SELA Signature':['marker','aura',null,null,null,9],Gentle:['still','dark','Ambient Gradient',null,'Midnight',12]
 }
 const model={entries:[],songs:[],auto:true,initial:''}
 try{const db=JSON.parse(localStorage.getItem(keyName));if(Array.isArray(db?.entries)&&Array.isArray(db.songs))Object.assign(model,db)}catch{}
 const save=()=>{try{localStorage.setItem(keyName,JSON.stringify(model))}catch{Experience.notice(t('Preset storage full','Penyimpanan preset penuh'))}}
 const prefs=Experience.prefs
 const current=()=>structuredClone({schema,version:1,...D.snapshot(),fonts:prefs.fonts,intensity:prefs.intensity,sensitivity:prefs.sensitivity,speed:prefs.speed,bass:prefs.bass,
  quality:Studio.config.quality,fps:Studio.config.fps,play:Templates.prefs.mode,active:Templates.id||''})
 function built(name){
  const [e,b,g,f,p,id]=builtin[name],cfg={}
  for(const [k,v] of Object.entries({effects:e,backgrounds:b,gradients:g,filters:f,templates:id==null?null:'built-'+id}))cfg[k]={items:v?[v]:[],order:v?'fixed':'off'}
  return {schema,version:1,cfg,art:{gradient:{palette:p||'Aurora'}},opt:{motion:name==='Pure Lyrics'?'static':name==='Gentle'?'background':'both'},play:id!=null?'hybrid':'off'}
 }
 const idok=v=>typeof v==='string'&&(/^built-\d{1,2}$/.test(v)&&Object.hasOwn(Patterns.names,v)||/^[a-f0-9-]{36}$/.test(v))
 function valid(s){
  if(s?.schema!==schema||s.version!==1||!s.cfg||typeof s.cfg!=='object')throw Error('format')
  const cfg={},catalog=MixUI.choices()
  for(const k of M.groups){
   const rules=M.config(k,s.cfg[k]||{})
   rules.hidden=D.cfg[k].hidden.slice();rules.stars=D.cfg[k].stars.slice()
   rules.items=D.available(k,rules.items).filter(id=>k==='templates'?idok(id):Object.hasOwn(catalog[k],id))
   for(const id of rules.items)if(D.cfg[k].weights[id]===0)rules.weights[id]=0
   cfg[k]=rules
  }
  const art={gradient:GradientPaint.clean(s.art?.gradient),filters:{}}
  for(const k of StageArt.filters)if(s.art?.filters?.[k])art.filters[k]={...StageArt.cleanFilter(s.art.filters[k]),enabled:s.art.filters[k].enabled!==false}
  const opt={...D.opt}
  for(const k of Object.keys(opt))if(typeof opt[k]==='boolean'&&typeof s.opt?.[k]==='boolean')opt[k]=s.opt[k]
  for(const k of ['brightness','limit','dim','shake','distortion','smooth','gain','min','max','res']){
   const hi=k==='gain'?3:['min','max'].includes(k)?8:1
   opt[k]=M.limit(s.opt?.[k],k==='res'||k==='brightness'?.4:0,hi,opt[k])
  }
  opt.min=Math.floor(Math.min(opt.min,opt.max));opt.max=Math.max(1,Math.floor(opt.max))
  if(['both','lyrics','background','static'].includes(s.opt?.motion))opt.motion=s.opt.motion
  if(['instant','fade'].includes(s.opt?.transition))opt.transition=s.opt.transition
  const fonts={}
  for(const [theme,font] of Object.entries(s.fonts||{}))if(Design.backgrounds.includes(theme)&&font&&Object.hasOwn(Design.typefaces,font.face)){
   fonts[theme]={face:font.face,align:['left','right','center'].includes(font.align)?font.align:'center'}
   for(const [k,range] of Object.entries({size:[.5,2,1],height:[1,1.8,1.12],weight:[0,900],space:[-.1,.3,0],word:[-.1,.6,0],outline:[0,3],shadow:[0,30]}))fonts[theme][k]=M.limit(font[k],...range)
  }
  const r={cfg,art,opt,fonts,play:['hybrid','off','fallback','dj','only'].includes(s.play)?s.play:'off',schema,version:1}
  for(const k of ['intensity','sensitivity','speed','bass'])r[k]=M.limit(s[k],k==='speed'?.5:0,k==='intensity'?1:2,prefs[k])
  if(idok(s.active)&&!cfg.templates.hidden.includes(s.active)&&M.weight(cfg.templates,s.active)>0)r.active=s.active
  if(['Low','Balanced','High','Ultra'].includes(s.quality))r.quality=s.quality
  r.fps=M.limit(s.fps,15,60,Studio.config.fps)
  return r
 }
 function apply(s){
  const v=valid(s)
  for(const k of ['intensity','sensitivity','speed','bass'])prefs[k]=v[k]
  if(s.fonts)prefs.fonts=v.fonts
  for(const k of ['quality','fps'])if(v[k])Studio.config[k]=v[k]
  D.reset(v)
  for(const k of ['effects','backgrounds'])FocusView.settings[k]=v.cfg[k].items
  Templates.configure({mode:v.play})
  if(v.cfg.templates.order==='off'){
   if(v.active)Templates.load(v.active).catch(()=>Templates.use(null))
   else Templates.use(null)
  }
  D.save();Experience.refresh();Studio.changed()
 }
 const track=()=>!['local','win'].includes(mode)||window.selaAd||mode==='win'&&key==='idle'?'':JSON.stringify([mode,liveSession?.trackId||'', $('song').textContent,$('artist').textContent,albumName,Math.round(duration||0)])
 let before,timeout
 function song(){
  clearTimeout(timeout)
  timeout=setTimeout(()=>{
   const k=track(),match=model.songs.find(s=>s.key===k)
   if(model.auto&&match){before??=current();apply(match.value)}
   else if(before){apply(before);before=null}
  },450)
 }
 function page(p,u){
  const {btn,el,group,row,field,repaint}=u
  const notice=()=>Experience.notice(t('Invalid preset or storage limit.','Preset tidak valid atau penyimpanan penuh.'))
  const write=()=>{save();repaint()}
  const create=(name,value)=>{
   if(!name.trim()||model.entries.length>=60)return notice()
   model.entries.push({name:name.trim().slice(0,54),id:crypto.randomUUID(),value});write()
  }
  const box=group(p,t('My mixes','Koleksi mix'),true),r=row(box),name=el(r,'input')
  name.type='text';name.maxLength=54;name.placeholder=t('Preset name','Nama preset')
  btn(r,t('Save current','Simpan sekarang'),()=>create(name.value,current()))
  const input=el(box,'input');input.type='file';input.hidden=true;input.accept='.json'
  input.onchange=async()=>{try{
   const file=input.files[0];if(!file||file.size>190000)throw Error()
   const json=JSON.parse(await file.text());create(file.name.replace(/\.json$/i,''),valid(json))
  }catch{notice()}}
  btn(r,t('Import','Impor'),()=>input.click())
  el(box,'p',t('Applying a preset replaces checked items. Hidden items and zero weights stay excluded. User templates must be on this device.','Preset mengganti centang. Item tersembunyi dan bobot nol tetap dikecualikan. Template pribadi harus ada di perangkat ini.'))
  for(const m of model.entries.slice().sort((a,b)=>Number(!!b.star)-Number(!!a.star))){
   const line=row(box)
   btn(line,m.name,()=>{apply(m.value);Experience.notice(m.name)})
   btn(line,m.star?'★':'☆',()=>{m.star=!m.star;write()})
   const more=group(box,t('Manage','Kelola')+' · '+m.name)
   field(more,t('Name','Nama'),m,'name','text',v=>{m.name=v.slice(0,54);save()}).onchange=repaint
   btn(more,t('Update','Perbarui'),()=>{m.value=current();write()})
   btn(more,t('Duplicate','Gandakan'),()=>create(m.name+' 2',structuredClone(m.value)))
   btn(more,t('Export','Ekspor'),()=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(m.value)],{type:'application/json'}))
    a.download='SELA-Lyrics-mix.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
   })
   btn(more,model.initial===m.id?t('Unset default','Lepas bawaan'):t('Set default','Jadikan bawaan'),()=>{model.initial=model.initial===m.id?'':m.id;write()})
   btn(more,t('Delete','Hapus'),()=>{model.entries=model.entries.filter(a=>a!==m);write()})
  }
  const bySong=group(p,t('Song presets','Preset per lagu'),true),k=track()
  field(bySong,t('Apply automatically','Gunakan otomatis'),model,'auto',null,()=>{save();song()})
  if(k)btn(bySong,t('Remember for this song','Ingat untuk lagu ini'),()=>{
   model.songs=model.songs.filter(v=>v.key!==k);model.songs.push({key:k,name:$('song').textContent+' · '+$('artist').textContent,value:current()});write()
  })
  for(const m of model.songs){const r=row(bySong);btn(r,m.name,()=>apply(m.value));btn(r,'−',()=>{model.songs=model.songs.filter(x=>x!==m);write()})}
  const a=group(p,t('Built-in','Bawaan'),true)
  for(const n in builtin)btn(a,n,()=>{apply(built(n));Experience.notice(n)})
 }
 const defaultMix=model.entries.find(m=>m.id===model.initial)
 if(defaultMix&&!Experience.out)apply(defaultMix.value)
 return {page,song,apply,valid,current,built,get entries(){return model.entries}}
})()
