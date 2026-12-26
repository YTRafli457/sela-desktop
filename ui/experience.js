const Experience=(()=>{
 const body=document.body,out=Number.isInteger(window.__SELA_OUTPUT)
 const defaults={lang:'en',startup:'fullscreen',autoUpdate:false,channel:'beta',skip:'',welcome:true,living:true,pulse:true,breakStyle:'pulse',bratBlur:.6,spectrum:true,remind:0,adText:'',pure:false,vocal:true,echoSize:1,echoBlur:0,echoAlpha:.19,echoGap:1.1,echoMotion:true,echoColor:'',fonts:{},intensity:.75,speed:1,sensitivity:1,bass:1,palette:true,font:false,motion:true,effect:true,flash:false}
 let p=structuredClone(defaults),activeTheme='aura',lastScene,echoAt=Infinity,tab='general',lastGreeting=false,ad=false,lastMode='',toastId,first=true,bootTimer
 try{
  const saved=JSON.parse(localStorage.getItem('sela.experience.1'))
  if(saved?.bootFull===false)p.startup='windowed'
  for(const [key,value] of Object.entries(saved||{}))if(Object.hasOwn(defaults,key)&&typeof defaults[key]===typeof value&&value!==null)p[key]=value
 }catch{}
 const t=(en,id)=>p.lang==='id'?id:en
 const notice=msg=>{clearTimeout(toastId);$('feedback').textContent=msg;$('feedback').hidden=false;toastId=setTimeout(()=>$('feedback').hidden=true,3500)}
 const save=()=>{if(!out)try{localStorage.setItem('sela.experience.1',JSON.stringify(p))}catch{notice(t('Only saved until you close SELA.','Tersimpan sampai SELA ditutup.'))}}
 const names=['Video 1 · Original','Video 2 · Electric','Video 3 · Editorial','Video 4 · Cinematic','Video 5 · Acid','Video 6 · Aurora','Video 7 · Brutalist','Video 8 · Dreamy','Strawberry Milk','Midnight Rose','Lavender Dream','Cherry Blossom','Cotton Candy','Peach Sunset','Blush Pink','Bubble Pop','Coquette','Rose','Bold Pink','Pastel','Original','Pink','Inverted','Blue','Cream','Purple','Dynamic','Beat','Random','Brat Paper','Brat Mono','Brat Stack','RGB Rave','Pink Rave','Cyberpunk','Laser Party','Neon Bass','Hardstyle','Smart Random']
 function families(){
  return [[t('Classic','Klasik'),Design.basics],['Video',Design.video],['Pastel',Design.themes],['Brat',Design.brat],['DJ & Rave',Design.dj]]
 }
 function sceneName(key){
  const labels=['Aura',t('Cover','Sampul'),t('Dark','Gelap'),t('Light','Terang'),t('Rain','Hujan')]
  return labels[Design.basics.indexOf(key)]||names[Design.scenes.indexOf(key)]||'Aura'
 }
 function fillScenes(el,inherit=false){
  el.replaceChildren()
  if(inherit)el.add(new Option(t('Follow main','Ikuti utama'),''))
  for(const [label,values] of families()){
   const group=document.createElement('optgroup');group.label=label
   for(const key of window.Director?.available('backgrounds',values)||values)group.append(new Option(sceneName(key),key))
   el.append(group)
  }
 }
 function describeBackgrounds(list){
  const first=list.length?sceneName(list[0]):t('Neutral','Netral')
  $('sceneName').textContent=list.length>1?first+' +'+(list.length-1):first
  $('sceneList').setAttribute('aria-label',t('Choose backgrounds','Pilih latar')+' · '+$('sceneName').textContent)
 }
 function backgroundPanel(panel){
  const toolbar=item(panel,'div','','sceneTools')
  const count=item(toolbar,'span','','count')
  count.setAttribute('aria-live','polite')
  const all=item(toolbar,'button',t('Select all','Pilih semua'))
  const clear=item(toolbar,'button',t('Clear','Kosongkan'))
  all.id='allScenes';clear.id='clearScenes'
  item(panel,'p',t('Only checked backgrounds play. Adjust their order and timing in Smart Mix.','Hanya latar tercentang yang tampil. Atur urutan dan waktu di Smart Mix.'))
  const selected=()=>FocusView.settings.backgrounds
  const tiles=[]
  function update(){
   const list=selected()
   count.textContent=list.length?list.length+t(' selected',' dipilih'):t('Neutral','Netral')
   all.disabled=list.length===tiles.length
   clear.disabled=!list.length
   for(const box of tiles){
    const n=list.indexOf(box.dataset.bg)
    box.checked=n!==-1
    box.parentElement.querySelector('small').textContent=n!==-1?String(n+1):''
   }
  }
  const choose=list=>{FocusView.selectBackgrounds(list);update()}
  all.onclick=()=>choose([...new Set([...selected(),...Design.backgrounds])])
  clear.onclick=()=>choose([])
  for(const [label,choices] of families()){
   item(panel,'h3',label,'groupName')
   if(choices===Design.dj)item(panel,'button',t('Visualizer Templates','Template Visualizer')).onclick=()=>window.Templates.open()
   const grid=item(panel,'div','','sceneGrid')
   for(const key of window.Director?.available('backgrounds',choices)||choices){
    const tile=item(grid,'label','','sceneTile')
    const swatch=item(tile,'span','','swatch')
    const scene=Design.scene(key,0,p,'SELA')
    const palette=Design.colors[scene.tone]||FocusPalette.palette(scene.tone,meanCover,0)
    swatch.style.setProperty('--bg',palette[0])
    swatch.style.setProperty('--accent',palette[2])
    swatch.dataset.sample=key
    item(tile,'span',sceneName(key).replace(/^Video (\d+) · /,'$1 · '),'sceneCaption')
    item(tile,'small','','rank').setAttribute('aria-hidden','true')
    const box=item(tile,'input','','check')
    box.type='checkbox';box.dataset.bg=key;box.setAttribute('aria-label',sceneName(key))
    box.onchange=()=>choose(box.checked?[...selected(),key]:selected().filter(x=>x!==key))
    tiles.push(box)
   }
  }
  update()
 }
 function effectNames(){
  return {marker:t('Marker','Stabilo'),solo:t('Solo','Per kata'),echo:t('Echo','Gema'),paper:t('Paper','Halaman'),still:t('Still','Tenang'),
   electric:'Electric',editorial:'Editorial',cinema:'Cinematic',acid:'Acid',aurora:'Aurora',brutal:'Brutalist',dreamy:'Dreamy',bratPaper:'Brat Paper',bratMono:'Brat Mono',bratStack:'Brat Stack'}
 }
 function selectionLabels(count){
  $('allEffects').textContent=count===(window.Director?.available('effects',Design.looks).length??Design.looks.length)?t('Clear','Kosongkan'):t('Select all','Pilih semua')
  $('autoEffects').setAttribute('aria-pressed',String(count===0))
  $('effectCount').textContent=count===0?t('Plain lyrics','Lirik polos'):count===1?t('1 effect · every line','1 efek untuk semua baris'):count+t(' selected',' dipilih')
 }
 const generalFont={face:'Default',weight:0,size:1,space:0,word:0,height:1.12,outline:0,shadow:0,align:'center'}
 function fontOptions(theme){return {...generalFont,...p.fonts[theme]}}
 function setFont(f){p.fonts[activeTheme]={...fontOptions(activeTheme),...f};refresh()}
 function addSizeControl(row){
  const label=item(row,'label','')
  item(label,'span','')
  const range=item(label,'input',''),reset=item(row,'button','100%')
  Object.assign(range,{type:'range',min:'50',max:'200',step:'5'})
  reset.type='button'
  reset.dataset.keep=''
  range.oninput=()=>setSize(+range.value)
  reset.onclick=()=>setSize(100)
  syncSize(fontOptions(activeTheme).size)
 }
 function syncSize(size){
  const percent=Math.round(size*100)
  for(const row of document.querySelectorAll('.sizeRow')){
   const input=row.querySelector('input')
   if(!input)continue
   const name=row.querySelector('span'),reset=row.querySelector('button')
   name.textContent=t('Lyric size','Ukuran lirik')
   input.value=percent
   input.setAttribute('aria-valuetext',percent+'%')
   reset.textContent=percent+'%'
   reset.title=t('Reset lyric size to 100%','Kembalikan ukuran lirik ke 100%')
   reset.setAttribute('aria-label',reset.textContent+' · '+reset.title)
  }
 }
 function setSize(percent){
  const size=percent/100
  p.fonts[activeTheme]={...fontOptions(activeTheme),size}
  if(lastScene)lastScene.size=size
  syncSize(size)
  save()
  // Reflow the current text without replaying its entrance on every slider step.
  if(window.FocusView?.enabled)window.FocusView.resizeLyrics()
 }
 function refresh(){save();window.FocusView?.refresh();labels()}
 function labels(){
  $('templatesButton').textContent=t('Visualizer Templates','Template Visualizer')
  const id=p.lang==='id'
  document.documentElement.lang=id?'id':'en'
  body.classList.toggle('staticLogo',!p.living)
  body.classList.toggle('pure',p.pure)
  $('pure').checked=p.pure;$('vocal').checked=p.vocal
  $('greetTitle').textContent=t('Welcome to SELA Lyrics.','Selamat datang di SELA Lyrics.')
  $('tagline').textContent=t('Your music. Your lyrics. Your vibe.','Musikmu. Lirikmu. Suasanamu.')
  $('waitMusic').textContent=t('Waiting for your music…','Menunggu musik diputar…')
  $('quickVisual').textContent=t('Effects & motion','Efek & gerak')
  $('styleSettings').title=t('Settings','Pengaturan')
  $('styleSettings').setAttribute('aria-label',$('styleSettings').title)
  $('closeOptions').setAttribute('aria-label',t('Close','Tutup'))
  syncSize(fontOptions(activeTheme).size)
  selectionLabels(window.FocusView?.settings.effects.length||0)
  $('prompt').textContent=t('Play a song on Spotify, YouTube Music, or another compatible player.','Putar lagu di Spotify, YouTube Music, atau pemutar musik lainnya.')
  $('skipIntro').textContent=t('Skip','Lewati')
  $('breakView').dataset.style=p.breakStyle
  $('waitingTrack').textContent=t('Waiting for the next track…','Menunggu lagu berikutnya…')
  $('breakTitle').textContent=t('Music will be back shortly.','Musik segera kembali.')
  $('breakNote').textContent=p.adText||t('This ad is from your music player, not SELA.','Iklan ini berasal dari pemutar musikmu, bukan dari SELA.')
  for(const [id,a,b] of [['preferences','Settings','Pengaturan'],['about','About SELA','Tentang SELA'],['displays','Displays','Layar'],['effectsTitle','Lyric effects','Efek lirik']])$(id).textContent=t(a,b)
  window.SelaLanguage?.apply()
  describeBackgrounds(window.FocusView?.settings.backgrounds||[])
 }
 function position(){
  const box=$('markSpot').getBoundingClientRect()
  if(ad){
   const ring=$('breakView').querySelector('.pulseRing')
   const style=$('markSpot').style
   style.setProperty('--breakX',(ring.offsetLeft+ring.offsetWidth/2-box.left-box.width/2)+'px')
   style.setProperty('--breakY',(ring.offsetTop+ring.offsetHeight/2-box.top-box.height/2)+'px')
   style.setProperty('--breakScale',ring.offsetWidth*.68/box.width)
  }
  const offset=Math.min(innerHeight*.162,138)
  const style=$('markSpot').style
  style.setProperty('--mx',(innerWidth/2-box.left-box.width/2)+'px')
  style.setProperty('--my',(innerHeight/2-offset-box.top-box.height/2)+'px')
  style.setProperty('--ms',Math.min(5,innerHeight/157,innerWidth/113))
 }
 // One persistent SVG. The greeting, playback mark and pause bars never overlap.
 let returnAfter=0,hadTrack=false,demoStarted=false
 function playbackMark(home,intermission){
  if(mode!=='demo')demoStarted=false
  else if(running)demoStarted=true
  const loaded=mode==='win'?key&&key!=='idle'&&!sessionMessage:mode==='local'?duration>0:demoStarted
  const state=!home&&!intermission&&!window.selaAd&&loaded&&!running?'paused':'playing'
  const mark=$('livingMark')
  if(mark.dataset.state!==state)mark.dataset.state=state
 }
 function finish(){
  body.classList.remove('intro')
  clearTimeout(bootTimer)
 }
 function ready(){
  const focus=body.classList.contains('focus')
  const windows=focus&&!out&&mode==='win'
  const inBreak=(mode==='win'||out)&&window.selaAd===true&&p.pulse&&focus
  const waiting=windows&&body.classList.contains('waiting')
  const intro=windows&&!inBreak&&p.welcome&&!reduced.matches&&!$('lessMotion').checked&&!Studio.config.safe&&!Studio.config.reduce
  if(first&&focus&&!out){
   first=false
   if(intro){
    body.classList.add('intro','firstPaint')
    requestAnimationFrame(()=>requestAnimationFrame(()=>body.classList.remove('firstPaint')))
    bootTimer=setTimeout(finish,4650)
   }
  }
  // Keep the tagline readable even when a Windows session arrives on the first frame.
  if(!intro&&body.classList.contains('intro'))finish()
  // Ignore short gaps between Windows sessions. The full intro runs only once.
  if(!windows||!waiting){
   returnAfter=0
   hadTrack=windows
  }else if(hadTrack&&!returnAfter)returnAfter=performance.now()+2600
  const opening=body.classList.contains('intro')
  const wait=opening||(waiting&&performance.now()>=returnAfter)
  if(wait!==lastGreeting){
   lastGreeting=wait
   if(wait)position()
   $('welcome').inert=!wait
   body.classList.toggle('greeting',wait)
   if(!wait)window.FocusView?.wake()
  }
  if(inBreak!==ad){
   ad=inBreak;$('breakView').hidden=!ad
   body.classList.toggle('onBreak',ad)
   if(ad&&!out)position()
  }
  if(!out)playbackMark(wait,inBreak)
  if(lastMode!==mode){lastMode=mode;$('localVolume').hidden=mode!=='local'}
 }
 $('skipIntro').onclick=finish
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&body.classList.contains('intro')&&!document.querySelector(':popover-open,dialog[open]'))finish()
 })
 window.addEventListener('resize',position)
 document.fonts.ready.then(position)
 function appearance(theme,i,seed,fontTheme){
  const changed=fontTheme!==activeTheme
  activeTheme=fontTheme
  const scene=Design.scene(theme,i,p,seed),type=fontOptions(activeTheme)
  if(out&&window.outputFont)type.face=window.outputFont
  if(window.Director?.cfg.fonts.hidden.includes(type.face))type.face='Default'
  const face=(out&&window.outputFont&&!window.Director?.cfg.fonts.hidden.includes(window.outputFont)?window.outputFont:null)||window.Director?.picks.fonts||(type.face==='Default'?scene.face:type.face)
  const stage=$('focusStage')
  stage.dataset.family=scene.family;stage.dataset.motion=scene.motion
  stage.dataset.parity=String(Math.max(i,0)%2)
  stage.dataset.face=face
  const set=(key,value)=>stage.style.setProperty('--'+key,value)
  set('face',Design.typefaces[face]||'var(--heading)')
  set('weight',type.weight||({'Arial Black':900,'Inter Black':900,'Montserrat ExtraBold':800,'Bebas Neue':400}[face]||700))
  set('space',type.space+'em');set('word',type.word+'em');set('lh',type.height)
  set('align',type.align);set('outline',type.outline+'px');set('shadow',type.shadow+'px')
  set('bratBlur',p.bratBlur+'px');set('intensity',p.intensity);set('velocity',1/p.speed+'s')
  set('echoAlpha',p.echoAlpha);set('echoBlur',p.echoBlur+'px');set('echoSize',p.echoSize)
  set('echoColor',p.echoColor||'currentColor');set('echoGap',p.echoGap)
  stage.classList.toggle('movingEcho',p.echoMotion)
  if(changed||lastScene?.size!==type.size)syncSize(type.size)
  $('faceList').value=type.face
  lastScene={...scene,size:type.size}
  return lastScene
 }
 function rowFor(row,i){
  const layer=$('echoLayer')
  layer.replaceChildren();layer.hidden=true;echoAt=Infinity
  const match=p.vocal?Design.echo(row,rows[i-1]):null
  $('focusStage').classList.toggle('hasBacking',!!match)
  if(!match)return row
  for(let n=0;n<4;n++){
   const line=document.createElement('div')
   line.textContent=match.back;layer.append(line)
  }
  echoAt=match.at
  return match.row
 }
 let lastSpectrum=-100
 function motion(timecode,calm){
  const stage=$('focusStage'),echo=$('echoLayer')
  if((timecode<echoAt)!==echo.hidden)echo.hidden=timecode<echoAt
  const beat=lastScene?.family==='dj'||stage.dataset.theme==='bratBeat'
  const bars=$('spectrumBars')
  if(!beat){bars.hidden=true;stage.style.removeProperty('--power');return}
  const a=window.Templates?.levels()||{active:false}
  const live=a.active&&running&&!a.silent
  const level=calm||!live?0:Math.min(1,(a.bass*p.bass*.55+a.pulse*p.sensitivity*.75)*p.intensity)
  stage.style.setProperty('--power',level.toFixed(3))
  const draw=live&&p.spectrum&&lastScene.family==='dj'&&!calm&&Studio.config.quality!=='Low'
  bars.hidden=!draw
  if(draw&&performance.now()-lastSpectrum>45){
   lastSpectrum=performance.now()
   if(!bars.childElementCount)for(let i=0;i<42;i++)bars.append(document.createElement('i'))
   for(let i=0;i<42;i++)bars.children[i].style.transform='scaleY('+(.05+p.intensity*a.fft[Math.floor(2**(1+i*.19)*a.fft.length/1024)]/255)+')'
  }
  stage.dataset.beat=live?'audio':'ambient'
  stage.classList.toggle('accentBeat',p.flash&&!calm&&!Studio.config.noFlash)
 }
 function bind(){
  for(const [key,name] of Object.entries(effectNames())){
   const label=document.createElement('label'),box=document.createElement('input')
   box.type='checkbox';box.dataset.look=key
   label.append(box,name)
   $('looks').append(label)
  }
  addSizeControl($('quickSize'))
  labels()
  for(const face of Object.keys(Design.typefaces))$('faceList').add(new Option(face,face))
  $('sceneList').onclick=()=>{
   show('backgrounds')
   $('options').showModal()
   $('options').addEventListener('close',()=>{
    if(!document.querySelector('dialog[open],:popover-open')){
     $('lookBox').showPopover()
     $('sceneList').focus({preventScroll:true})
    }
   },{once:true})
  }
  $('faceList').onchange=e=>setFont({face:e.target.value})
  for(const k of ['pure','vocal'])$(k).onchange=e=>{p[k]=e.target.checked;refresh()}
  $('volume').oninput=e=>{audioEl.volume=+e.target.value}
  for(const [id,k] of [['styleSettings','general'],['preferences','general'],['displays','screens'],['about','about']])$(id).onclick=()=>{show(k);$('options').showModal()}
  $('quickVisual').onclick=()=>{show('fx');$('options').showModal()}
  $('closeOptions').onclick=()=>$('options').close()
  if(out){body.classList.add('output');return}
  ready()
 }
 const item=(parent,tag,text,cls='')=>{const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el}
 function show(page){
  if(tab!==page)$('prefBody').scrollTop=0
  tab=page
  const panel=$('prefBody')
  let root=panel
  root.replaceChildren()
  Preferences.nav(tab,show,t,item)
  const hint=text=>item(root,'p',text)
  function heading(label,open=false){
   const group=item(panel,'details','')
   group.open=open
   item(group,'summary',label)
   root=item(group,'div','','prefGroup')
  }
  function field(label,kind,value,fn,choices){
   const wrap=item(root,'label',label)
   const control=item(wrap,kind==='select'?'select':'input','')
   if(kind==='select')for(const [key,title] of Object.entries(choices))control.add(new Option(title,key))
   else control.type=Array.isArray(kind)?'range':kind
   if(Array.isArray(kind))[control.min,control.max,control.step]=kind
   if(kind==='checkbox')control.checked=value
   else control.value=value
   if(kind==='text')control.maxLength=150
   const result=Array.isArray(kind)?item(wrap,'output',value):null
   control.oninput=()=>{
    const v=kind==='checkbox'?control.checked:result?+control.value:control.value
    if(result)result.textContent=v
    fn(v)
   }
   return control
  }
  const option=(label,k,spec='checkbox')=>field(label,spec,p[k],v=>{p[k]=v;refresh()})
  if(window.MixUI?.show(tab,panel))return
  if(tab==='general'){
   field(t('Language','Bahasa'),'select',p.lang,v=>{p.lang=v;refresh();show(tab)},{en:'English',id:'Indonesia'})
   heading(t('Welcome & display','Sambutan dan tampilan'),true)
   option(t('Opening animation','Animasi pembuka'),'welcome')
   field(t('Startup window mode','Mode jendela saat dibuka'),'select',p.startup,v=>{p.startup=v;save()},{
    remember:t('Remember last window state','Ingat kondisi terakhir'),windowed:t('Windowed','Jendela'),
    maximized:t('Maximized','Maksimal'),fullscreen:t('Fullscreen','Layar penuh')
   }).id='startupMode'
   option(t('Animate the logo','Animasi logo'),'living')
   option('Pure Immersive · F11','pure')
   hint(t('Pure hides controls after 2 seconds. Move the mouse to show them. Q opens Quick Settings.','Pure menyembunyikan kontrol setelah 2 detik. Gerakkan mouse untuk menampilkannya. Q membuka pengaturan cepat.'))
   heading(t('Ad breaks','Jeda iklan'))
   option(t('Show Pulse during known breaks','Tampilkan Pulse saat jeda dikenali'),'pulse')
   field(t('Animation','Animasi'),'select',p.breakStyle,v=>{p.breakStyle=v;refresh()},{pulse:'Pulse',wave:'Wave',orbit:'Orbit',ambient:'Ambient',minimal:'Minimal'})
   option(t('Custom message','Pesan khusus'),'adText','text')
   hint(t('Ambiguous media stays neutral. No playback changes.','Metadata yang meragukan memakai tampilan netral. Pemutaran tetap berjalan.'))
   heading(t('Keyboard','Pintasan'))
   hint('F11 · Immersive   /   Esc · '+t('Exit','Keluar')+'   /   S · '+t('Style','Tema')+'   /   M · Mode   /   R · Mix   /   Space · Play')
  }else if(tab==='backgrounds'){
   backgroundPanel(root)
  }else if(tab==='type'){
   const f=fontOptions(activeTheme)
   heading(sceneName(activeTheme),true)
   field('Font','select',f.face,v=>setFont({face:v}),Object.fromEntries(Object.keys(Design.typefaces).map(v=>[v,v])))
   addSizeControl(item(root,'div','','sizeRow'))
   hint(t('Saved per background. Long lines shrink to fit. Select the percentage to reset. System fonts depend on your PC.','Tersimpan per latar. Baris panjang mengecil agar muat. Tekan persentase untuk mengatur ulang. Font sistem mengikuti PC.'))
   for(const [key,label,range] of [
    ['weight',t('Weight · 0 = auto','Tebal · 0 = auto'),[0,900,100]],
    ['space',t('Letter spacing','Spasi huruf'),[-.04,.16,.01]],['word',t('Word spacing','Spasi kata'),[0,.6,.02]],
    ['height',t('Line height','Tinggi baris'),[1,1.8,.02]],['outline','Outline',[0,3,.2]],['shadow',t('Shadow','Bayangan'),[0,30,1]]
   ]){
    if(key==='space')heading(t('Spacing & details','Spasi dan detail'))
    field(label,range,f[key],v=>setFont({[key]:v}))
   }
   field(t('Alignment','Perataan'),'select',f.align,v=>setFont({align:v}),{left:t('Left','Kiri'),center:t('Center','Tengah'),right:t('Right','Kanan')})
   item(panel,'button',t('Reset type','Atur ulang huruf')).onclick=()=>{delete p.fonts[activeTheme];refresh();show(tab)}
  }else if(tab==='fx'){
   heading(t('Motion','Gerakan'),true)
   field(t('Reduce motion','Kurangi gerak'),'checkbox',$('lessMotion').checked,v=>{
    $('lessMotion').checked=v
    $('lessMotion').dispatchEvent(new Event('change'))
   })
   option(t('Intensity','Intensitas'),'intensity',[0,1,.05]);option(t('Speed','Kecepatan'),'speed',[.5,2,.05])
   heading('Vocal Echo')
   option('Vocal Echo','vocal')
   option(t('Opacity','Opasitas'),'echoAlpha',[.05,.55,.01]);option('Blur','echoBlur',[0,8,.5])
   option(t('Size','Ukuran'),'echoSize',[.4,1.3,.05]);option(t('Spacing','Jarak'),'echoGap',[.9,1.4,.05])
   option(t('Movement','Gerak'),'echoMotion')
   field(t('Color','Warna'),'color',p.echoColor||'#ffb4df',v=>{p.echoColor=v;refresh()})
   item(root,'button',t('Use theme color','Ikuti warna tema')).onclick=()=>{p.echoColor='';refresh()}
   item(panel,'button','Smart Mix').onclick=()=>show('mix')
   heading('Brat')
   hint(t('Choose Paper, Mono or Stack separately in Lyric Effects.','Pilih Paper, Mono atau Stack secara terpisah di Efek lirik.'))
   option('Blur','bratBlur',[0,3,.1])
   heading('DJ & Rave')
   option(t('Audio spectrum','Spektrum audio'),'spectrum')
   item(root,'button',t('Visualizer Templates','Template Visualizer')).onclick=()=>window.Templates.open()
   option('Bass','bass',[0,2,.05]);option(t('Beat sensitivity','Sensitivitas beat'),'sensitivity',[0,2,.05])
   option(t('Soft beat accent · respects Studio safety','Aksen beat lembut · mengikuti mode aman Studio'),'flash')
  }else if(tab==='screens'){
   window.Displays?.panel(root)
  }else if(tab==='updates'){
   heading(t('Software updates','Pembaruan aplikasi'),true)
   hint('SELA Lyrics · 0.5.3 Beta 1')
   field(t('Release channel','Kanal rilis'),'select',p.channel,v=>{p.channel=v;save()},{beta:'Beta',stable:'Stable'})
   option(t('Check GitHub at startup','Periksa GitHub saat dibuka'),'autoUpdate')
   const check=item(root,'button',t('Check for updates','Periksa pembaruan'))
   const status=item(root,'div','','updateNotice')
   check.onclick=async()=>{
    check.disabled=true
    status.textContent=t('Checking GitHub…','Memeriksa GitHub…')
    await updates(status);check.disabled=false
   }
  }else if(tab==='about'){
   Preferences.about(panel,t,item)
   heading(t('Privacy & credits','Privasi dan kredit'))
   hint(t('Windows supplies media information. SELA automatically sends the title, artist, and available album and duration to LRCLIB when no matching local lyrics are loaded. Local analysis stays on this device.','Windows menyediakan informasi media. Tanpa lirik lokal yang cocok, SELA otomatis mengirim judul, artis, serta album dan durasi yang tersedia ke LRCLIB. Analisis lokal tetap di perangkat.'))
   hint('Tauri · WebView2 · Space Grotesk · DM Sans · LRCLIB · Wikimedia Commons')
  }
  panel.scrollTop=0
 }
 async function updates(status){
  try{
   const response=await fetch('https://api.github.com/repos/YTRafli457/SELA-Lyrics/releases?per_page=25',{signal:AbortSignal.timeout(9000)})
   if(!response.ok)throw Error()
   const candidates=(await response.json()).filter(x=>!x.draft&&(p.channel==='beta'||!x.prerelease&&!x.tag_name.includes('-'))&&/^v?\d+\.\d+\.\d+(-[\w.-]+)?$/.test(x.tag_name)&&x.assets?.some(a=>a.state==='uploaded'&&a.name.endsWith('.exe')))
   const version=x=>x.replace(/^v/,'').split('-')[0].split('.').map(Number)
   const compare=(a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]
   const latest=candidates.sort((a,b)=>compare(version(b.tag_name),version(a.tag_name)))[0]
   if(!latest){if(status)status.textContent=t('No published installer on this channel.','Belum ada installer di kanal ini.');return}
   const tag=latest.tag_name
   const newer=compare(version(tag),[0,5,3])>0||compare(version(tag),[0,5,3])===0&&!tag.includes('-')&&!latest.prerelease
   if(status){
    status.replaceChildren()
    const info=item(status,'span',t('Latest public release','Rilis publik terbaru')+' · '+tag)
    if(newer){
     item(status,'p',(latest.body||'').slice(0,400))
     const a=item(status,'a','GitHub Releases ↗')
     a.href='https://github.com/YTRafli457/SELA-Lyrics/releases/tag/'+tag;a.target='_blank';a.rel='noreferrer'
     window.SelaUpdates?.offer(status,latest,item)
     item(status,'button',t('Remind tomorrow','Ingatkan besok')).onclick=()=>{p.remind=Date.now()+864e5;save();status.textContent=t('Reminder set.','Pengingat tersimpan.')}
     item(status,'button',t('Skip this release','Lewati versi ini')).onclick=()=>{p.skip=tag;save();status.textContent=t('Skipped','Dilewati')+' · '+tag}
    }
   }else if(newer&&Date.now()>p.remind&&p.skip!==tag&&!body.classList.contains('zen')&&!body.classList.contains('inShow')){
    $('moreMenu').classList.add('available')
    notice(t('Update available in About SELA','Pembaruan tersedia di Tentang SELA')+' · '+tag)
   }
  }catch{if(status)status.textContent=t('GitHub could not be reached.','GitHub tidak dapat dijangkau.')}
 }
 bind()
 if(!out&&p.autoUpdate)updates()
 return {get prefs(){return p},get scene(){return lastScene},get out(){return out},get pure(){return p.pure},get tab(){return tab},t,ready,labels,save,refresh,notice,fillScenes,describeBackgrounds,sceneName,effectNames,selectionLabels,appearance,rowFor,motion,show}
})()
