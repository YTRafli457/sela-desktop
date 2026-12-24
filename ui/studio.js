const Studio=(()=>{
 const {modes,effects,layouts,backgrounds,presets,clamp}=SelaFX
 const transitions=['Fade','Slide','Pull','Blur','Lift']
 const groups={mixer:effects,allowed:effects,backs:backgrounds,outs:transitions}
 const initial={visual:'Kinetic',layout:'Horizontal',bg:'RGB Per Line',unit:'Word',mixer:[21,12],allowed:effects.map((_,i)=>i),backs:[0,1,3,4,5,7,8,9],outs:[0,1,2,3,4],exit:'Fade',weights:{},trigger:'Line',interval:4,seed:String(Math.floor(Math.random()*1e6)),random:false,amount:.7,cap:1,delay:0,span:.36,speed:1,stagger:0,overlap:.18,ease:'Out',amplitude:6,hz:16,angle:16,zoom:.4,blur:10,glow:5,shade:'#132420',palette:'#ff5566,#416bff,#32e7af,#efaa33',brightness:.72,saturation:1,contrast:1,opacity:1,direction:34,flow:1,transition:.65,fog:0,colorPower:.75,grain:0,vignette:.42,face:'system-ui',size:102,weight:800,spacing:0,gap:.26,height:1.16,align:'center',ink:'#ffffff',highlight:'#74ffb4',outline:0,shadow:10,gradient:false,casing:'Original',width:.8,vertical:.5,inactive:.32,nearby:true,accent:true,manual:0,wordShift:0,idle:'Particles',react:true,quality:'Auto',fps:60,heavy:true,safe:false,noFlash:true,noCamera:true,reduce:false,highContrast:false,minTransition:.45,hide:false}
 const options={},limits={}
 const sections={
 'Tampilan':{visual:modes,layout:layouts,unit:['Line','Group','Word','Letter'],idle:['Background','Wave','Spectrum','Particles','Beat','Black','Artwork']},
 'Animasi & transisi':{mixer:'list',exit:transitions,amount:[0,2,.05],delay:[0,1,.01],span:[.06,2,.02],speed:[.25,3,.05],stagger:[0,.25,.01],overlap:[0,.8,.01],ease:['Linear','Out','Spring','Smooth']},
 'Efek':{amplitude:[0,35,1],hz:[1,35,1],angle:[-90,90,1],zoom:[0,1,.05],blur:[0,20,1],glow:[0,40,1]},
 'Latar':{bg:backgrounds,shade:'color',palette:'text',brightness:[.1,1.5,.05],saturation:[0,2,.05],contrast:[.2,2,.05],opacity:[0,1,.05],direction:[0,360,1],flow:[0,4,.1],transition:[0,3,.05],fog:[0,40,1],colorPower:[0,1,.05],grain:[0,.5,.01],vignette:[0,1,.05]},
 'Acak':{random:'check',seed:'text',trigger:['Line','Word','Letter','Beat','Beats','Interval','Song','Section'],interval:[1,30,1],allowed:'list',backs:'list',outs:'list'},
 'Tipografi':{face:['system-ui','Georgia','Arial','Impact','Consolas','Local'],size:[20,260,2],weight:[200,900,100],spacing:[-3,20,1],gap:[.05,1,.05],height:[1,2,.05],align:['left','center','right'],ink:'color',highlight:'color',gradient:'check',outline:[0,5,.5],shadow:[0,40,1],casing:['Original','UPPER','lower'],width:[.3,.95,.01],vertical:[.12,.88,.01],inactive:[0,1,.01],nearby:'check',accent:'check'},
 'Audio & sinkronisasi':{react:'check',manual:[-5,5,.01],wordShift:[-2,2,.01]},
 'Layar & performa':{quality:['Low','Balanced','High','Ultra','Auto'],fps:[15,60,5],hide:'check',heavy:'check'},
 'Kenyamanan':{reduce:'check',noFlash:'check',noCamera:'check',safe:'check',cap:[0,2,.05],minTransition:[.25,3,.05],highContrast:'check'}}
 const names={visual:'Mode',bg:'Latar',mixer:'Animation Mixer',allowed:'Efek & bobot acak',outs:'Transisi acak',backs:'Latar acak',exit:'Transisi keluar',amount:'Intensitas',delay:'Tunda (s)',span:'Durasi (s)',speed:'Kecepatan',overlap:'Overlap (s)',hz:'Shake Hz',amplitude:'Amplitudo',manual:'Offset global (s)',wordShift:'Offset kata (s)',hide:'Selalu sembunyikan kontrol',noFlash:'Cegah kilatan',noCamera:'Matikan camera shake',reduce:'Kurangi gerak',safe:'Mode aman',cap:'Batas intensitas',minTransition:'Transisi minimum (s)',idle:'Tanpa lirik',nearby:'Baris tetangga',react:'Analisis audio lokal',accent:'Sorot kata aktif',ink:'Warna teks',shade:'Warna statis',fog:'Blur latar',flow:'Kecepatan latar',face:'Font',size:'Ukuran',gap:'Spasi kata',spacing:'Spasi huruf',height:'Tinggi baris',width:'Lebar teks',vertical:'Posisi vertikal',colorPower:'Intensitas warna',palette:'Palet HEX, pisah koma'}
 for(const fields of Object.values(sections))for(const [k,v] of Object.entries(fields))if(Array.isArray(v))(typeof v[0]==='number'?limits:options)[k]=v
 function validate(data){
  const o=structuredClone(initial)
  if(!data||typeof data!=='object')return o
  for(const [k,v] of Object.entries(data)){
   if(!Object.hasOwn(o,k))continue
   if(groups[k]){if(Array.isArray(v))o[k]=[...new Set(v.filter(i=>Number.isInteger(i)&&i>=0&&i<groups[k].length))];continue}
   if(k==='weights'){for(const [id,w] of Object.entries(v||{}))if(/^\d{1,2}$/.test(id)&&Number.isFinite(w))o.weights[id]=clamp(w,1,10);continue}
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
 }catch{}
 const el=(tag,title,parent)=>{let e=document.createElement(tag);e.textContent=title;parent.append(e);return e}
 const button=(where,label,fn)=>{let b=el('button',label,where);b.onclick=fn;return b}
 const panel=$('visualPanel'),message=$('visualMessage')
 function changed(){
  rev++;clearTimeout(persist);persist=setTimeout(()=>{try{localStorage.setItem('sela.studio',JSON.stringify({version:2,current:c,presets:[...saved],default:chosen}))}catch{message.textContent='Gagal menyimpan pengaturan'}},200)
 }
 function preset(name){
  if(saved.has(name))c=validate(saved.get(name))
  else if(Object.hasOwn(presets,name)){
   let [visual,bg,mixer]=presets[name]
   Object.assign(c,{visual,bg:backgrounds[bg],mixer:[...mixer],random:visual==='Random',unit:'Word',layout:name==='Rap Typography'?'Mixed':'Horizontal',face:['Dream','Cinematic'].includes(visual)?'Georgia':'system-ui',grain:visual==='Cinematic'?.09:0})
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
  const sel=el('select','',root);sel.add(new Option('Preset…',''))
  for(let name of [...Object.keys(presets),...saved.keys()])sel.add(new Option(name,name))
  sel.onchange=()=>{if(sel.value){$('presetName').value=sel.value;preset(sel.value)}}
  button(root,'Acak sekarang',()=>{c.seed=String(Math.random());c.random=true;changed();build()})
  for(let [name,fields] of Object.entries(sections)){
   const d=el('details','',root);d.dataset.group=name;d.open=opened.includes(name);el('summary',name,d)
   for(const [k,type] of Object.entries(fields)){
    if(type==='list'){
     el('h4',names[k],d)
     for(let [label,arr] of [['Semua',groups[k].map((_,i)=>i)],['Kosong',[]],['Reset',initial[k]]])button(d,label,()=>{c[k]=[...arr];changed();build()})
     const box=el('div','',d);box.className='pool'
     groups[k].forEach((title,i)=>{
      let l=el('label','',box),input=el('input','',l);input.type='checkbox';input.checked=c[k].includes(i);l.append(title)
      input.onchange=()=>{c[k]=input.checked?[...c[k],i]:c[k].filter(x=>x!==i);if(k==='mixer'){c.visual='Custom';c.random=false;build()}changed()}
      if(k==='allowed'){let num=el('input','',l);num.type='number';num.min=1;num.max=10;num.value=c.weights[i]||1;num.onchange=()=>{num.value=c.weights[i]=clamp(+num.value,1,10);changed()}}
     });continue
    }
    const label=el('label',names[k]||k,d),f=el(options[k]?'select':'input','',label),v=el('output','',label)
    if(options[k])for(const opt of options[k])f.add(new Option(opt,opt))
    else if(limits[k]){f.type='range';[f.min,f.max,f.step]=limits[k];v.textContent=c[k]}
    else if(type==='check'){f.type='checkbox';f.checked=c[k]}else f.type=type
    f.value=c[k]
    f.oninput=()=>{c[k]=type==='check'?f.checked:limits[k]?+f.value:f.value;if(limits[k])v.textContent=c[k]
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
   if(name.startsWith('Audio'))button(d,'Reset sinkronisasi',()=>{c.manual=c.wordShift=0;$('offset').value=0;$('offset').oninput();changed();build()})
  }
  let d=el('div','',root);el('h4','Preset pribadi',d)
  let n=el('input','',d);n.id='presetName';n.placeholder='Nama preset'
  const saveAs=key=>{if(!key||Object.hasOwn(presets,key))return message.textContent='Gunakan nama baru.';saved.set(key,validate(c));changed();build();$('presetName').value=key;message.textContent='Tersimpan · '+key}
  button(d,'Simpan',()=>saveAs(n.value.trim()))
  button(d,'Duplikat',()=>saveAs((n.value||'Mode')+' copy'))
  button(d,'Ganti nama',()=>{let old=n.value.trim();if(!saved.has(old))return;let k=rename.value.trim();if(k&&!saved.has(k)&&!Object.hasOwn(presets,k)){saved.delete(old);if(old===chosen)chosen=k;saveAs(k)}})
  let rename=el('input','',d);rename.placeholder='Nama pengganti'
  button(d,'Hapus',()=>{saved.delete(n.value);if(chosen===n.value)chosen='';changed();build()})
  button(d,'Default',()=>{if(saved.has(n.value)){chosen=n.value;changed();message.textContent='Default · '+chosen}else message.textContent='Simpan preset terlebih dahulu.'})
  button(d,'Reset',()=>{chosen='';c=validate({});changed();build()})
  button(d,'Ekspor JSON',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,settings:c},null,2)],{type:'application/json'}));a.download='SELA.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})
  file(d,'Impor JSON','.json',async f=>{if(f.size>200000)throw Error();let j=JSON.parse(await f.text());if(![1,2].includes(j.version)||!j.settings||typeof j.settings!=='object')throw Error();if(j.version===1)j.settings.visual=j.settings.mode;c=validate(j.settings);changed();build();message.textContent='Diimpor. Simpan dengan nama baru.'})
 }
 build()
 return {get config(){return c},get rev(){return rev},get pic(){return pic},cycle,validate,changed,build}
})()
