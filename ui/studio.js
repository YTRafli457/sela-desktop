const Studio=(()=>{
 const {modes,effects,layouts,backgrounds,presets,clamp}=SelaFX
 const transitions=['Fade','Slide','Pull','Blur','Lift']
 const groups={mixer:effects,allowed:effects,backs:backgrounds,outs:transitions}
 const initial={visual:'Kinetic',layout:'Horizontal',bg:'Aura',tone:'Orbit',unit:'Word',mixer:[21,4],allowed:effects.map((_,i)=>i),backs:[0,1,3,4,5,7,8,9],outs:[0,1,2,3,4],exit:'Fade',weights:{},trigger:'Line',interval:4,seed:String(Math.floor(Math.random()*1e6)),random:false,amount:.7,cap:1,delay:0,span:.36,speed:1,stagger:0,overlap:.18,ease:'Out',amplitude:6,hz:16,angle:16,zoom:.4,blur:10,glow:0,shade:'#132420',palette:'#ff5566,#416bff,#32e7af,#efaa33',brightness:1,saturation:1,contrast:1,opacity:1,direction:34,flow:1,transition:.65,fog:0,colorPower:.75,grain:.03,vignette:.18,face:'Space Grotesk',size:92,weight:700,spacing:-2,gap:.24,height:1.14,align:'center',ink:'#ffffff',highlight:'#cfbaff',outline:0,shadow:0,gradient:false,casing:'Original',width:.8,vertical:.5,inactive:.32,nearby:true,accent:true,wordShift:0,idle:'Particles',react:true,quality:'Auto',fps:60,heavy:true,safe:false,noFlash:true,noCamera:true,reduce:false,highContrast:false,minTransition:.45,hide:false}
 const options={},limits={}
 const sections={
 'Tampilan':{visual:modes,layout:layouts,unit:['Line','Group','Word','Letter'],idle:['Background','Wave','Spectrum','Particles','Beat','Black','Artwork']},
 'Animasi & transisi':{mixer:'list',exit:transitions,amount:[0,2,.05],delay:[0,1,.01],span:[.06,2,.02],speed:[.25,3,.05],stagger:[0,.25,.01],overlap:[0,.8,.01],ease:['Linear','Out','Spring','Smooth']},
 'Efek':{amplitude:[0,35,1],hz:[1,35,1],angle:[-90,90,1],zoom:[0,1,.05],blur:[0,20,1],glow:[0,40,1]},
 'Latar':{bg:backgrounds,shade:'color',palette:'text',brightness:[.1,1.5,.05],saturation:[0,2,.05],contrast:[.2,2,.05],opacity:[0,1,.05],direction:[0,360,1],flow:[0,4,.1],transition:[0,3,.05],fog:[0,40,1],colorPower:[0,1,.05],grain:[0,.5,.01],vignette:[0,1,.05]},
 'Acak':{random:'check',seed:'text',trigger:['Line','Word','Letter','Beat','Beats','Interval','Song','Section'],interval:[1,30,1],allowed:'list',backs:'list',outs:'list'},
 'Tipografi':{face:['Space Grotesk','Arial Black','DM Sans','system-ui','Georgia','Arial','Impact','Consolas','Local'],size:[20,260,2],weight:[200,900,100],spacing:[-3,20,1],gap:[.05,1,.05],height:[1,2,.05],align:['left','center','right'],ink:'color',highlight:'color',gradient:'check',outline:[0,5,.5],shadow:[0,40,1],casing:['Original','UPPER','lower'],width:[.3,.95,.01],vertical:[.12,.88,.01],inactive:[0,1,.01],nearby:'check',accent:'check'},
 'Audio & sinkronisasi':{react:'check',wordShift:[-2,2,.01]},
 'Layar & performa':{quality:['Low','Balanced','High','Ultra','Auto'],fps:[15,60,5],hide:'check',heavy:'check'},
 'Kenyamanan':{reduce:'check',noFlash:'check',noCamera:'check',safe:'check',cap:[0,2,.05],minTransition:[.25,3,.05],highContrast:'check'}}
 const names={layout:'Susunan',unit:'Satuan',weight:'Ketebalan',align:'Perataan',casing:'Kapitalisasi',inactive:'Teks redup',gradient:'Gradasi',outline:'Garis tepi',shadow:'Bayangan',contrast:'Kontras',brightness:'Kecerahan',saturation:'Saturasi',opacity:'Opasitas',direction:'Arah',grain:'Tekstur',vignette:'Tepi gelap',transition:'Transisi',highContrast:'Kontras tinggi',quality:'Kualitas',heavy:'Efek berat',stagger:'Jeda berurutan',trigger:'Ganti saat',angle:'Sudut',visual:'Mode',bg:'Latar',mixer:'Animation Mixer',allowed:'Efek & bobot acak',outs:'Transisi acak',backs:'Latar acak',exit:'Transisi keluar',amount:'Intensitas',delay:'Tunda (s)',span:'Durasi (s)',speed:'Kecepatan',overlap:'Overlap (s)',hz:'Shake Hz',amplitude:'Amplitudo',wordShift:'Offset kata (s)',hide:'Selalu sembunyikan kontrol',noFlash:'Cegah kilatan',noCamera:'Matikan camera shake',reduce:'Kurangi gerak',safe:'Mode aman',cap:'Batas intensitas',minTransition:'Transisi minimum (s)',idle:'Tanpa lirik',nearby:'Baris tetangga',react:'Analisis audio lokal',accent:'Sorot kata aktif',ink:'Warna teks',shade:'Warna statis',fog:'Blur latar',flow:'Kecepatan latar',face:'Font',size:'Ukuran',gap:'Spasi kata',spacing:'Spasi huruf',height:'Tinggi baris',width:'Lebar teks',vertical:'Posisi vertikal',colorPower:'Intensitas warna',palette:'Palet HEX, pisah koma'}
 for(const fields of Object.values(sections))for(const [k,v] of Object.entries(fields))if(Array.isArray(v))(typeof v[0]==='number'?limits:options)[k]=v
 function validate(data){
  const o=structuredClone(initial)
  if(!data||typeof data!=='object')return o
  for(const [k,v] of Object.entries(data)){
   if(!Object.hasOwn(o,k))continue
   if(groups[k]){if(Array.isArray(v))o[k]=[...new Set(v.filter(i=>Number.isInteger(i)&&i>=0&&i<groups[k].length))];continue}
   if(k==='weights'){for(const [id,w] of Object.entries(v||{}))if(/^\d{1,2}$/.test(id)&&Number.isFinite(w))o.weights[id]=clamp(w,0,100);continue}
   if(limits[k]){if(Number.isFinite(v))o[k]=clamp(v,...limits[k]);continue}
   if(options[k]&&!options[k].includes(v))continue
   if(['shade','ink','highlight'].includes(k)&&!/^#[a-f0-9]{6}$/i.test(v))continue
   if(typeof v===typeof o[k])o[k]=typeof v==='string'?v.slice(0,220):v
  }
  return o
 }
 let c=validate({}),saved=new Map(),chosen='',rev=0,pic=null,mediaUrl='',persist
 try{
  let db=JSON.parse(localStorage.getItem('sela.studio')||'{}')
  if(db.version===1)db.current={...db.current,visual:db.current?.mode}
  saved=new Map((db.presets||[]).map(([key,val])=>[key,validate(val)]))
  chosen=db.default||'';c=validate(saved.get(chosen)||db.current)
  // Refresh the old factory look only. Named and imported presets stay untouched.
  if(db.version<3&&!saved.has(chosen)&&c.highlight==='#74ffb4'&&c.ink==='#ffffff'){
   if(['Georgia','system-ui'].includes(c.face))c.face=initial.face
   if(!['Custom Background','Custom Palette','Static Color'].includes(c.bg))
    for(const k of ['bg','grain','brightness','vignette','spacing','shadow','glow','highlight','size','weight'])c[k]=initial[k]
  }
 }catch{}
 const el=(tag,title,parent)=>{let e=document.createElement(tag);e.textContent=title;parent.append(e);return e}
 const button=(where,label,fn)=>{let b=el('button',label,where);b.onclick=fn;return b}
 const panel=$('visualPanel'),message=$('visualMessage')
 const tones={
  Orbit:['#100e22','#5f48ed','#bc6bff','#cfbaff'],
  Bloom:['#200e22','#d23976','#ff965c','#ffb7ce'],
  Laguna:['#061823','#0662ab','#00bf99','#7ef3cf'],
  Mono:['#101013','#484855','#73717b','#e3e3ec']
 }
 const pages={'Tampilan':'style','Tipografi':'style','Latar':'style','Animasi & transisi':'fx','Acak':'fx','Efek':'fx','Audio & sinkronisasi':'sync','Layar & performa':'tools','Kenyamanan':'tools'}
 for(const [name,palette] of Object.entries(tones)){
  const b=button($('tones'),'',()=>{
   c.tone=name;c.bg='Aura';c.random=false;c.highlight=palette[3];c.ink='#ffffff';c.gradient=false
   c.brightness=1;c.contrast=1;c.saturation=1;c.opacity=1
   changed();build()
  })
  b.dataset.tone=name
  const swatch=el('span','Aa',b)
  swatch.style.background='radial-gradient(ellipse at 95% 100%,'+palette[2]+',transparent 62%),linear-gradient(135deg,'+palette[0]+' 15%,'+palette[1]+')'
  el('span',name,b)
 }
 function paint(){
  document.querySelectorAll('#tones button').forEach(b=>b.setAttribute('aria-pressed',String(!c.random&&c.bg==='Aura'&&b.dataset.tone===c.tone)))
 }
 document.querySelectorAll('#studioTabs button').forEach(b=>b.onclick=()=>{
  for(const item of $('studioTabs').children)item.setAttribute('aria-pressed',String(item===b))
  $('studioBody').dataset.tab=b.dataset.tab;panel.scrollTop=0
 })
 function changed(){
  paint()
  rev++;clearTimeout(persist);persist=setTimeout(()=>{try{localStorage.setItem('sela.studio',JSON.stringify({version:3,current:c,presets:[...saved],default:chosen}))}catch{message.textContent='Gagal menyimpan pengaturan'}},200)
 }
 function preset(name){
  if(saved.has(name))c=validate(saved.get(name))
  else if(Object.hasOwn(presets,name)){
   let [visual,bg,mixer]=presets[name]
   Object.assign(c,{visual,bg:backgrounds[bg],mixer:[...mixer],random:visual==='Random',unit:'Word',layout:name==='Rap Typography'?'Mixed':'Horizontal',face:visual==='Dream'?'DM Sans':'Space Grotesk',grain:visual==='Cinematic'?.04:0})
  }
  changed();build()
 }
 function cycle(){preset(modes[(modes.indexOf(c.visual)+1)%modes.length]==='Kinetic'?'Kinetic RGB':({Random:'Random Everything',Adaptive:'Adaptive Visual'}[modes[(modes.indexOf(c.visual)+1)%modes.length]]||modes[(modes.indexOf(c.visual)+1)%modes.length]))}
 function file(parent,title,types,fn){
  let f=el('input','',parent);f.type='file';f.accept=types;f.hidden=true
  button(parent,title,()=>f.click());f.onchange=async()=>{try{if(f.files[0])await fn(f.files[0])}catch{message.textContent='File tidak valid atau tidak didukung.'}}
 }
 function build(){
  const root=$('editor'),opened=[...root.querySelectorAll('details[open]')].map(e=>e.dataset.group)
  root.replaceChildren()
  paint()
  const shortcuts=el('div','',root);shortcuts.className='presets';shortcuts.dataset.page='style'
  const sel=el('select','',shortcuts);sel.add(new Option('Pilih preset',''));sel.setAttribute('aria-label','Preset visual')
  for(let name of [...Object.keys(presets),...saved.keys()])sel.add(new Option(name,name))
  sel.onchange=()=>{if(sel.value){preset(sel.value);$('presetName').value=sel.value}}
  button(shortcuts,'Acak',()=>{c.seed=String(Math.random());c.random=true;changed();build()})
  for(let [name,fields] of Object.entries(sections)){
   const d=el('details','',root);d.dataset.group=name;d.dataset.page=pages[name];d.open=opened.includes(name)
   const summary=el('summary',name,d)
   if(name==='Tipografi'||name==='Tampilan'||name==='Latar')el('span',name==='Tipografi'?c.face:name==='Tampilan'?c.visual:c.bg,summary)
   for(const [k,type] of Object.entries(fields)){
    if(type==='list'){
     el('h4',names[k],d)
     for(let [label,arr] of [['Semua',groups[k].map((_,i)=>i)],['Kosong',[]],['Reset',initial[k]]])button(d,label,()=>{c[k]=[...arr];changed();build()})
     const box=el('div','',d);box.className='pool'
     groups[k].forEach((title,i)=>{
      let l=el('label','',box),input=el('input','',l);input.type='checkbox';input.checked=c[k].includes(i);l.append(title)
      input.onchange=()=>{c[k]=input.checked?[...c[k],i]:c[k].filter(x=>x!==i);if(k==='mixer'){c.visual='Custom';c.random=false;build()}changed()}
      if(k==='allowed'){let num=el('input','',l);num.type='number';num.min=0;num.max=100;num.value=c.weights[i]??1;num.onchange=()=>{num.value=c.weights[i]=clamp(+num.value,0,100);changed()}}
     });continue
    }
    const label=el('label',names[k]||k,d),f=el(options[k]?'select':'input','',label),v=el('output','',label)
    f.dataset.field=k
    if(options[k])for(const opt of options[k])f.add(new Option(opt,opt))
    else if(limits[k]){f.type='range';[f.min,f.max,f.step]=limits[k];v.textContent=c[k]}
    else if(type==='check'){f.type='checkbox';f.checked=c[k]}else f.type=type
    f.value=c[k]
    f.oninput=()=>{c[k]=type==='check'?f.checked:limits[k]?+f.value:f.value;if(limits[k])v.textContent=c[k]
     if(k==='face'||k==='bg')summary.lastChild.textContent=c[k]
     if(k==='visual'){preset(({Kinetic:'Kinetic RGB',Random:'Random Everything',Adaptive:'Adaptive Visual'})[c.visual]||c.visual);return}
     if(k==='random'&&!c.random&&c.visual==='Random'){c.visual='Custom';build()}
     changed()}
   }
   if(name==='Latar')file(d,'Pilih foto / video','image/*,video/*',async f=>{
    if(mediaUrl)URL.revokeObjectURL(mediaUrl);mediaUrl=URL.createObjectURL(f)
    $('film').pause();pic=f.type.startsWith('video')?$('film'):new Image()
    pic.src=mediaUrl;if(pic===$('film')){pic.muted=true;pic.loop=true;await pic.play()}else await pic.decode()
    c.bg='Custom Background';changed();build()
   })
   if(name==='Tipografi')file(d,'Font lokal','.woff,.woff2,.ttf,.otf',async f=>{let face=await new FontFace('Local',await f.arrayBuffer()).load();document.fonts.add(face);c.face='Local';changed();build()})
   if(name.startsWith('Audio'))button(d,'Reset sinkronisasi',()=>{c.wordShift=0;LyricClock.set(0);changed();build()})
  }
  let d=el('details','',root);d.dataset.page='tools';d.dataset.group='personal';d.open=opened.includes('personal');el('summary','Preset pribadi',d)
  let n=el('input','',d);n.id='presetName';n.placeholder='Nama preset'
  const saveAs=(key,settings=c)=>{if(!key||Object.hasOwn(presets,key))return message.textContent='Gunakan nama baru.';saved.set(key,validate(settings));changed();build();$('presetName').value=key;message.textContent='Tersimpan · '+key}
  button(d,'Simpan',()=>saveAs(n.value.trim()))
  button(d,'Duplikat',()=>saveAs((n.value||'Mode')+' copy'))
  button(d,'Ganti nama',()=>{let old=n.value.trim();if(!saved.has(old))return;let k=rename.value.trim();if(k&&!saved.has(k)&&!Object.hasOwn(presets,k)){const original=saved.get(old);saved.delete(old);if(old===chosen)chosen=k;saveAs(k,original)}})
  let rename=el('input','',d);rename.placeholder='Nama pengganti'
  button(d,'Hapus',()=>{saved.delete(n.value);if(chosen===n.value)chosen='';changed();build()})
  button(d,'Default',()=>{if(saved.has(n.value)){chosen=n.value;changed();message.textContent='Default · '+chosen}else message.textContent='Simpan preset terlebih dahulu.'})
  button(d,'Reset',()=>{chosen='';c=validate({});changed();build()})
  button(d,'Ekspor JSON',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,settings:c},null,2)],{type:'application/json'}));a.download='SELA.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})
  file(d,'Impor JSON','.json',async f=>{if(f.size>200000)throw Error();let j=JSON.parse(await f.text());if(![1,2].includes(j.version)||!j.settings||typeof j.settings!=='object')throw Error();if(j.version===1)j.settings.visual=j.settings.mode;c=validate(j.settings);changed();build();message.textContent='Diimpor. Simpan dengan nama baru.'})
 }
 build()
 return {get tone(){return Object.hasOwn(tones,c.tone)?tones[c.tone]:tones.Orbit},get config(){return c},get rev(){return rev},get pic(){return pic},cycle,validate,changed,build}
})()
