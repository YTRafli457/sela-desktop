window.MixUI=(()=>{
 const D=Director,M=SmartMix,t=Experience.t
 const el=(p,tag,text='',cls='')=>{const a=document.createElement(tag);a.textContent=text;a.className=cls;p.append(a);return a}
 const btn=(p,label,fn)=>{const b=el(p,'button',label);b.type='button';b.onclick=fn;return b}
 const row=p=>el(p,'div','','mixRow')
 const group=(p,name,open=false)=>{const d=el(p,'details');d.open=open;el(d,'summary',name);return el(d,'div','','prefGroup')}
 function field(p,label,o,key,spec,after=()=>D.save(false)){
  const wrap=el(p,'label',label),range=Array.isArray(spec),pick=spec!=null&&typeof spec==='object'&&!range
  const a=el(wrap,pick?'select':'input')
  a.dataset.mix=key
  if(pick)for(const [k,v] of Object.entries(spec))a.add(new Option(v,k))
  else a.type=range?'range':spec||'checkbox'
  if(range)[a.min,a.max,a.step]=spec
  if(a.type==='checkbox')a.checked=!!o[key]
  else a.value=o[key]??''
  const display=range?el(wrap,'output',o[key]):null
  a.oninput=()=>{const v=a.type==='checkbox'?a.checked:range?+a.value:a.value;o[key]=v;if(display)display.textContent=v;after(v)}
  return a
 }
 const map=a=>Object.fromEntries(a.map(x=>[x,x]))
 const names=()=>({effects:t('Lyric effects','Efek lirik'),backgrounds:t('Backgrounds','Latar'),themes:t('Themes','Tema'),gradients:t('Gradients','Gradasi'),filters:t('Filters','Filter'),templates:t('Visualizer templates','Template visualizer'),fonts:'Font'})
 const orders=()=>({off:t('Off','Nonaktif'),fixed:t('Fixed','Tetap'),sequential:t('Sequential','Berurutan'),random:t('Random','Acak'),smart:'Smart Shuffle',weighted:t('Weighted random','Acak berbobot'),combo:'Combination Shuffle',stack:t('Fixed stack','Tumpukan tetap'),mix:'Random Mix'})
 const clocks=()=>({line:t('Lyric line','Baris lirik'),word:t('Word','Kata'),section:t('Section · lyric gap','Bagian · jeda lirik'),song:t('Song','Lagu'),beat:'Beat',interval:t('Interval','Interval'),manual:'Manual'})
 let tab='effects',catalog={},onlyFav=false,query=''
 const choices=()=>({effects:Experience.effectNames(),backgrounds:Object.fromEntries(Design.backgrounds.filter(k=>k!=='random').map(k=>[k,Experience.sceneName(k)])),themes:Object.fromEntries(Design.themes.map(k=>[k,Experience.sceneName(k)])),gradients:map(window.StageArt?.gradients||[]),filters:map(window.StageArt?.filters||[]),templates:catalog,fonts:map(Object.keys(Design.typefaces))})
 const repaint=()=>{const p=$('prefBody'),top=p.scrollTop;Experience.show(Experience.tab);p.scrollTop=top}
 const save=()=>{D.save();repaint()}
 const refresh=()=>{D.save(false);repaint()}
 const swap=(a,x)=>a.includes(x)?a.filter(i=>i!==x):[...a,x]
 function open(page='mix',section){
  if(section)tab=section
  Experience.show(page)
  if(!$('options').open)$('options').showModal()
 }
 function mix(panel){
  const k=tab,c=D.cfg[k],list=choices()[k],visible=D.available(k,Object.keys(list)),active=M.pool(c)
  const title=el(panel,'div','','prefGroup')
  field(title,t('Category','Kategori'),{group:k},'group',names(),v=>{tab=v;query='';onlyFav=false;repaint()})
  field(title,t('Order','Urutan'),c,'order',Object.fromEntries((k==='filters'?Object.keys(orders()):M.orders).map(x=>[x,orders()[x]])),()=>{
   if(k==='templates'&&c.order==='off'){Templates.use(null);Templates.configure({defaultId:''})}
   if(c.order==='weighted')c.anti=false
   save()
  })
  if(c.order==='fixed'&&active.length){
   if(!active.includes(c.fixed))c.fixed=active[0]
   field(title,t('Hold','Pertahankan'),c,'fixed',Object.fromEntries(active.map(id=>[id,list[id]||id])),save)
  }
  if(!['fixed','off','stack'].includes(c.order)){
   field(title,t('Change on','Ganti saat'),c,'clock',clocks(),refresh)
   if(c.clock==='interval')field(title,t('Seconds','Detik'),c,'interval',[1,300,1])
   if(c.clock==='beat')el(title,'p',t('Beat changes need active audio analysis.','Pergantian beat perlu analisis audio aktif.'))
   if(c.order==='combo')el(title,'p',t('Use the same timing for linked categories. A cycle visits every checked combination.','Samakan waktu tiap kategori. Setiap kombinasi tercentang mendapat giliran.'))
   if(['weighted','random','smart','mix'].includes(c.order)){
    field(title,t('Avoid repeats','Cegah pengulangan'),c,'anti')
    field(title,t('Cooldown · changes','Jeda · pergantian'),c,'cool',[0,50,1])
   }
   if(c.order==='mix'){
    field(title,t('Minimum · 0 allows none','Minimum · 0 boleh kosong'),D.opt,'min',[0,8,1],v=>{D.opt.max=Math.max(v,D.opt.max);D.save(false)})
    field(title,t('Maximum','Maksimum'),D.opt,'max',[1,8,1],v=>{D.opt.min=Math.min(v,D.opt.min);D.save(false)})
    el(title,'p',t('Current device limit','Batas perangkat saat ini')+' · '+D.cap())
   }
   btn(title,t('Next · M','Berikutnya · M'),D.next)
  }
  if(k==='templates'){
   btn(title,t('Manage templates','Kelola template'),()=>{$('options').close();Templates.open()})
   if(!Object.keys(catalog).length)reload()
  }
  if(['filters','gradients'].includes(k))btn(title,t('Customize','Sesuaikan'),()=>open(k==='filters'?'filters':'art'))
  if(c.order==='weighted')el(panel,'p',t('Weight 0 excludes an item. Percentages show the base chance before cooldown.','Bobot 0 menonaktifkan item. Persentase menunjukkan peluang dasar sebelum jeda.'))
  const tools=row(panel),find=el(tools,'input')
  find.type='search';find.placeholder=t('Search','Cari');find.value=query
  btn(tools,onlyFav?'★':'☆',()=>{onlyFav=!onlyFav;repaint()}).title=t('Favorites','Favorit')
  const set=a=>{D.select(k,a);repaint()}
  btn(tools,t('All','Semua'),()=>set(visible))
  btn(tools,t('Clear','Kosongkan'),()=>set([]))
  const box=el(panel,'div','','mixChoices')
  function draw(){
   box.replaceChildren()
   const weights=[]
   function chances(){
    const sum=c.items.reduce((s,key)=>s+M.weight(c,key),0)
    for(const [key,e] of weights)e.textContent=c.items.includes(key)&&sum?(100*M.weight(c,key)/sum).toFixed(1)+'%':'0%'
   }
   for(const key of visible.filter(id=>(!onlyFav||c.stars.includes(id))&&list[id].toLowerCase().includes(query.toLowerCase()))){
    const line=row(box),label=el(line,'label'),a=el(label,'input')
    a.type='checkbox';a.checked=c.items.includes(key);a.dataset.choice=key
    label.append(list[key]);a.onchange=()=>set(swap(c.items,key))
    if(c.order==='weighted'||c.weights[key]===0){
     const slider=el(line,'input');slider.type='range';slider.value=M.weight(c,key);slider.setAttribute('aria-label',t('Weight','Bobot')+' · '+list[key])
     const number=el(line,'output',slider.value);weights.push([key,el(line,'small')])
     slider.oninput=()=>{number.textContent=slider.value;c.weights[key]=+slider.value;D.save(false);chances()}
    }
    btn(line,c.stars.includes(key)?'★':'☆',()=>{c.stars=swap(c.stars,key);refresh()}).title=t('Favorite','Favorit')
    btn(line,'−',()=>{c.hidden.push(key);D.select(k,c.items);repaint()}).title=t('Hide','Sembunyikan')
   }
   chances()
  }
  find.oninput=()=>{query=find.value;draw()};draw()
  const hidden=group(panel,t('Hidden items','Item tersembunyi')+' · '+c.hidden.length)
  for(const key of c.hidden)btn(hidden,'+ '+(list[key]||key),()=>{c.hidden=swap(c.hidden,key);save()})
  btn(hidden,t('Restore all','Pulihkan semua'),()=>{c.hidden=[];save()})
  btn(panel,t('Reset playback rules','Atur ulang aturan'),()=>{D.cfg[k]=M.config(k,{items:c.items,hidden:c.hidden,stars:c.stars});save()})
 }
 async function reload(){
  const built=window.Patterns?.names||{}
  try{catalog={...built,...Object.fromEntries((await TemplateStore.list()).map(m=>[m.id,m.name]))}}catch{catalog=built}
  if(Object.keys(catalog).length&&Experience.tab==='mix'&&tab==='templates')repaint()
 }
 function limits(p){
  const c=Studio.config,o=D.opt,a=group(p,t('Visual safety','Kenyamanan visual'),true)
  for(const [k,name] of Object.entries({noFlash:t('Anti-strobe · disable flashes','Anti-strobo · matikan kilatan'),noCamera:t('Disable shakes','Matikan getaran'),reduce:t('Reduced motion','Kurangi gerak')}))
   field(a,name,c,k,null,()=>{Studio.changed?.();D.save()})
  for(const [k,name] of Object.entries({limit:t('Intensity limit','Batas intensitas'),distortion:t('Distortion limit','Batas distorsi'),shake:t('Shake limit','Batas getaran'),brightness:t('Brightness','Kecerahan'),dim:t('Dim background','Redupkan latar')}))field(a,name,o,k,[k==='brightness'?.3:0,1,.05])
  field(a,t('Automatic contrast','Kontras otomatis'),o,'contrast')
  field(a,t('Text shadow','Bayangan teks'),o,'shadow')
  const b=group(p,t('Quality & analysis','Kualitas & analisis'),true)
  field(b,t('Windows output mix','Gabungan audio Windows'),{mix:Templates.prefs.mix},'mix',null,v=>Templates.configure({mix:v}))
  el(b,'p',t('Includes other apps on the default output. Audio stays in memory.','Suara aplikasi lain pada output utama dapat ikut terdeteksi. Audio hanya di memori.'))
  field(b,t('Quality','Kualitas'),c,'quality',{Low:t('Low','Rendah'),Balanced:t('Medium','Sedang'),High:t('High','Tinggi'),Ultra:'Ultra',Auto:t('Automatic','Otomatis')},()=>{Studio.changed?.();D.save()})
  field(b,'FPS',c,'fps',[15,60,5],()=>{Studio.changed?.();D.save(false)})
  field(b,t('Resolution','Resolusi'),o,'res',[.4,1,.05])
  field(b,t('Adjust filter limit','Sesuaikan batas filter'),o,'auto')
  field(b,t('Gradient transition','Transisi gradasi'),o,'transition',{fade:'Fade',instant:t('Instant','Langsung')})
  field(b,t('Audio gain','Penguatan audio'),o,'gain',[.1,3,.05])
  field(b,'Smoothing',o,'smooth',[0,1,.05])
 }
 const ui={el,group,row,field,btn,save,repaint,map,refresh,open,choices,reload,show(page,p){
  if(page==='mix')mix(p)
  else if(page==='limits')limits(p)
  else if(['art','filters'].includes(page)&&window.StageArt)StageArt.settings(p,page,ui)
  else if(page==='presets'&&window.MixPresets)MixPresets.page(p,ui)
  else return false
  return true
 },onSong(){window.MixPresets?.song()}}
 $('quickMix').onclick=()=>open('mix')
 $('templates').addEventListener('close',()=>{catalog={}})
 return ui
})()
