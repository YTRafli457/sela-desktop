const Immersive=(()=>{
 const {pose,backgrounds,layouts,clamp,transitions}=SelaFX
 const {locate,words,letters,pick,rand}=SelaTiming
 const scene=$('immersive'),panel=$('visualPanel'),canvas=$('motionCanvas'),g=canvas.getContext('2d'),bg=$('backdrop'),b=bg.getContext('2d')
 let open=false,full=false,raf=0,stamp=-1,previous=null,line=-1,plan,layout,lastKey='',revision=-1,lastColor='',colorTime=0,beats=0,lastBeat=0,uiTimer,trackID=-1,history={},prior=-1,serial=0,token='',lastMetrics=0
 const noise=document.createElement('canvas');noise.width=noise.height=120
 const ng=noise.getContext('2d')
 for(let i=0;i<2600;i++){ng.fillStyle=i%2?'black':'white';ng.fillRect(Math.random()*120,Math.random()*120,1,1)}
 let viewW=1,viewH=1,sections=[]
 const style=()=>Studio.config
 document.fonts.load('700 56px "Space Grotesk"').then(()=>{if(open)resize()})
 document.fonts.load('700 56px "DM Sans"').then(()=>{if(open)resize()})
 function resize(){
  viewW=Math.max(1,$('studioStage').clientWidth);viewH=Math.max(1,$('studioStage').clientHeight)
  const d={Low:.75,Balanced:1,High:1.4,Ultra:2,Auto:1.25}[style().quality]
  const scale=Math.min(d,devicePixelRatio,Math.sqrt(8300000/(viewW*viewH)))
  for(const c of [canvas,bg]){c.width=Math.round(viewW*scale);c.height=Math.round(viewH*scale);c.getContext('2d').setTransform(scale,0,0,scale,0,0)}
  lastKey='';lastColor='';prior=-1
 }
 function select(o,tag,values,seed,weight){
  let h=history[tag]||[],v=pick(values,tag+seed,h,weight)
  history[tag]=[...h.slice(-1),v];return v
 }
 function makePlan(o,seed,energy){
  let fx=o.mixer,bg=backgrounds.indexOf(o.bg),lay=o.layout,exit=['Fade','Slide','Pull','Blur','Lift'].indexOf(o.exit)
  if(o.random){
   fx=[]
   for(let k=0;k<2;k++){
    let pool=o.allowed.filter(n=>o.weights[n]!==0&&!fx.includes(n)&&(!fx.length||[0,14,16,18,26,30,31,39].includes(n)))
    if(pool.length)fx.push(select(o,'fx'+k,pool,seed,o.weights))
   }
   bg=o.backs.length?select(o,'bg',o.backs,seed):-1
   if(o.outs.length)exit=select(o,'out',o.outs,seed)
   lay=select(o,'layout',layouts,seed)
  }else if(o.visual==='Adaptive')fx=(energy>.52?[21,14,8,18]:[26,0,16]).filter(n=>o.allowed.includes(n)&&o.weights[n]!==0)
  if(o.safe||o.reduce||reduced.matches){fx=[];exit=0;lay='Horizontal'}
  if(o.quality==='Low'||!o.heavy)fx=fx.filter(n=>![15,16,31,32,33,42,48].includes(n))
  if(o.noCamera)fx=fx.filter(n=>n!==11)
  return {fx,bg,lay,exit}
 }
 function position(row,until,o,plan,bpm){
  const list=words(row,until,bpm),w=viewW*o.width,h=viewH*(panel.hidden?.72:.60)
  const units=[],lineHeight=o.height
  let size=Math.min(o.size,viewH*.23),x=0,y=0,lines=[]
  let casing=s=>o.casing==='UPPER'?s.toUpperCase():o.casing==='lower'?s.toLowerCase():s
  const glyph=plan.fx.some(f=>[20,25,43,48].includes(f))||o.unit==='Letter'
  const groups=list.map(([at,raw],j)=>{
   const text=casing(raw.trim()),scale=plan.lay==='Oversized'&&j===list.length-1?1.42:plan.lay==='Mixed'?.76+rand(j)*.5:1
   g.font=o.weight+' '+size*scale+'px '+o.face;g.letterSpacing=o.spacing+'px'
   let parts=(glyph||g.measureText(text).width>w)?letters(text):[text]
   return {at,scale,parts,gap:/\s$/u.test(raw)?o.gap:0}
  })
  for(let j=0;j<groups.length;j++){
   const {at,scale,parts,gap}=groups[j],step=((list[j+1]?.[0]??until)-at)*.74/parts.length
   g.font=o.weight+' '+size*scale+'px '+o.face;g.letterSpacing=o.spacing+'px'
   const widths=parts.map(t=>g.measureText(t).width)
   if(x&&(x+widths.reduce((a,b)=>a+b,0)>w||plan.lay==='Stack')){x=0;y++}
   parts.forEach((txt,k)=>{
    if(x+widths[k]>w&&x){x=0;y++}
    let start=at+(glyph?k*step:0)
    if(o.unit==='Line'||o.visual==='Pure Lyrics'||o.visual==='Karaoke')start=row[0]
    else if(o.unit==='Group')start=list[j-j%3][0]
    if(plan.fx.includes(44)||plan.fx.includes(21))start=at
    units.push({txt,j,x:x+widths[k]/2,y,width:widths[k],start,scale})
    x+=widths[k];lines[y]=x
   });x+=size*gap
  }
  const height=(y+1)*lineHeight*size
  const factor=Math.min(1,h/height,w/Math.max(1,...lines))
  for(const unit of units){
   const align=plan.lay==='Dynamic'?['left','right','center'][unit.y%3]:o.align
   let dx=(w-lines[unit.y])*(align==='left'?0:align==='right'?1:.5)
   if(plan.lay==='Alternating')dx=unit.y%2?w-lines[unit.y]:0
   unit.x=(unit.x+dx-w/2)*factor
   unit.y=(unit.y-y/2)*size*lineHeight*factor
  }
  return {list,units,size:size*factor,height:height*factor}
 }
 function scenery(o,t,seq,a,blank,dt){
  const W=viewW,H=viewH,low=o.quality==='Low'||!o.heavy,safe=o.safe||o.reduce||reduced.matches
  let n=blank&&o.idle==='Black'?10:plan.bg
  if(blank&&o.idle==='Beat'&&a.active)n=2
  const palette=o.palette.split(',').map(x=>x.trim()).filter(x=>/^#[a-f\d]{6}$/i.test(x))
  const ix=n===1?seq:n===2&&a.active?beats:line
  let hue=(rand(o.seed+trackID)*360+ix*137.51)%360
  if(n===4&&!safe)hue=t*28*o.flow
  if(n===7&&a.active)hue=170+180*a.energy
  if(n===8)hue=149
  if(n===3)hue=360*rand(o.seed+ix)
  const m=o.noFlash||safe?Math.max(.45,o.minTransition):o.minTransition
  const alpha=lastColor===''||dt<0||dt>1?1:1-Math.exp(-dt*3/Math.max(m,o.transition))
  lastColor=String(ix)
  b.globalAlpha=alpha;b.fillStyle='#000';b.fillRect(0,0,W,H)
  if(n===10){b.globalAlpha=1;b.fillRect(0,0,W,H);return}
  const angle=o.direction*Math.PI/180+(safe?0:(n===5||n===4||o.random?Math.sin(t*.35*o.flow):0))
  const dx=Math.cos(angle)*W/2,dy=Math.sin(angle)*H/2
  let fill=b.createLinearGradient(W/2-dx,H/2-dy,W/2+dx,H/2+dy)
  let strength=(n===9?77:n===8?17:39)+((n===2||n===7)&&a.active&&!safe?a.pulse*10:0)
  let col=h=>'hsl('+h+' '+o.colorPower*100+'% '+strength+'%)'
  let stops=[col(hue),col(hue+55),col(hue+128)]
  if(n===14){
   const [base,c1,c2]=Studio.tone
   let phase=safe?0:t*.17*o.flow
   b.fillStyle=base;b.fillRect(0,0,W,H)
   function aura(x,y,r,col,intensity){
    const circle=b.createRadialGradient(W*x,H*y,0,W*x,H*y,Math.max(W,H)*r)
    circle.addColorStop(0,col+intensity);circle.addColorStop(.52,col+'42');circle.addColorStop(1,col+'00')
    b.fillStyle=circle;b.fillRect(0,0,W,H)
   }
   aura(.12+.16*Math.sin(phase),.02,.65,c1,'d9')
   aura(.78+.18*Math.cos(phase),1.06,.64,c2,'bd')
   aura(.06,1.14,.56,c1,'80')
  }
  if(n===6)stops=colors
  if(n===12&&palette.length)stops=[palette[ix%palette.length]||palette[0],palette[(ix+1)%palette.length]||palette[0]]
  if(n===11)stops=[o.shade,o.shade]
  if(n===3&&palette.length>1)stops=[palette[Math.abs(ix)%palette.length],palette[Math.abs(ix+1)%palette.length]]
  stops.forEach((c,i)=>fill.addColorStop(i/(stops.length-1),c))
  if(n!==14){b.fillStyle=fill;b.fillRect(0,0,W,H)}
  const pic=blank&&o.idle==='Artwork'?cover:n===13?Studio.pic:null
  if(pic){
   const pw=pic.videoWidth||pic.naturalWidth||pic.width,ph=pic.videoHeight||pic.naturalHeight||pic.height
   if(pw&&ph){let f=Math.max(W/pw,H/ph);b.drawImage(pic,(W-pw*f)/2,(H-ph*f)/2,pw*f,ph*f)}
  }
  b.globalAlpha=1
  bg.style.filter='brightness('+Math.min(o.brightness,o.highContrast?.45:1.5)+') saturate('+o.saturation+') contrast('+o.contrast+') blur('+(low?0:o.fog)+'px)'
  bg.style.opacity=o.opacity
  if(!low&&o.grain){g.globalAlpha=o.grain;g.fillStyle=g.createPattern(noise,'repeat');g.fillRect(0,0,W,H);g.globalAlpha=1}
  let shade=g.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.hypot(W,H)/2)
  shade.addColorStop(0,'rgba(0,0,0,'+(o.highContrast?.6:.15)+')');shade.addColorStop(1,'rgba(0,0,0,'+o.vignette+')');g.fillStyle=shade;g.fillRect(0,0,W,H)
  if(!blank)return
  if(['Wave','Spectrum'].includes(o.idle)&&a.active){
   g.strokeStyle=g.fillStyle=o.highlight;g.lineWidth=2;g.beginPath()
   for(let i=0;i<128;i++){
    const h=a.fft[Math.floor(i*3*a.fft.length/1024)]*H/510
    if(o.idle==='Wave')g.lineTo(W*i/127,H/2+a.wave[Math.floor(i*a.wave.length/128)]*H*.4)
    else g.fillRect(W*i/128,H/2-h/2,W/180,h)
   }
   g.stroke()
  }else if(o.idle==='Particles'){
   g.fillStyle='#ffffff77'
   for(let i=0;i<(low?20:80);i++){g.beginPath();g.arc(W*rand(i),H*((rand(i+4)+(safe?0:t*.025*o.flow))%1),1+i%3,0,7);g.fill()}
  }
 }
 function drawText(o,t,a,active,until){
  const {size,units,height}=layout,{fx,lay,exit}=plan
  let remaining=clamp((until-t)/Math.max(.001,o.overlap))
  const calm=o.safe||o.reduce||reduced.matches
  const strength=calm?0:Math.min(o.cap,o.amount*(a.active?.6+a.energy:1))
  const opt={...o,strength},pulse=a.active?a.pulse:0
  g.save()
  g.textBaseline='middle';g.textAlign='center'
  g.translate(viewW/2,clamp(viewH*o.vertical,height/2+12,viewH-height/2-12))
  if(lay==='Diagonal')g.rotate(-.08)
  if(fx.includes(11)&&!o.noCamera)g.translate(Math.sin(t*o.hz*6)*strength*o.amplitude,Math.cos(t*o.hz*5)*strength*o.amplitude)
  if(o.visual==='Karaoke'&&o.nearby){
   g.fillStyle='rgba(255,255,255,'+o.inactive+')';g.font='500 '+Math.min(30,viewH*.045)+'px system-ui'
   for(let d of [-1,1])if(rows[line+d])g.fillText(rows[line+d][1],0,d*(height/2+viewH*.07),viewW*.85)
  }
  if(!calm){
   if(exit===1)g.translate((remaining-1)*90,0)
   if(exit===2)g.scale(.85+.15*remaining,.85+.15*remaining)
   if(exit===4)g.translate(0,(remaining-1)*60)
  }
  const stamp=t+o.wordShift
  for(let [i,u] of units.entries()){
   const begin=Math.min(until-.05,u.start+o.delay+o.stagger*i)
   let p=clamp((stamp-begin)*o.speed/Math.max(.02,Math.min(o.span,(until-begin)*.7)))
   if(o.visual==='Karaoke'||calm&&stamp>=u.start)p=1
   if(p<=0)continue
   if(o.ease==='Out')p=1-(1-p)**3
   if(o.ease==='Spring')p=1-Math.cos(p*6.28)*(1-p)**3
   if(o.ease==='Smooth')p=p*p*(3-2*p)
   let v=pose(fx,p,i,t,opt,pulse,remaining)
   const hot=active===u.j&&o.accent
   g.save();g.translate(u.x+v.x,u.y+v.y);g.rotate(v.r*Math.PI/180)
   let scale=v.z*(hot&&!calm?1.045:1)
   g.transform(scale*v.w,0,v.skew,scale*v.h,0,0)
   g.globalAlpha=clamp(v.alpha*(calm?1:remaining)*(o.visual==='Karaoke'&&u.j>active?o.inactive:1))
   g.font=o.weight+' '+size*u.scale+'px '+o.face;g.letterSpacing=o.spacing+'px'
   const color=hot?o.highlight:o.highContrast?'#fff':o.ink
   const blur=v.blur+(exit===3&&!calm&&o.heavy?(1-remaining)*10:0)
   if(blur>.4&&units.length<65)g.filter='blur('+blur+'px)'
   if(v.clip<1){let w=u.width*size/Math.min(o.size,viewH*.23);g.beginPath();g.rect(-w/2,-size,w*v.clip,size*2);g.clip()}
   if(v.split){g.fillStyle='#ff397d';g.fillText(u.txt,-v.split,0);g.fillStyle='#2beaff';g.fillText(u.txt,v.split,0)}
   for(let j=v.trail;j>0;j--){g.fillStyle='#fff3';g.fillText(u.txt,-j*9,j*5)}
   if(fx.includes(42)&&p<1){g.fillStyle=color;for(let j=0;j<14;j++)g.fillRect((rand(j)*2-1)*size*(1-p),Math.sin(j)*size*(1-p),3,3)}
   g.shadowColor='#000';g.shadowBlur=o.shadow
   if(o.outline>0||o.highContrast){g.lineWidth=Math.max(o.outline,1.5);g.strokeStyle='#000b';g.strokeText(u.txt,0,0)}
   if(v.glow&&o.heavy){g.shadowBlur=v.glow;g.shadowColor=color}
   g.fillStyle=color
   if(o.gradient&&!hot&&!o.highContrast){let grad=g.createLinearGradient(0,-size/2,0,size/2);grad.addColorStop(0,o.ink);grad.addColorStop(1,o.highlight);g.fillStyle=grad}
   g.fillText(u.txt,0,0);g.restore()
  }
  g.restore()
 }
 function frame(now){
  if(!open)return
  raf=requestAnimationFrame(frame)
  const o=style()
  if(now-stamp<1000/Math.min(o.fps,o.quality==='Low'?24:o.quality==='Balanced'?40:60)-.6)return
  stamp=now
  let t=lyricTime()
  if(!panel.hidden){
   const seek=$('previewSeek')
   seek.disabled=$('seek').disabled;$('runPause').disabled=$('previewPlay').disabled=$('play').disabled
   seek.max=duration;seek.value=time
   $('previewNow').textContent=clock(time);$('previewEnd').textContent=clock(duration)
   $('previewPlay').textContent=running?'Ⅱ':'▶'
  }
  if(trackID!==generation||previous!==rows||revision!==Studio.rev){
   if(previous!==rows){
    sections=new Uint32Array(rows.length)
    for(let j=1;j<rows.length;j++)sections[j]=sections[j-1]+(rows[j][0]-rows[j-1][0]>6?1:0)
   }
   trackID=generation;previous=rows;revision=Studio.rev;history={};beats=0;token='';resize()
  }
  if(prior===t&&lastKey&&serial===shown&&!(Studio.pic===$('film')&&running))return
  let dt=t-prior
  if(dt<0||dt>1){history={};token='';beats=0;lastColor=''}
  prior=t;serial=shown
  const a=o.react&&window.Templates?Templates.levels():{active:false}
  if(a.onset){beats++;lastBeat=t}
  let idx=locate(rows,t),row=rows[idx],until=rows[idx+1]?.[0]??(duration||t+5)
  let blank=!row||lyricKind!=='lyrics'||!row[1].trim()||/^(♪|♫|instrumental|\[instrumental\])$/i.test(row[1])||(!row[2]?.length&&t-row[0]>Math.max(10,row[1].split(/\s+/).length*1.35))
  let changed=line!==idx||!lastKey
  line=idx
  if(changed)layout=null
  const seq=blank?[]:layout?.list||words(row,until,a.bpm)
  const active=locate(seq,t+o.wordShift)
  const sequence=idx*101+Math.max(0,active)
  const section=sections[idx]??0
  const letter=seq[active]?Math.floor(clamp((t-seq[active][0])/Math.max(.05,(seq[active+1]?.[0]??until)-seq[active][0]))*seq[active][1].length):0
  let trigger=({Song:0,Line:idx,Word:sequence,Letter:sequence+'-'+letter,Interval:Math.floor(t/o.interval),Section:section,Beat:a.active?beats:idx,Beats:a.active?Math.floor(beats/o.interval):idx})[o.trigger]
  let signature=o.seed+'|'+$('song').textContent+'|'+(o.random?trigger:idx)
  if(token!==signature||!plan){
   let next=makePlan(o,signature,a.energy||0)
   if(!changed&&plan)next.lay=plan.lay
   plan=next;token=signature
  }
  if(!blank&&!layout)layout=position(row,until,o,plan,a.bpm)
  lastKey=signature
  const movie=$('film')
  if(Studio.pic===movie&&movie.readyState>=2){
   if(!running||plan.bg!==13){movie.pause()}
   else if(movie.paused)movie.play().catch(()=>{})
   if(movie.duration&&Math.abs(movie.currentTime-time%movie.duration)>.6)movie.currentTime=time%movie.duration
  }
  g.clearRect(0,0,viewW,viewH)
  const visual=window.Templates?.studio(b,viewW,viewH)
  if(!visual)scenery(o,t,sequence,a,blank,dt)
  if(!blank&&(!visual||!Templates.only()))drawText(o,t,a,active,until)
  if(now-lastMetrics>380||changed){
   $('stats').textContent=(blank?'Tanpa lirik':row[2]?.length?'Timing LRC asli':'Timing kata estimasi')+' · '+(a.active?(a.silent?'Hening':'RMS '+a.rms.toFixed(2)+(a.bpm?' · ~'+a.bpm+' BPM':'')):'Tanpa analisis audio')
   lastMetrics=now
  }
 }
 function controls(force=false){
  clearTimeout(uiTimer)
  scene.classList.remove('hideMouse')
  $('deck').hidden=(!force&&style().hide)||!panel.hidden
  uiTimer=setTimeout(()=>{$('deck').hidden=true;if(panel.hidden)scene.classList.add('hideMouse')},2600)
 }
 function edit(flag=panel.hidden){panel.hidden=!flag;scene.classList.toggle('editing',flag);resize();controls()}
 $('previewPlay').onclick=()=>{$('play').click()}
 $('previewSeek').oninput=e=>jump(+e.target.value)
 $('previewSeek').onchange=e=>{if(mode==='win')sendControl('seek',+e.target.value)}
 async function fullscreen(enabled){
  if(invoke)await invoke('immersive',{enabled})
  else if(enabled)await scene.requestFullscreen()
  else if(document.fullscreenElement)await document.exitFullscreen()
  full=enabled
 }
 async function enter(settings=false){
  if(!open){
   open=true;scene.hidden=false;revision=-1;prior=-1;stamp=-1
   document.body.classList.add('inShow')
   if(!settings)try{await fullscreen(true)}catch{settings=true;$('visualMessage').textContent='Layar penuh tidak tersedia.'}
   edit(settings);raf=requestAnimationFrame(frame)
  }else if(!full)try{await fullscreen(true);edit(false)}catch{}
  else leave()
 }
 function leave(){
  if(!open)return
  open=false;cancelAnimationFrame(raf);clearTimeout(uiTimer);scene.hidden=true
  $('film').pause();document.body.classList.remove('inShow')
  if(full)fullscreen(false).catch(()=>{});full=false
  idx=-2;update()
 }
 function random(){const o=style();o.random=!o.random;if(!o.random&&o.visual==='Random')o.visual='Custom';Studio.changed();Studio.build()}
 $('showNow').onclick=()=>enter()
 $('tune').onclick=()=>enter(true)
 $('closeShow').onclick=leave;$('exitStudio').onclick=leave
 $('hidePanel').onclick=()=>edit(false);$('tuneNow').onclick=()=>edit(true)
 $('nextMode').onclick=Studio.cycle;$('shuffleFX').onclick=random
 $('expand').onclick=()=>enter()
 $('runPause').onclick=()=>{$('play').click()}
 scene.addEventListener('pointermove',()=>controls())
 scene.addEventListener('pointerdown',e=>{if(e.target===canvas)controls()})
 window.addEventListener('resize',()=>{if(open)resize()})
 document.addEventListener('fullscreenchange',()=>{if(!invoke&&full&&!document.fullscreenElement)leave()})
 window.addEventListener('keydown',e=>{
  if(Number.isInteger(window.__SELA_OUTPUT)||e.ctrlKey||e.altKey||e.metaKey||e.repeat||document.querySelector('dialog[open]'))return
  let k=e.key.toLowerCase()
  if(k!=='escape'&&k!=='f11'&&e.target.matches('input,textarea,select'))return
  if(k==='f11'){e.preventDefault();enter();return}
  if(k==='s'&&!open){enter(true);return}
  if(!open)return
  const fn={escape:leave,m:Studio.cycle,r:random,s:()=>edit(),h:()=>{$('deck').hidden?controls(true):$('deck').hidden=true},' ':()=>{$('play').click()}}[k]
  if(fn){e.preventDefault();fn()}
 })
 return {get active(){return open},resize}
})()
if(invoke&&!Number.isInteger(window.__SELA_OUTPUT)){
 invoke('screens').then(names=>{const m=$('monitors');m.add(new Option('Pilih monitor',''));names.forEach((n,i)=>m.add(new Option(n,i)))
 m.onchange=()=>{if(m.value!=='')invoke('move_screen',{index:+m.value}).catch(()=>$('visualMessage').textContent='Monitor tidak tersedia.')}}
 ).catch(()=>$('monitors').hidden=true)
}else $('monitors').hidden=true
