// The actual mean of the displayed artwork, independent of the poster's dominant swatches.
const FocusPalette=(()=>{
 const average=bytes=>{
  const rgb=[0,0,0];let mass=0
  for(let i=0;i<bytes.length;i+=4){
   let a=bytes[i+3];mass+=a
   for(let j=0;j<3;j++)rgb[j]+=bytes[i+j]*a
  }
  return mass?rgb.map(x=>Math.round(x/mass)):null
 }
 const mix=(c,v,n)=>c.map(x=>Math.round(x*(1-n)+n*v))
 const hex=c=>'#'+c.map(x=>x.toString(16).padStart(2,'0')).join('')
 const lum=c=>c.reduce((s,x,i)=>s+[.2126,.7152,.0722][i]*(x<=10?x/3294.6:((x/255+.055)/1.055)**2.4),0)
 const ref=[
  ['#2015cb','#efff16','#f8f7ed','#100e1b'],
  ['#101014','#ff4e90','#ff377e','#0b0911'],
  ['#faf8ef','#121215','#e3ff09','#101012'],
  ['#eaff05','#2016c3','#2016c3','#ffffff'],
  ['#16141b','#fffbed','#ff4e91','#15131c'],
  ['#faf8ef','#141417','#e3ff09','#101012'],
  ['#ff317a','#150e19','#19121a','#ffffff'],
  ['#1e15c9','#f4ff1c','#fff9ed','#1d15ad']]
 function palette(theme,mean,index){
  const c=mean||[132,111,240]
  if(theme==='aura')return ['#111025','#fcfaff','#d1bcff','#180e30']
  if(theme==='ref')return ref[[0,2,3,1,5,6,7,4][Math.floor(Math.max(0,index)/2)%ref.length]]
  const light=theme==='light'||theme==='album'&&lum(c)>.38
  if(light)return [hex(mix(c,255,theme==='album'?.73:.94)),hex(mix(c,0,.89)),hex(mix(c,0,.62)),'#ffffff']
  const bg=theme==='dark'?'#0a0b0c':theme==='rain'?hex(c.map((x,i)=>Math.round(.08*x+[4,10,23][i]))):hex(mix(c,0,.77))
  return [bg,hex(mix(c,255,.93)),hex(mix(c,255,.49)),'#0c0d10']
 }
 return {palette,average,lum}
})()
if(typeof module!=='undefined')module.exports=FocusPalette
if(typeof window!=='undefined'){
window.FocusPalette=FocusPalette
window.FocusView=(()=>{
 const {locate,words,rand}=SelaTiming,body=document.body,stage=$('focusStage'),phrase=$('phrase'),copies=$('copies')
 const main=document.querySelector('main'),rain=$('rain'),pen=rain.getContext('2d')
 const settings={theme:'aura',backgrounds:[],effects:[],reduce:false}
 const boxes=Array.from($('looks').querySelectorAll('input[data-look]'))
 try{
  const prefs=JSON.parse(localStorage.getItem('sela.focus.1')||'{}')
  settings.backgrounds=('backgrounds'in prefs||prefs.theme)?Design.selectionOfBackgrounds(prefs):['aura']
  settings.theme=Design.backgroundFor(settings.backgrounds,0)
  settings.effects=('effects'in prefs||prefs.look)?Design.selection(prefs):['marker']
  settings.reduce=prefs.reduce===true
 }catch{}
 let trackShift=0,enabled=false,zen=false,timer,stamp='',track,cache,seq=[],active=-1,which='',lastTS=-1,rainT=-1,themeKey='',rainDirty=true,calm=false,hot=null
 let entrance
 function newTheme(i){
  const mix=window.Director?.picks
  const theme=mix?(mix.backgrounds||'neutral'):Design.backgroundFor(settings.backgrounds,i)
  const id=theme+':'+mix?.themes+':'+mix?.fonts+':'+meanCover+':'+generation+':'+i
  if(id===themeKey)return
  themeKey=id;stage.dataset.theme=theme
  const root=document.documentElement.style
  const scene=Experience.appearance(theme,i,$('song').textContent,settings.theme)
  if(theme==='bratMono'&&!settings.reduce&&!reduced.matches&&!Studio.config.safe&&!Studio.config.reduce){
   const period=Studio.config.noFlash?12:6
   if(Math.floor((rows[i]?.[0]||0)/period)%2)scene.tone='monoDark'
  }
  const tone=mix?.themes||scene.tone
  let colors=tone==='neutral'?['#14131b','#fff','#dccaff','#171424']:Design.colors[tone]||FocusPalette.palette(tone,meanCover,i)
  ;['--paper','--ink','--mark','--on-mark'].forEach((v,j)=>root.setProperty(v,colors[j]))
  root.setProperty('--average',meanCover?'rgb('+meanCover.join(',')+')':'#a28dff')
  rain.hidden=theme!=='rain'
  rainDirty=true
 }
 const drops=Array.from({length:240},(_,i)=>[rand('x'+i),rand('y'+i),rand('z'+i)])
 function weather(t){
  if(rain.hidden||!rainDirty&&(calm||Math.abs(t-rainT)<.032))return
  rainDirty=false;rainT=t
  let w=innerWidth,h=innerHeight
  if(rain.width!==w||rain.height!==h){rain.width=w;rain.height=h}
  pen.clearRect(0,0,w,h)
  const glow=pen.createRadialGradient(w*.7,h*1.07,0,w*.7,h*1.07,w*.76)
  glow.addColorStop(0,'#89c3ee32');glow.addColorStop(1,'#7393b800')
  pen.fillStyle=glow;pen.fillRect(0,0,w,h)
  pen.strokeStyle='#c0dcf4';pen.lineCap='round'
  for(const [a,b,z] of drops.slice(0,Math.min(240,Math.ceil(w*h/5800)))){
   const dist=h+90,s=calm?0:t*(.22+.71*z),y=((b+s)%1+1)%1*dist-45
   const x=a*(w+dist*.15)-y*.15,len=8+z*z*32
   pen.lineWidth=.5+z;pen.globalAlpha=.06+.19*z
   pen.beginPath();pen.moveTo(x,y);pen.lineTo(x-len*.15,y+len);pen.stroke()
  }
  pen.globalAlpha=1
 }
 function fit(){
  // Measure the entire phrase, including unrevealed words, so lines never reflow on a new syllable.
  const mode=stage.dataset.effect
  const w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight
  const room=zen?.79:h<490?.45:w<=810?.46:.61
  let size=Math.min(h*(mode==='solo'?.37:mode==='echo'?.135:.159),w*(mode==='solo'?.23:mode==='paper'?.064:mode==='echo'?.119:.087))
  if(mode==='bratPaper')size=Math.min(w*.132,h*.145)
  if(mode==='bratMono')size=Math.min(w*.06,h*.072)
  if(mode==='bratStack')size=Math.min(w*.119,h*.127)
  const box=$('verse')
  size*=Experience.scene?.size||1
  for(let n=0;n<40;n++){
   box.style.fontSize=size+'px'
   if(phrase.scrollWidth<=box.clientWidth+1&&phrase.offsetHeight<=h*room)break
   size*=.91
  }
 }
 function repeatText(text,n){
  copies.replaceChildren()
  for(let j=0;j<n;j++){
   let d=document.createElement('div')
   d.textContent=(text.slice(0,220)+'　').repeat(Math.min(36,1+Math.ceil(86/Math.max(1,text.length))))
   copies.append(d)
  }
 }
 function renderRow(row,i,until){
  row=Experience.rowFor(row,i)
  seq=row?words(row,until):[]
  const selected=window.Director?.picks.effects
  const style=Design.effectFor(selected?[selected]:[],i,calm)
  which=style.mode
  stage.dataset.look=style.name
  stage.dataset.typeMotion=style.motion
  entrance?.cancel()
  stage.dataset.effect=which
  phrase.style.removeProperty('transform');phrase.style.removeProperty('opacity')
  if(!calm&&row){
   const styles={electric:['translateY(15%) scale(1.17) skew(-6deg)','none'],editorial:['translateX(-5%)','none'],cinema:['scale(1.07)','none'],acid:['skew(-12deg) scale(.92)','none'],aurora:['translateY(10%)','none'],brutal:['translateX(6%)','none'],dreamy:['translateY(12%) scale(.95)','none'],brat:['scale(1.045)','none']}
   const m=style.motion
   if(styles[m]&&Experience.prefs.intensity>0)entrance=$('verse').animate({transform:styles[m],opacity:[.45,1],filter:['blur('+(m==='cinema'?12:3)*Experience.prefs.intensity+'px)','blur(0px)']},{duration:Math.min(Math.max(80,(until-row[0])*470),({cinema:950,electric:180,brutal:140,acid:230}[m]||530)/Experience.prefs.speed),easing:'cubic-bezier(.2,.75,.2,1)'})
  }
  active=-2;hot=null;copies.replaceChildren();phrase.replaceChildren()
  const status=lyricKind!=='lyrics'
  $('notice').textContent=status?(rows[0]?.[1]||''):''
  if(!row){
   if(!status&&rows.length&&i<0)$('notice').textContent='···'
   if(zen&&!$('notice').textContent)$('notice').textContent=$('song').textContent
   return
  }
  if(which.startsWith('brat')){
   if(calm)phrase.textContent=row[1]
   fit();return
  }
  if(which==='still')phrase.textContent=row[1]
  if(which==='solo'||which==='echo')return
  if(which==='paper'){
   let text=rows.slice(Math.max(0,i-2),i+3).map(x=>x[1]).join('  ')
   repeatText(text,9)
  }
  if(which==='marker'||which==='paper'){
   seq.forEach(([,chunk],k)=>{
    let s=document.createElement('span')
    s.textContent=chunk.trim()
    if(which==='marker')s.className='future'
    phrase.append(s)
    if(/\s$/u.test(chunk)||/^\s/u.test(seq[k+1]?.[1]||''))phrase.append(' ')
   })
  }
  fit()
 }
 function lightWord(k){
  if(hot)hot.removeAttribute('style')
  active=k
  if(which==='still'||!seq.length)return
  if(which.startsWith('brat')){
   if(!calm){
    const text=seq.slice(0,k+1).map(pair=>pair[1]).join('').trim()
    phrase.textContent=text
    fit()
    if(which==='bratStack'&&Experience.prefs.intensity&&!Studio.config.noCamera){
     entrance?.cancel()
     entrance=phrase.animate({transform:['translateY(.035em)','none']},{duration:130/Experience.prefs.speed})
    }
   }
   return
  }
  if(which==='marker'||which==='paper'){
   Array.from(phrase.children).forEach((s,j)=>s.className=j===k?'hot':which==='marker'&&!calm&&j>k?'future':'')
   hot=phrase.children[k]
  }else{
   let text=seq[k]?.[1].trim()||''
   phrase.textContent=text
   if(which==='echo')repeatText(text,5)
   fit();hot=phrase
  }
 }
 function tick(ts){
  if(!enabled)return
  Experience.ready()
  const o=Studio.config,t=lyricTime()
  const safe=settings.reduce||reduced.matches||o.safe||o.reduce||['background','static'].includes(window.Director?.opt.motion)
  const paused=lastTS===t&&stamp&&cache===rows&&track===generation&&safe===calm&&o.wordShift===trackShift
  const index=locate(rows,t)
  const i=window.Displays?.line(index)??index
  const row=window.Displays?.transform(rows[i],i)??rows[i],until=rows[i+1]?.[0]??(duration||t+5)
  const activeMix=window.Director?.update(ts,i,row,until,t)
  newTheme(i)
  weather(['lyrics','static'].includes(window.Director?.opt.motion)?0:t)
  const progress=(duration?Math.min(100,Math.max(0,time/duration*100)):0).toFixed(2)+'%'
  if($('seek').style.getPropertyValue('--progress')!==progress)$('seek').style.setProperty('--progress',progress)
  if(paused&&stage.dataset.look===(activeMix?.effects||"none")){if(!running&&stage.dataset.beat==='audio')Experience.motion(t,calm);return}
  const demo=$('trackInfo').querySelector('.demoHint')
  if(mode==='demo'&&!demo){
   const tag=document.createElement('span');tag.className='demoHint';tag.textContent=Experience.t('Silent demo','Demo tanpa audio');$('artist').after(tag)
  }else if(mode!=='demo'&&demo)demo.remove()
  trackShift=o.wordShift
  if(safe!==calm){calm=safe;body.classList.toggle('calm',calm);rainDirty=true;stamp=''}
  const missing=!row||!row[1].trim()||lyricKind!=='lyrics'||/^(♪|♫|instrumental|\[instrumental\])$/i.test(row[1].trim())||(!row[2]?.length&&t-row[0]>Math.max(10,row[1].split(/\s+/).length*1.35))
  const signature=i+':'+missing+':'+activeMix?.effects
  if(stamp!==signature||track!==generation||rows!==cache){
   stamp=signature;track=generation;cache=rows
   renderRow(missing?null:row,i,until)
  }
  Experience.motion(t,calm)
  lastTS=t
  const k=locate(seq,t+o.wordShift)
  if(k!==active)lightWord(k)
  if(hot&&k>=0){
   const elapsed=t+o.wordShift-seq[k][0],span=Math.max(.04,(seq[k+1]?.[0]??until)-seq[k][0])
   const x=calm?1:Math.min(1,elapsed/Math.min(.22,span*.55))
   const tail=(1-x)**3
   const kick=stage.dataset.typeMotion==='electric'&&!calm&&!Studio.config.noCamera?Math.sin(elapsed*72)*tail*Experience.prefs.intensity*(window.Director?.opt.shake??1):0
   hot.style.transform=kick?'translate('+kick*.05+'em,'+kick*.11+'em) rotate('+kick*3+'deg) scale('+(1+.28*tail)+')':which==='solo'?'translateY('+tail*.13+'em) scale('+(1-.13*tail)+')':'translateY('+tail*.08+'em)'
   hot.style.opacity=1-.53*tail
   if(which==='marker')hot.style.setProperty('--wipe',1-.055*tail)
  }
 }
 function sync(){
  window.Director?.sync()
  Experience.describeBackgrounds(settings.backgrounds)
  for(const box of boxes)box.checked=settings.effects.includes(box.dataset.look)
  Experience.selectionLabels(settings.effects.length)
  $('lessMotion').checked=settings.reduce
  if(!Experience.out)try{localStorage.setItem('sela.focus.1',JSON.stringify(settings))}catch{}
  stamp='';themeKey=''
 }
 function enable(flag){
  enabled=flag;body.classList.toggle('focus',flag)
  main.hidden=flag
  ;(flag?$('dock'):$('mediaHolder')).append($('trackInfo'))
  if(flag){
   switchView(false)
   $('classic').setAttribute('aria-pressed','false')
   $('kinetic').setAttribute('aria-pressed','false')
  }else{
   body.classList.remove('calm')
   if(zen)fullscreen(false)
  }
  sync()
  Experience.ready()
 }
 function peek(show=true){
  clearTimeout(timer)
  body.classList.toggle('peek',show&&zen)
  if(show&&zen)timer=setTimeout(()=>{
   const busy=document.querySelector(':popover-open,dialog[open],header:hover,footer:hover,header :focus-visible,footer :focus-visible')
   peek(!!busy)
  },Experience.pure?2000:3500)
 }
 const native=!!(invoke&&window.__TAURI__?.window&&!Experience.out)
 let switching=false,resizeTimer,started=false
 const remember=state=>{if(native)try{localStorage.setItem('sela.window.v1',state)}catch{}}
 async function recordState(){
  if(!native||!started||switching||Immersive.active||document.hidden||document.querySelector('dialog[open]'))return
  try{
   const state=await invoke('window_state',{maximize:false})
   if(!switching&&!zen&&['windowed','maximized'].includes(state))remember(state)
  }catch{}
 }
 async function fullscreen(flag,start=false){
  if(switching||flag===zen)return
  switching=true
  try{
   if(invoke)await invoke('immersive',{enabled:flag})
   else if(flag&&!document.fullscreenElement)await document.documentElement.requestFullscreen()
   else if(!flag&&document.fullscreenElement)await document.exitFullscreen()
  }catch{Experience.notice(Experience.t('Fullscreen unavailable','Layar penuh tidak tersedia'));return}
  finally{switching=false}
  zen=flag;body.classList.toggle('zen',flag);peek(start);stamp=''
  if(flag)remember('fullscreen')
  else{remember('windowed');recordState()}
  $('big').title=flag?'Keluar (Esc)':'Lirik layar penuh (F11)'
  $('big').setAttribute('aria-label',$('big').title)
 }
 $('big').onclick=()=>enabled?fullscreen(!zen):$('showNow').click()
 function choose(effects){
  settings.effects=window.Director?.available("effects",effects)||effects
  if(!enabled)enable(true);else sync()
 }
 for(const box of boxes)box.onchange=()=>{
  const key=box.dataset.look
  choose(box.checked?[...settings.effects,key]:settings.effects.filter(v=>v!==key))
 }
 $('allEffects').onclick=()=>choose(settings.effects.length===(window.Director?.available('effects',Design.looks).length??Design.looks.length)?[]:[...Design.looks])
 $('autoEffects').onclick=()=>choose([])
 $('lessMotion').onchange=e=>{settings.reduce=e.target.checked;sync()}
 for(const id of ['musicBox','moreBox','lookBox']){
  const sheet=$(id)
  sheet.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||b.hasAttribute('data-keep'))return
   if(sheet.matches(':popover-open'))sheet.hidePopover()
   if(['classic','kinetic'].includes(b.id))enable(false)
   if(zen&&['showNow','tune','mini','full'].includes(b.id)){
    e.stopPropagation();fullscreen(false).then(()=>b.click())
   }
  },true)
  sheet.addEventListener('beforetoggle',e=>{if(e.newState==='open')$('moreInfo').textContent=$('badge').textContent})
 }
 for(const type of ['pointermove','pointerdown','focusin','mousemove','pointerenter','wheel'])document.addEventListener(type,()=>{if(zen)peek()})
 // Refit without reselecting effects or restarting the current lyric.
 new ResizeObserver(()=>{if(enabled&&phrase.childNodes.length)fit()}).observe(stage)
 document.addEventListener('fullscreenchange',()=>{if(!invoke&&zen&&!document.fullscreenElement)fullscreen(false)})
 document.fonts.ready.then(()=>{stamp='';idx=-2})
 window.addEventListener('focus',()=>{if(zen)peek()})
 window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(recordState,240);stamp='';rainDirty=true})
 window.addEventListener('keydown',e=>{
  if(Experience.out||Immersive.active)return
  if(!enabled)return
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return
  if(document.querySelector(':popover-open')){
   e.stopImmediatePropagation()
   return
  }
  const k=e.key.toLowerCase()
  if(k==='f11'||zen&&k==='escape'){e.preventDefault();e.stopImmediatePropagation();fullscreen(!zen);return}
  if(e.target.matches('input,textarea,select')&&e.target.id!=='seek')return
  if(k==='q'||k==='s'){
   e.preventDefault();e.stopImmediatePropagation();$('lookBox').showPopover();peek()
   $('styleSettings').focus({preventScroll:true});return
  }
  if(k==='tab'&&zen)peek()
  if(k==='m'||k==='r'){
   window.Director?.next()
  }
  else if(k===' '&&(zen||!e.target.matches('button'))){e.preventDefault();$('play').click()}
 },true)
 enable(true)
 if(native)window.addEventListener('load',()=>requestAnimationFrame(async()=>{
  let startup=Experience.prefs.startup
  if(startup==='remember'){
   try{startup=localStorage.getItem('sela.window.v1')||'windowed'}catch{startup='windowed'}
  }
  if(!zen&&!Immersive.active&&!switching){
   if(startup==='fullscreen')await fullscreen(true,true)
   else if(startup==='maximized')try{await invoke('window_state',{maximize:true});remember('maximized')}catch{remember('windowed')}
   else remember('windowed')
  }
  started=true
 }),{once:true})
 return {wake:()=>{if(zen)peek()},show:()=>enable(true),tick,refresh:sync,resizeLyrics:fit,get settings(){return settings},selectBackgrounds(values){
  settings.backgrounds=Design.selectionOfBackgrounds({backgrounds:window.Director?.available("backgrounds",values)||values})
  settings.theme=Design.backgroundFor(settings.backgrounds,0)
  if(!enabled)enable(true);else sync()
 },get enabled(){return enabled},get zen(){return zen},exit:()=>fullscreen(false)}
})()
}
