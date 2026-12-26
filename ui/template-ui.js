// SELA Visualizer Templates. Imported content is always text or validated pixels.
;(()=>{
 const dialog=$('templates'),T=Templates,S=TemplateStore,IO=TemplateIO,t=Experience.t
 const add=(p,tag,text='',cls='')=>{
  const el=document.createElement(tag);el.textContent=text;el.className=cls;p.append(el);return el
 }
 const row=(p,cls='')=>add(p,'div','','vt-row '+cls)
 const safe=fn=>async e=>{try{await fn(e)}catch(error){tell(reason(error),true)}}
 const button=(p,name,fn,cls='')=>{
  const b=add(p,'button',name,cls);b.type='button';b.onclick=safe(fn);return b
 }
 function select(p,label,entries,val,change){
  const el=add(p,'select');el.setAttribute('aria-label',label)
  for(const [key,name] of Object.entries(entries))el.add(new Option(name,key))
  el.value=String(val);el.onchange=safe(()=>change(el.value));return el
 }
 function check(p,label,on,fn){
  const wrap=add(p,'label','','vt-check'),el=add(wrap,'input');el.type='checkbox'
  el.checked=on;wrap.append(label);el.onchange=safe(()=>fn(el.checked));return el
 }
 const labels=()=>({spectrum:t('Spectrum','Spektrum'),wave:t('Waveform','Gelombang'),particles:t('Particles','Partikel'),
  image:t('Image','Gambar'),cover:t('Album cover','Sampul album'),fill:t('Gradient','Gradasi'),text:t('Text','Teks'),
  logo:'SELA Lyrics',lyrics:t('Lyrics','Lirik'),group:t('Composition','Komposisi'),mirror:t('Mirror','Cermin'),motion:'Motion blur',rgb:'RGB',blur:'Blur'})
 const make=()=>({doc:IO.clean({schema:'sela.visualizer',version:1,name:t('New template','Template baru'),background:'#0e0b1c',
  layers:[IO.layer('fill',{form:'orb',sx:1.65,sy:1.65,color:'#6739d1',end:'#210931',opacity:.82,zoom:.2}),
   IO.layer('particles',{color:'#f995ff',end:'#c3c6ff',trail:1.4,count:155,life:14}),
   IO.layer('spectrum',{count:144,mirror:true,radius:.26,glow:9,zoom:.07,width:2.8,height:.18,angle:55,color:'#ffa0e2',end:'#88efff'}),
   IO.layer('cover',{form:'circle',sx:.47,sy:.47,zoom:.07,color:'#ffffff',end:'#9281ff'})]})})
 let gridOn=false,snapOn=false
 let status,content,epoch=0,view='home',batch=[],errors=[],temp=null,undo=[],redo=[],sel=0,original
 let search='',sort='recent',full=false,restore=false,editing=false
 const title=()=>t('Visualizer Templates','Template Visualizer')
 const create=()=>t('Create New Template','Buat Template Baru')
 const cancel=()=>t('Cancel','Batal')
 const edit=()=>t('Edit Template','Edit Template')
 const saveText=()=>t('Save Template','Simpan Template')
 const applyText=()=>t('Apply Template','Terapkan Template')
 function reason(e){
  const key=e?.message
  return ({version:t('Unsupported version','Versi belum didukung'),image:t('Unsupported or missing image','Gambar hilang atau tidak didukung'),
   limit:t('File or layer limit exceeded','Batas file atau lapisan terlampaui'),band:t('Check the frequency range','Periksa rentang frekuensi'),
   cycle:t('Composition loop','Komposisi membentuk siklus'),link:t('A composition is still linked','Periksa tautan komposisi'),
   storage:t('Cannot access local storage','Penyimpanan lokal tidak tersedia'),layer:t('Unknown layer','Lapisan tidak dikenal'),
   path:t('Invalid asset name','Nama aset tidak valid'),crc:t('Corrupt archive','Arsip rusak')})[key]||
   t('Cannot process this file. Check the format and available space.','File gagal diproses. Periksa format dan ruang penyimpanan.')
 }
 function tell(msg,bad=false){status.textContent=msg;status.classList.toggle('bad',bad)}
 function header(name){
  epoch++;T.preview(null);dialog.replaceChildren()
  const top=row(dialog,'vt-top')
  add(top,'img').src='mark.svg'
  const stack=add(top,'div','','vt-grow')
  add(stack,'small','SELA   /   DJ & RAVE')
  add(stack,'h2',name).id='vizHeader'
  if(view!=='home')button(top,t('Back','Kembali'),()=>back())
  button(top,'×',()=>dialog.close(),'vt-x').setAttribute('aria-label',t('Close','Tutup'))
  status=add(dialog,'div','','vt-status');status.role='status'
  content=add(dialog,'div','','vt-body')
  return top
 }
 function playback(p){
  const bar=row(p,'vt-play')
  select(bar,t('Playback','Pemutaran'),{hybrid:t('Hybrid · with lyrics','Hybrid · dengan lirik'),only:t('Visualizer Only','Hanya visualizer'),
   fallback:t('Auto · when lyrics are missing','Otomatis · tanpa lirik'),dj:'DJ & Rave',off:t('Off · use theme','Nonaktif · gunakan tema')},
   T.prefs.mode,v=>T.configure({mode:v})).id='vtMode'
  button(bar,'Smart Mix',()=>{dialog.close();MixUI.open('mix','templates')})
  check(bar,t('Analyze Windows audio','Analisis audio Windows'),T.prefs.mix,v=>T.configure({mix:v})).id='vtAudio'
  add(p,'small',t('Windows uses all sound on the default output. Nothing is recorded. Local files work independently.',
   'Windows memakai semua suara di output utama. Audio tidak disimpan. File lokal bekerja terpisah.'))
  if(!Studio.config.react)add(p,'small',t('Enable audio response in Studio for live sound.','Aktifkan respons audio di Studio untuk suara langsung.'))
 }
 function back(){
  if(view==='work'&&batch.length){inbox();return}
  return home()
 }
 async function home(msg=''){
  view='home';batch=[];errors=[];temp=original=null;undo=[];redo=[]
  const top=header(title()),n=epoch
  const menu=row(content,'vt-add');menu.hidden=true
  const b=button(top,'＋ '+t('Add Template','Tambah Template'),()=>{
   menu.hidden=!menu.hidden;b.setAttribute('aria-expanded',String(!menu.hidden))
  },'vt-primary')
  b.id='vtAdd';top.insertBefore(b,top.lastElementChild)
  button(menu,t('Import Template','Impor Template'),()=>inbox()).id='vtImport'
  button(menu,create(),()=>work(make(),true)).id='vtNew'
  const block=add(content,'div','','vt-block')
  if(T.name)add(block,'strong',t('Active · ','Aktif · ')+T.name)
  playback(block)
  const library=add(content,'details','','vt-block')
  add(library,'summary',t('Built-in templates','Template bawaan')+' · '+Object.keys(Patterns.names).length)
  const built=row(library)
  for(const [id,name] of Object.entries(Patterns.names))button(built,name,()=>work({doc:Patterns.scene(id),pattern:id}))
  const head=row(content,'vt-section')
  add(head,'h3',t('My Templates','Template Saya'),'vt-grow')
  const q=add(head,'input');q.type='search';q.placeholder=t('Search','Cari');q.value=search
  q.oninput=()=>{search=q.value;list()}
  const sorting={recent:t('Recently used','Terakhir dipakai'),time:t('Last modified','Terakhir diubah'),name:t('Name A–Z','Nama A–Z'),star:t('Favorites','Favorit')}
  select(head,t('Sort','Urutkan'),sorting,sort,v=>{sort=v;list()})
  const grid=add(content,'div','','vt-grid')
  add(content,'small',t('Drop .viz or .sela files here · up to 8 files, 20 MiB each, 40 MiB total','Tarik file .viz atau .sela ke sini · maksimal 8 file, 20 MiB per file, total 40 MiB'))
  if(msg)tell(msg)
  const items=await S.list()
  if(n!==epoch)return
  function list(){
   grid.replaceChildren()
   const found=items.filter(m=>(sort!=='star'||m.star)&&m.name.toLowerCase().includes(search.trim().toLowerCase()))
   found.sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):sort==='recent'?b.used-a.used||b.date-a.date:b.date-a.date)
   if(!found.length){
    const empty=add(grid,'div','','vt-empty')
    if(items.length)add(empty,'p',t('No matches','Tidak ada hasil'))
    else{
     add(empty,'strong',t('Your first visualizer','Visualizer pertamamu'))
     add(empty,'p',t('Drop a template here or start with a spectrum.','Tarik template ke sini atau mulai dari spektrum.'))
     button(empty,t('Browse files','Pilih file'),()=>browse())
     button(empty,create(),()=>work(make(),true))
    }
   }
   for(const m of found)card(grid,m)
  }
  list()
 }
 function card(grid,m){
  const p=add(grid,'article','','vt-card')
  const read=async()=>({doc:await S.get(m.id),meta:m,report:m.report})
  const pic=button(p,'',async()=>work(await read()),'vt-thumb')
  const img=add(pic,'img');img.alt=m.name;img.src=m.thumb;img.loading='lazy'
  const head=row(p);add(head,'strong',m.name,'vt-grow')
  const star=button(head,m.star?'★':'☆',async()=>{await S.put({...m,star:!m.star});await home()},'vt-star')
  star.setAttribute('aria-label',t('Favorite','Favorit'));star.setAttribute('aria-pressed',String(m.star))
  if(m.id===T.prefs.defaultId)add(p,'small',t('Default','Bawaan'))
  const buttons=row(p)
  button(buttons,t('Apply','Pakai'),async()=>activate(await read()))
  button(buttons,t('Edit','Edit'),async()=>work(await read(),true))
  const more=button(buttons,'•••',()=>tools.hidden=!tools.hidden)
  more.setAttribute('aria-label',t('More actions','Tindakan lain'))
  const tools=row(p,'vt-more');tools.hidden=true
  button(tools,t('Rename','Ganti nama'),async()=>{await work(await read(),true);$('vtName').select()})
  button(tools,t('Duplicate','Duplikat'),async()=>{
   const {doc}=await read();doc.name=IO.str(doc.name,62)+' '+t('copy','salinan')
   await S.put({...m,name:doc.name,id:crypto.randomUUID(),date:Date.now(),used:0,star:false},doc);await home()
  })
  button(tools,t('Export','Ekspor'),async()=>download((await read()).doc))
  button(tools,t('Set as default','Jadikan bawaan'),async()=>{await T.load(m.id,true);Director.linked(m.id);if(T.prefs.mode==='off')T.configure({mode:'hybrid'});await home()})
  button(tools,t('Delete','Hapus'),()=>{
   tools.replaceChildren();add(tools,'span',t('Delete permanently?','Hapus permanen?'))
   button(tools,cancel(),()=>home())
   button(tools,t('Delete','Hapus'),async()=>{
    await S.remove(m.id)
    if(T.id===m.id)await T.use(null)
    if(T.prefs.defaultId===m.id)T.configure({defaultId:''})
    await home()
   },'bad')
  },'bad')
 }
 function download(doc){
  const blob=new Blob([JSON.stringify(IO.clean(doc))],{type:'application/octet-stream'})
  const link=add(dialog,'a');link.href=URL.createObjectURL(blob)
  link.download=doc.name.replace(/[^\p{L}\p{N} _-]/gu,'_').slice(0,45)+'-SELA-'+Date.now()+'.sela'
  link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  tell(t('Share only assets you have permission to distribute.','Bagikan hanya aset yang boleh kamu distribusikan.'))
 }
 function browse(){
  const picker=add(dialog,'input');picker.type='file';picker.accept='.viz,.sela,.json';picker.hidden=true;picker.multiple=true
  picker.onchange=safe(()=>importFiles([...picker.files]));picker.click()
 }
 function inbox(){
  view='import';temp=null;original=null;undo=[];redo=[];header(t('Import Template','Impor Template'))
  const zone=add(content,'div','','vt-empty')
  add(zone,'strong',t('Drop files here','Tarik file ke sini'))
  add(zone,'p','.viz · .sela · JSON   /   8 × 20 MiB   /   '+t('40 MiB total','total 40 MiB'))
  button(zone,t('Browse files','Pilih file'),browse,'vt-primary')
  if(batch.length)add(content,'h3',t('Choose a preview before saving','Pilih pratinjau sebelum menyimpan'))
  for(const entry of batch){
   const r=row(content,'vt-block')
   add(r,'strong',entry.doc.name,'vt-grow');add(r,'small',entry.report.type)
   button(r,t('Preview','Pratinjau'),()=>work(entry))
  }
  for(const err of errors)add(content,'p',err,'bad')
 }
 async function importFiles(files){
  if(!files.length)return
  if(files.length>8||files.reduce((n,f)=>n+f.size,0)>40*1048576)throw Error('limit')
  view='loading';header(t('Import Template','Impor Template'))
  const n=epoch,bar=add(content,'progress');bar.max=files.length
  const pending=[],failed=[]
  let size=0
  for(const [i,file] of files.entries()){
   if(epoch!==n)return
   tell((i+1)+' / '+files.length+' · '+file.name)
   try{
    const entry=await IO.read(file,f=>bar.value=i+f)
    size+=Object.values(entry.doc.assets).reduce((a,b)=>a+b.length,0)
    if(size>48*1048576)throw Error('limit')
    pending.push(entry)
   }catch(e){failed.push(file.name+' · '+reason(e))}
   bar.value=i+1
  }
  if(n!==epoch)return
  batch=pending;errors=failed
  inbox()
  if(batch.length===1&&!errors.length)await work(batch[0])
 }
 function report(parent,doc,r){
  const info=add(parent,'details','','vt-report')
  const hints={motion:t('Motion curves','Kurva gerak'),rgb:'RGB',blur:'Blur',mirror:t('Mirror','Cermin'),blend:'Blend',
   sprite:t('Light textures','Tekstur cahaya'),mask:t('Mask and keying','Masker dan kunci warna'),font:'Font',fft:t('Frequency response','Respons frekuensi'),
   particles:t('Particle motion','Gerak partikel'),asset:t('Missing assets','Aset hilang'),segment:t('Spectrum paths','Bentuk spektrum'),
   unsupported:t('Unknown effects','Efek tidak dikenal')}
  const {unused,groups}=IO.graph(doc.layers)
  add(info,'summary',t('Compatibility','Kompatibilitas')+' · '+(r?.type||'SELA v1')+' · '+doc.layers.length+t(' layers',' lapisan'))
  add(info,'p',groups.size+t(' compositions',' komposisi')+' · '+Object.keys(doc.assets).length+t(' images',' gambar')+' · '+doc.audio.length+t(' audio sources',' sumber audio'))
  if(r?.skipped)add(info,'p',r.skipped+t(' unused entries skipped',' entri tidak dipakai dilewati'))
  if(unused.length)add(info,'p',t('Unlinked groups · ','Grup terpisah · ')+unused.join(', '))
  const approx=r?.warnings.filter(k=>k!=='unused').map(k=>hints[k]||k)
  if(r?.warnings.includes('unsupported'))add(info,'p',t('Unknown effects use the source group or a soft glow.','Efek asing memakai grup sumber atau pijar lembut.'))
  if(r?.warnings.includes('asset'))add(info,'p',t('Missing images use a cover or soft fill.','Gambar yang hilang memakai sampul atau warna pengganti.'))
  if(approx?.length){
   info.open=true
   add(info,'p',t('Approximated or substituted · ','Didekati atau diganti · ')+approx.join(', '))
  }
 }
 async function activate(entry){
  const {doc,meta}=entry
  if(T.prefs.mode==='off')T.configure({mode:'hybrid'})
  await T.use(doc,meta?.id);Director.linked(meta?.id||entry.pattern)
  if(meta)await S.put({...meta,used:Date.now()})
  if(!FocusView.enabled&&!Immersive.active)FocusView.show()
  dialog.close();if($('options').open)$('options').close()
  Experience.notice(t('Applied · ','Diterapkan · ')+doc.name)
 }
 async function save(){
  const doc=IO.clean(temp.doc),thumb=document.createElement('canvas')
  thumb.width=320;thumb.height=180
  const r=TemplateRender.create(thumb)
  r.paint(doc,temp.images,TemplateRender.demo(20),20,{length:160,quality:'Balanced',noFlash:true});r.clear()
  if(temp.meta&&!await S.get(temp.meta.id))throw Error('storage')
  const meta={star:false,used:0,id:crypto.randomUUID(),...temp.meta,date:Date.now(),name:doc.name,thumb:thumb.toDataURL('image/jpeg',.85),report:temp.report}
  await S.put(meta,doc)
  if(T.id===meta.id)await T.use(doc,meta.id)
  batch=batch.filter(x=>x!==temp.entry)
  if(batch.length){inbox();tell(t('Saved · ','Tersimpan · ')+doc.name)}
  else await home(t('Saved · ','Tersimpan · ')+doc.name)
 }
 async function fullscreen(on){
  if(full===on)return
  if(on)restore=!FocusView.zen&&!document.fullscreenElement
  if(restore)try{
   if(invoke)await invoke('immersive',{enabled:on})
   else if(on)await document.documentElement.requestFullscreen()
   else if(document.fullscreenElement)await document.exitFullscreen()
  }catch{}
  full=on;dialog.classList.toggle('vt-full',full)
 }
 async function work(entry,isEdit=false){
  const n=epoch,doc=IO.clean(entry.doc),images=await T.images(doc)
  if(n!==epoch)return
  view='work';editing=isEdit;temp={...entry,entry,doc,images}
  original=IO.clean(doc);undo=[];redo=[];sel=Math.max(0,doc.layers.findIndex(l=>l.kind==='spectrum'))
  draw()
 }
 function draw(){
  header(editing?t('Visualizer Editor','Editor Visualizer'):t('Live preview','Pratinjau langsung'))
  const shell=add(content,'div','','vt-layout'+(editing?' editing':''))
  const main=add(shell,'div','','vt-main'),box=add(main,'div','','vt-screen')
  const canvas=add(box,'canvas');canvas.id='vtPreview'
  const badge=add(box,'span','','vt-badge')
  button(box,'⛶',()=>fullscreen(!full),'vt-expand').setAttribute('aria-label',t('Fullscreen','Layar penuh'))
  T.preview({...temp,canvas,badge})
  const panel=add(shell,'div','','vt-panel')
  if(editing)editor(panel,main)
  else{
   add(panel,'h3',temp.doc.name)
   report(panel,temp.doc,temp.report)
   button(panel,edit(),()=>{editing=true;draw()}).id='vtEdit'
  }
  playback(main)
  const foot=row(dialog,'vt-foot')
  button(foot,cancel(),back)
  if(editing)button(foot,t('Preview','Pratinjau'),()=>{editing=false;draw()})
  add(foot,'div','','vt-grow')
  button(foot,applyText(),()=>activate(temp)).id='vtApply'
  button(foot,saveText(),save,'vt-primary').id='vtSave'
 }
 function snapshot(){return {doc:IO.clean(temp.doc),sel}}
 function checkpoint(){
  undo.push(snapshot())
  // Bound retained replaced images as well as the number of undo steps.
  let bytes=0
  const held=new Set()
  for(let i=undo.length-1;i>=0;i--){
   for(const [id,src] of Object.entries(undo[i].doc.assets))if(!held.has(id)){held.add(id);bytes+=src.length}
   if(bytes>40*1048576||undo.length-i>32){undo.splice(0,i+1);break}
  }
  redo=[]
  historyState()
 }
 function historyState(){
  if($('vtUndo'))$('vtUndo').disabled=!undo.length
  if($('vtRedo'))$('vtRedo').disabled=!redo.length
 }
 async function restoreState(state){
  const frame=epoch,images=await T.images(state.doc)
  if(epoch!==frame)return
  temp.doc=state.doc;temp.images=images;sel=state.sel;draw()
 }
 async function rewind(src,dst){
  if(!src.length)return
  dst.push(snapshot());await restoreState(src.pop())
 }
 function editor(p,main){
  const d=temp.doc,l=d.layers[sel],names=labels()
  const tools=row(main,'vt-tools')
  const name=add(tools,'input','','vt-grow');name.id='vtName';name.value=d.name;name.maxLength=72
  name.setAttribute('aria-label',t('Template name','Nama template'))
  name.onchange=()=>{checkpoint();d.name=IO.str(name.value)||d.name;name.value=d.name}
  button(tools,'↶',()=>rewind(undo,redo)).id='vtUndo';$('vtUndo').title=t('Undo','Urungkan')
  button(tools,'↷',()=>rewind(redo,undo)).id='vtRedo';$('vtRedo').title=t('Redo','Ulangi')
  button(tools,t('Reset','Atur ulang'),()=>{checkpoint();return restoreState({doc:IO.clean(original),sel:0})})
  historyState()
  const canvas=$('vtPreview'),screen=canvas.parentElement
  const grid=()=>screen.classList.toggle('vt-grid-on',gridOn)
  check(tools,t('Grid','Kisi'),gridOn,v=>{gridOn=v;grid()})
  check(tools,t('Snap','Lekatkan'),snapOn,v=>{snapOn=v;gridOn=v||gridOn;draw()})
  grid()
  if(!l.locked){
   const handle=add(screen,'button','↘','vt-resize')
   handle.title=t('Drag to resize this layer','Tarik untuk mengubah ukuran lapisan')
   const locate=()=>{
    const box=canvas.getBoundingClientRect(),unit=Math.min(box.width,box.height)
    const sx=l.form==='circle'||l.form==='orb'?unit/box.width:1
    const sy=l.form==='circle'||l.form==='orb'?unit/box.height:1
    handle.style.left=SmartMix.limit((l.x+Math.abs(l.sx)*sx*(1-l.ax))*100,4,95)+'%'
    handle.style.top=SmartMix.limit((l.y+Math.abs(l.sy)*sy*(1-l.ay))*100,6,78)+'%'
   }
   const quant=x=>snapOn?Math.round(x*20)/20:Math.round(x*100)/100
   const drag=(el,resizing)=>{
    el.style.touchAction='none';el.style.cursor=resizing?'nwse-resize':'move'
    el.onpointerdown=e=>{
     if(e.button!==0||full)return
     const rect=canvas.getBoundingClientRect(),initial={...l}
     el.setPointerCapture(e.pointerId);checkpoint()
     el.onpointermove=ev=>{
      const dx=(ev.clientX-e.clientX)/rect.width,dy=(ev.clientY-e.clientY)/rect.height
      const adjust=resizing?{sx:dx*2,sy:dy*2}:{x:dx,y:dy}
      for(const [key,delta] of Object.entries(adjust)){
       const input=p.querySelector('[data-prop="'+key+'"]')
       if(input){input.value=quant(initial[key]+delta);l[key]=+input.value;input.nextSibling.value=input.value}
      }
      locate()
     }
     el.onlostpointercapture=()=>{el.onpointermove=null}
    }
   }
   drag(canvas,false);drag(handle,true);requestAnimationFrame(locate)
   screen.addEventListener('input',locate);p.addEventListener('input',()=>requestAnimationFrame(locate))
  }
  function field(parent,label,obj,key,type,min,max,step=.01){
   const wrap=add(parent,'label','','vt-field')
   add(wrap,'span',label)
   const input=add(wrap,'input');input.type=type;input.dataset.prop=key
   const value=type==='range'?add(wrap,'output'):null
   if(value){input.min=min;input.max=max;input.step=step;value.value=obj[key]}
   if(type==='text')input.maxLength=key==='text'?160:60
   input.value=obj[key]
   let started=false
   input.oninput=()=>{
    if(!started){checkpoint();started=true}
    obj[key]=value?+input.value:input.value
    if(value)value.value=input.value
   }
   input.onchange=()=>{started=false}
  }
  const pick=(parent,label,key,entries,refresh=false)=>{
   const wrap=add(parent,'label','','vt-field');add(wrap,'span',label)
   select(wrap,label,entries,l[key],v=>{checkpoint();l[key]=v;if(refresh)draw()})
  }
  const range=(label,key,a,b,step=.01)=>field(p,label,l,key,'range',a,b,step)
  const tick=(label,key)=>check(p,label,l[key],v=>{checkpoint();l[key]=v})
  const groups=IO.graph(d.layers).groups
  const layers=row(main,'vt-layers')
  add(layers,'strong',t('Layers','Lapisan'),'vt-grow')
  if(groups.size>1)select(layers,t('Composition','Komposisi'),Object.fromEntries([...groups.keys()].map(i=>[i,t('Group ','Grup ')+i])),l.group,
   v=>{sel=d.layers.findIndex(x=>x.group===+v);draw()})
  const kinds=Object.fromEntries(Object.entries(names).slice(0,9))
  // Only list compositions that can be linked here without creating a cycle.
  const targets=[...groups.keys()].filter(source=>{
   try{IO.graph([...d.layers,IO.layer('group',{group:l.group,source})]);return true}catch{return false}
  })
  for(const source of targets)kinds['link'+source]=t('Group ','Grup ')+source
  const kind=select(layers,t('Layer type','Jenis lapisan'),kinds,'spectrum',()=>{})
  function insert(k,data={}){
   if(d.layers.length>=96)throw Error('limit')
   const options={group:l.group,...data}
   if(k.startsWith('link')){
    options.source=Number(k.slice(4));options.color='#ffffff';k='group'
   }
   if(k==='cover'||k==='logo')Object.assign(options,{color:'#ffffff',sx:.45,sy:.45})
   if(k==='wave')Object.assign(options,{style:'line',count:256,height:.42})
   if(k==='text')options.text='{Title}'
   checkpoint()
   const i=d.layers.lastIndexOf(groups.get(l.group).at(-1))+1
   d.layers.splice(i,0,IO.layer(k,options));sel=i;draw()
  }
  function imagePicker(replace){
   const input=add(dialog,'input');input.type='file';input.hidden=true;input.accept='image/png,image/jpeg,image/webp'
   const n=epoch
   input.onchange=safe(async()=>{
    const file=input.files[0]
    if(!file||n!==epoch)return
    if(file.size>9*1048576)throw Error('limit')
    const id=crypto.randomUUID(),uri=await IO.image(new Uint8Array(await file.arrayBuffer()))
    const img=new Image();img.src=uri;await img.decode()
    if(n!==epoch)return
    const trial=IO.clean(d)
    trial.assets[id]=uri
    if(replace)trial.layers[sel].asset=id
    else trial.layers.push(IO.layer('image',{asset:id}))
    const validated=IO.clean(trial)
    const map=new Map(temp.images);map.set(id,img)
    const pixels=Object.keys(validated.assets).reduce((s,k)=>s+map.get(k).width*map.get(k).height,0)
    if(pixels>24000000)throw Error('limit')
    checkpoint()
    if(replace)l.asset=id
    else{sel=d.layers.length;d.layers.push(IO.layer('image',{asset:id,group:l.group,color:'#ffffff',end:'#ffffff'}))}
    d.assets=validated.assets
    temp.images=new Map(Object.keys(d.assets).map(k=>[k,map.get(k)]))
    draw()
   })
   input.click()
  }
  button(layers,t('+ Layer','+ Lapisan'),()=>kind.value==='image'?imagePicker(false):insert(kind.value)).id='vtLayer'
  const layerList=add(main,'div','','vt-list')
  function move(i,j){
   if(i===j||d.layers[i]?.locked||d.layers[j]?.locked||!d.layers[i]||d.layers[i].group!==d.layers[j]?.group)return
   checkpoint()
   d.layers.splice(j,0,d.layers.splice(i,1)[0]);sel=j;draw()
  }
  const members=groups.get(l.group)
  let drag=-1
  for(const [pos,obj] of members.entries()){
   const i=d.layers.indexOf(obj)
   const line=row(layerList,i===sel?'selected':'')
   line.draggable=!obj.locked
   line.ondragstart=e=>{drag=i;e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move'}
   line.ondragover=e=>e.preventDefault()
   line.ondrop=e=>{e.preventDefault();if(drag>=0)move(drag,i)}
   line.ondragend=()=>drag=-1
   button(line,'⠿  '+(pos+1)+'   '+(obj.name||names[obj.kind])+(obj.source>=0?'   → '+obj.source:''),()=>{sel=i;draw()},'vt-grow')
   button(line,obj.visible?'◉':'○',()=>{checkpoint();obj.visible=!obj.visible;draw()}).title=t('Visibility','Visibilitas')
   button(line,'↑',()=>move(i,d.layers.indexOf(members[pos-1]))).disabled=pos===0
   button(line,'↓',()=>move(i,d.layers.indexOf(members[pos+1]))).disabled=pos===members.length-1
  }
  layerList.scrollTop=Math.max(0,members.indexOf(l)*34-40)
  const head=row(p)
  add(head,'strong',names[l.kind],'vt-grow')
  button(head,l.locked?t('Unlock','Buka kunci'):t('Lock','Kunci'),()=>{checkpoint();l.locked=!l.locked;draw()})
  if(l.locked)return
  button(head,t('Reset layer','Atur ulang lapisan'),()=>{
   checkpoint()
   d.layers[sel]=IO.layer(l.kind,{name:l.name,asset:l.asset,source:l.source,group:l.group,mask:l.mask,text:l.text})
   draw()
  })
  button(head,t('Duplicate','Gandakan'),()=>{if(d.layers.length>=96)throw Error('limit');checkpoint();d.layers.splice(sel+1,0,IO.layer(l.kind,l));sel++;draw()})
  button(head,t('Remove','Hapus'),()=>{
   const next=d.layers.filter(x=>x!==l)
   const safeDoc=IO.clean({...d,layers:next});checkpoint();d.layers=next;sel=Math.min(sel,d.layers.length-1);d.assets=safeDoc.assets;draw()
  },'bad').disabled=d.layers.length<2
  field(p,t('Layer name','Nama lapisan'),l,'name','text')
  if(l.source>=0){
   select(p,t('Source','Sumber'),Object.fromEntries(targets.map(i=>[i,t('Group ','Grup ')+i])),l.source,
    v=>{checkpoint();l.source=+v;draw()})
   button(p,t('Edit source','Edit sumber'),()=>{sel=d.layers.findIndex(x=>x.group===l.source);draw()})
  }
  if(l.group===0&&l.source<0&&groups.size<12&&d.layers.length<96){
   button(p,t('Wrap in group','Buat grup lapisan'),()=>{
    let index=1
    while(groups.has(index))index++
    const layers=d.layers.slice()
    layers.splice(sel,1,IO.layer('group',{source:index,color:'#ffffff'}),IO.layer(l.kind,{...l,group:index}))
    IO.graph(layers);checkpoint();d.layers=layers;sel++;draw()
   })
  }
  if(l.kind==='lyrics')range(t('Size','Ukuran'),'size',8,220,1)
  if(l.kind==='text'){
   field(p,t('Text','Teks'),l,'text','text')
   range(t('Size','Ukuran'),'size',8,220,1)
  }
  if(l.kind==='image')button(p,t('Replace image','Ganti gambar'),()=>imagePicker(true))
  const isImage=l.kind==='image'||l.kind==='cover'
  if(isImage){
   pick(p,t('Fit','Ukuran'),'fit',{contain:t('Contain','Muat'),cover:t('Crop','Potong'),stretch:t('Stretch','Rentang')})
   tick(t('Grayscale','Abu-abu'),'gray')
  }
  const spectrum=l.kind==='spectrum',wave=l.kind==='wave',particle=l.kind==='particles'
  if(isImage||spectrum||wave||l.kind==='fill'){
   const shapes={circle:t('Circle','Lingkaran')}
   if(spectrum||wave)shapes.linear='Linear'
   else shapes.rect=t('Rectangle','Persegi')
   if(l.kind==='fill')shapes.orb=t('Halo','Pijar')
   if(!shapes[l.form]&&!spectrum&&!wave)l.form='rect'
   pick(p,t('Shape','Bentuk'),'form',shapes,true)
  }
  if(spectrum||wave){
   const variants=wave?{standard:'Waveform',dual:'Dual waveform',oscilloscope:'Oscilloscope'}:{standard:t('Original','Asli'),double:'Double circular',inner:'Inner',outer:'Outer',vertical:'Vertical',horizontal:'Horizontal',mirror:'Mirror',quad:'Quad',radial:'Radial',polygon:'Polygon',spiral:'Spiral',particles:'Particle',tunnel:'Tunnel',neon:'Neon'}
   select(p,t('Geometry','Geometri'),variants,l.shape,v=>{checkpoint();l.shape=v;l.form=['vertical','horizontal','mirror','dual','oscilloscope'].includes(v)||wave?'linear':'circle';draw()})
  }
  if(spectrum||wave||particle){
   if(spectrum)pick(p,t('Style','Gaya'),'style',{bars:t('Bars','Batang'),line:t('Line','Garis'),dots:t('Dots','Titik')})
   range(t('Count','Jumlah'),'count',4,particle?300:512,1)
   tick(t('Mirror','Cermin'),'mirror')
  }
  if(spectrum||wave){
   if(spectrum){
    range(t('Low Hz','Hz bawah'),'low',0,l.high-1,1)
    range(t('High Hz','Hz atas'),'high',l.low+1,22000,1)
    const lo=p.querySelector('[data-prop=low]'),hi=p.querySelector('[data-prop=high]')
    lo.addEventListener('input',()=>hi.min=+lo.value+1)
    hi.addEventListener('input',()=>lo.max=+hi.value-1)
    range('Log → Linear','linear',0,1)
   }
   range(t('Sensitivity','Sensitivitas'),'gain',0,5,.05)
   range(t('Height','Tinggi'),'height',-1,1)
   range(t('Width','Lebar'),'width',.4,30,.1)
   range(t('Smoothing','Kehalusan'),'smooth',0,.97)
   range(t('Delay','Jeda'),'delay',0,8,1)
   range(t('Repeat','Ulang'),'repeat',1,6,1)
   if(l.form==='circle'){range('Radius','radius',.01,.85);range(t('Gap','Celah'),'gap',0,.98)}
   tick(t('Reverse','Balik'),'reverse')
  }
  if(particle){
   range(t('Particle size','Ukuran partikel'),'particleSize',.1,18,.1)
   range(t('Trail','Jejak'),'trail',0,10,.1)
   range(t('Direction','Arah'),'direction',0,360,1)
   range(t('Life · s','Durasi · d'),'life',.5,40,.1)
   tick(t('Vertical mirror','Cermin vertikal'),'mirrorY')
  }
  if(l.kind==='mirror')tick(t('Vertical','Vertikal'),'vertical')
  if(l.kind==='rgb')range(t('Separation','Jarak'),'gain',0,5)
  add(p,'h4',t('Transform','Transformasi'))
  for(const k of ['x','y'])range(k.toUpperCase(),k,-2,3)
  for(const k of ['sx','sy'])range(t('Scale ','Skala ')+k[1].toUpperCase(),k,-5,5)
  range(t('Rotation','Rotasi'),'rotate',-360,360,1)
  range(t('Opacity','Opasitas'),'opacity',0,1)
  pick(p,'Blend','blend',Object.fromEntries(IO.blends.map(x=>[x,x])))
  add(p,'h4',t('Color & light','Warna & cahaya'))
  const gradient=['fill','spectrum','wave','particles','text'].includes(l.kind)
  if(gradient||isImage||['group','rgb'].includes(l.kind))field(p,t('Color','Warna'),l,'color','color')
  if(gradient||l.kind==='rgb')field(p,t('End color','Warna akhir'),l,'end','color')
  if(gradient&&l.form!=='orb')range(t('Angle','Sudut'),'angle',0,360,1)
  if(!particle)range(t('Glow','Pijar'),'glow',0,36,1)
  range('Blur','blur',0,18,.5)
  add(p,'h4',t('Animation','Animasi'))
  for(const k of ['ax','ay'])range('Anchor '+k[1].toUpperCase(),k,0,1)
  pick(p,t('Zoom signal','Sinyal zoom'),'drive',{bass:'Bass',mid:'Mid',sub:'Sub-bass',treble:'Treble',energy:t('Energy','Energi'),beat:'Beat'})
  range('Zoom','zoom',0,1)
  range(t('Beat accent','Aksen beat'),'beat',0,2)
  range(t('Spin °/s','Putar °/d'),'spin',-180,180,1)
  range(t('Speed','Kecepatan'),'speed',0,6,.05)
  range(t('Shake','Getar'),'shake',0,1)
  add(p,'h4',t('Background & transitions','Latar & transisi'))
  field(p,t('Background','Latar'),d,'background','color')
  field(p,t('Fade color','Warna transisi'),d,'fadeColor','color')
  for(const k of ['fadeIn','fadeOut'])field(p,k==='fadeIn'?t('Fade in','Masuk'):t('Fade out','Keluar'),d,k,'range',0,30,.1)
  field(p,t('Author','Pembuat'),d,'author','text')
  field(p,t('Description','Deskripsi'),d.meta,'note','text')
  report(p,d,temp.report)
 }
 T.open=safe(async()=>{
  if(Experience.out)return
  if($('lookBox').matches(':popover-open'))$('lookBox').hidePopover()
  if(!dialog.open)dialog.showModal()
  await home()
 })
 $('templatesButton').onclick=T.open
 dialog.ondragover=e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()}
 dialog.ondrop=safe(e=>{
  if(!e.dataTransfer.files.length)return
  e.preventDefault()
  if(view==='home'||view==='import')return importFiles([...e.dataTransfer.files])
 })
 dialog.oncancel=e=>{
  if(full){e.preventDefault();fullscreen(false)}
  else if(view!=='home'){e.preventDefault();safe(back)()}
 }
 dialog.onclose=()=>{
  epoch++;T.preview(null);fullscreen(false);dialog.replaceChildren();temp=original=null;batch=[];undo=[];redo=[]
 }
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&!invoke&&full)fullscreen(false)})
})()
