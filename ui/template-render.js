// Canvas compositor. The only source of simulated levels is the opt-in, labelled preview.
const TemplateRender=(()=>{
 const tau=Math.PI*2,clamp=n=>Math.min(1,Math.max(0,n)),frac=n=>n-Math.floor(n)
 const silent={active:false,bass:0,energy:0,pulse:0,rms:0,fft:[],wave:[],rate:48000}
 function demo(t){
  const pulse=Math.exp(-frac(t*1.8)*5)
  return {active:true,simulation:true,rate:48000,energy:.38+.36*pulse,bass:.25+.64*pulse,pulse,rms:.2,
   fft:Uint8Array.from({length:512},(_,i)=>Math.round(220*(.54+.27*Math.sin(i*.74+t*4)+.18*Math.cos(i*1.6-t*3))/(1+i*.025)+30*pulse)),
   wave:Float32Array.from({length:256},(_,i)=>.35*Math.sin(i*.1+t*3)+.14*Math.sin(i*.34+t*2))}
 }
 function sample(l,a,u){
  if(!a.active||a.silent)return 0
  let p=frac((l.reverse?1-u:u)*l.repeat)
  if(l.mirror)p=1-Math.abs(p*2-1)
  if(l.kind==='wave'){
   const i=Math.floor(p*a.wave.length)
   if(l.shape==='oscilloscope'){
    let j=1
    while(j<a.wave.length/2&&!(a.wave[j-1]<=0&&a.wave[j]>0))j++
    return (a.wave[Math.floor(j+i*.5)]||0)*l.gain
   }
   return (a.wave[i]||0)*l.gain
  }
  const hz=x=>l.linear*(l.low+(l.high-l.low)*x)+(1-l.linear)*Math.max(1,l.low)*(l.high/Math.max(1,l.low))**x
  const index=x=>2*a.fft.length*hz(x)/a.rate
  const bin=index(p),from=Math.floor(bin)
  if(from>=a.fft.length)return 0
  const k=bin-from
  let val=(a.fft[from]||0)*(1-k)+(a.fft[from+1]||0)*k
  const end=Math.min(a.fft.length,Math.floor(index(Math.min(1,p+1/l.count))))
  for(let i=from;i<end;i++)val=Math.max(val,a.fft[i])
  return clamp(val*l.gain/255)
 }
 const canvas=()=>document.createElement('canvas')
 function resize(c,w,h){
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  return c.getContext('2d')
 }
 function create(target){
  const pool=new Map(),history=new WeakMap()
  let prior=null
  function clear(){for(const c of pool.values())c.width=c.height=1;pool.clear();prior=null}
  function paint(doc,images,a,t,opt={}){
   if(prior!==doc){clear();prior=doc}
   const {groups}=TemplateIO.graph(doc.layers)
   const low=opt.quality==='Low',calm=!!opt.calm,soft=opt.noFlash!==false||calm
   const fancy=!low&&!calm&&opt.heavy!==false
   const cap=low?480:opt.quality==='Ultra'?1920:opt.quality==='High'?1440:1024
   const pixels=Math.min(cap*cap,10500000/(groups.size+3))
   const ratio=Math.min(1,Math.sqrt(pixels/(target.width*target.height)),cap/Math.max(target.width,target.height))
   const w=Math.max(1,Math.round(target.width*ratio)),h=Math.max(1,Math.round(target.height*ratio)),unit=Math.min(w,h)
   const now=calm?0:t,life=opt.length||0,progress=calm?1:life?clamp(t/life):1
   const pulse=clamp(a.pulse*(opt.sensitivity??1)),bass=clamp(a.bass*(opt.bass??1))
   const energy=calm?.35:clamp(a.energy??a.rms*3),motion=calm?0:opt.intensity??1
   const used=new Set()
   function buffer(id){
    if(!pool.has(id))pool.set(id,canvas())
    const c=pool.get(id),g=resize(c,w,h)
    g.clearRect(0,0,w,h);return g
   }
   function render(id){
    if(used.has(id))return pool.get(id)
    used.add(id)
    const g=buffer(id)
    if(id===0){g.fillStyle=doc.background;g.fillRect(0,0,w,h)}
    for(const l of groups.get(id)||[]){
     if(!l.visible||l.opacity<=0)continue
     const src=l.source>=0?render(l.source):l.kind==='cover'?opt.cover:l.kind==='logo'?opt.logo:images.get(l.asset)
     const mask=l.mask>=0?render(l.mask):null
     let sx=l.sx+Math.min(1,progress*l.revealX),sy=l.sy+Math.min(1,progress*l.revealY)
     if(Math.abs(sx)<.001||Math.abs(sy)<.001)continue
     const range={mid:[210,2100],treble:[2100,11000],sub:[22,68]}[l.drive]
     const drive=range&&a.active&&typeof Reactive!=='undefined'?Reactive.band(a,...range):l.drive==='energy'?energy:l.drive==='beat'?pulse:bass
     const z=1+motion*l.zoom*drive*(soft?.65:1),clock=now*l.speed*(opt.speed??1)
     let bw=w*Math.abs(sx),bh=h*Math.abs(sy)
     if(l.form==='circle'||l.form==='orb'){bw=unit*Math.abs(sx);bh=unit*Math.abs(sy)}
     const small=Math.min(bw,bh)
     const jig=opt.noCamera===false?l.shake*motion*unit*.08*(opt.shake??1):0
     g.save()
     g.translate(w*(l.x+l.driftX*progress)+Math.sin(clock*7)*jig,h*(l.y+l.driftY*progress)+Math.cos(clock*5)*jig)
     g.rotate((l.rotate+clock*l.spin+motion*l.beat*pulse*5)*Math.PI/180)
     g.scale(Math.sign(sx)*z,Math.sign(sy)*z)
     g.translate((.5-l.ax)*bw,(.5-l.ay)*bh)
     g.globalAlpha=l.opacity;g.globalCompositeOperation=l.blend
     if(fancy&&(l.glow||l.shape==='neon')){g.shadowColor=l.color;g.shadowBlur=(l.shape==='neon'?12+drive*9:l.glow)*unit/540}
     const angle=l.angle*Math.PI/180,dx=Math.cos(angle)*bw*.5,dy=Math.sin(angle)*bh*.5
     const grad=g.createLinearGradient(-dx,-dy,dx,dy)
     grad.addColorStop(0,l.color);grad.addColorStop(1,l.end)
     g.fillStyle=g.strokeStyle=grad
     if((l.form==='circle'&&!['spectrum','wave'].includes(l.kind))||l.fit==='cover'&&src&&!['group','mirror','blur','motion','rgb'].includes(l.kind)){
      g.beginPath()
      if(l.form==='circle')g.arc(0,0,small/2,0,tau)
      else g.rect(-bw/2,-bh/2,bw,bh)
      g.clip()
     }
     if(l.gray)g.filter='grayscale(1)'
     if(fancy&&l.blur&&l.kind!=='blur'&&l.kind!=='motion'&&l.kind!=='particles')g.filter=(l.gray?'grayscale(1) ':'')+'blur('+l.blur*unit/720+'px)'
     if(l.kind==='fill'){
      if(l.form==='orb'){
       const r=g.createRadialGradient(0,0,0,0,0,small*.5)
       r.addColorStop(0,l.color);r.addColorStop(1,l.end+'00');g.fillStyle=r
      }
      g.fillRect(-bw/2,-bh/2,bw,bh)
     }else if(l.kind==='text'||l.kind==='lyrics'){
      const seconds=Math.max(0,Math.floor(t))
      const label=l.kind==='lyrics'?(opt.lyrics||''):l.text.replaceAll('{TimeCurrent}',Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')).replaceAll('{Title}',()=>opt.title||'SELA')
      g.font='700 '+Math.max(6,l.size*unit/970*Math.abs(sy)*2)+'px "Space Grotesk",sans-serif'
      g.textAlign='center';g.textBaseline='middle'
      g.fillText(label,0,(l.ay-.5)*bh,bw)
     }else if(l.kind==='spectrum'||l.kind==='wave'){
      const n=low?Math.min(128,l.count):l.count,ring=l.form==='circle'
      let prev=history.get(l)
      if(!prev||prev.n!==n||t<prev.t||t-prev.t>.6){
       prev={n,t,trail:[],values:new Float32Array(n)}
       history.set(l,prev)
      }
      prev.t=t
      const values=Float32Array.from({length:n},(_,i)=>sample(l,a,i/n))
      prev.trail.push(values)
      while(prev.trail.length>l.delay+1)prev.trail.shift()
      const delayed=prev.trail[0],line=l.style==='line'||l.kind==='wave'
      g.lineWidth=Math.max(.7,l.width*unit/540);g.lineCap=g.lineJoin='round'
      g.beginPath()
      for(let i=0;i<n;i++){
       const u=i/(n-1),smooth=calm?.95:soft?Math.max(l.smooth,.5):l.smooth
       prev.values[i]=smooth*prev.values[i]+(1-smooth)*delayed[i]
       const value=(l.floor+prev.values[i]*l.height*(calm?.32:1))*small
       const rad=(i/n*(1-l.gap)-.25)*tau,co=Math.cos(rad),si=Math.sin(rad)
       const shape=l.shape
       const radius=small*(shape==='polygon'?l.radius*Math.cos(tau/12)/Math.cos((rad+tau*2)%(tau/6)-tau/12):shape==='spiral'?.06+.33*u:shape==='radial'?0:l.radius)
       const inner=shape==='inner'?-1:1
       let x=ring?co*radius:(u-.5)*bw,y=ring?si*radius:0
       let px=x+(ring?co*inner*value:0),py=y+(ring?si*inner:-1)*value
       if(shape==='vertical'){x=0;y=(u-.5)*bh;px=value;py=y}
       if(shape==='quad'){const ax=Math.abs(co)>Math.abs(si);x=co*radius/Math.max(Math.abs(co),Math.abs(si));y=si*radius/Math.max(Math.abs(co),Math.abs(si));px=x+(ax?Math.sign(co)*value:0);py=y+(ax?0:Math.sign(si)*value)}
       if(shape==='double'||shape==='mirror'||shape==='dual'){g.moveTo(x,y);g.lineTo(2*x-px,2*y-py)}
       if(shape==='tunnel')for(let j=1;j<4;j++){const q=(j+1)*.24;g.moveTo(x*q,y*q);g.lineTo(px*q,py*q)}
       if(shape==='particles'){g.moveTo(px+g.lineWidth,py);g.arc(px,py,g.lineWidth,0,tau);continue}
       if(line){if(i)g.lineTo(px,py);else g.moveTo(px,py)}
       else if(l.style==='dots'){g.moveTo(px+g.lineWidth,py);g.arc(px,py,g.lineWidth,0,tau)}
       else{g.moveTo(x,y);g.lineTo(px,py)}
      }
      if(line&&ring&&!l.gap)g.closePath()
      if(l.style==='dots'&&!line)g.fill();else g.stroke()
     }else if(l.kind==='particles'){
      g.shadowBlur=0;g.lineCap='round'
      const dir=(l.direction-90)*Math.PI/180
      const count=Math.min(l.count,low?70:300)
      const density=.36+.64*energy
      if(fancy&&l.blur)g.filter='blur('+Math.min(3,l.blur*unit/720)+'px)'
      for(let j=0;j<count;j++){
       const age=frac(j*.2777+clock/l.life*(.55+frac(j*.137)))
       const travel=age-.5+motion*l.beat*pulse*.012
       const x=(frac(j*.618034+travel*Math.cos(dir))-.5)*bw
       const y=(frac(j*.382731+travel*Math.sin(dir))-.5)*bh
       const radius=Math.min(16,l.particleSize*(.5+frac(j*.273))*unit/520*(1+energy*.85+motion*pulse*.38))
       g.globalAlpha=l.opacity*Math.sin(age*Math.PI)*density
       g.lineWidth=Math.max(.7,radius)
       g.beginPath()
       for(const px of l.mirror?[x,-x]:[x])for(const py of l.mirrorY?[y,-y]:[y]){
        g.moveTo(px,py);g.lineTo(px+Math.cos(dir)*l.trail*radius+.01,py+Math.sin(dir)*l.trail*radius)
       }
       g.stroke()
      }
     }else if(src){
      let tex=src
      if(mask){
       const m=buffer('mask');m.save();m.drawImage(src,0,0,w,h);m.globalCompositeOperation='destination-in';m.drawImage(mask,0,0,w,h);m.restore();tex=m.canvas
      }
      const image=l.kind==='image'||l.kind==='cover'||l.kind==='logo'
      if((image||l.kind==='group')&&(l.color!=='#ffffff'||l.tint)){
       const tc=buffer('color')
       tc.save();tc.drawImage(tex,0,0,w,h);tc.globalCompositeOperation='multiply'
       tc.fillStyle=l.color;tc.fillRect(0,0,w,h)
       tc.globalCompositeOperation='destination-in';tc.drawImage(tex,0,0,w,h);tc.restore()
       if(image) {
        const fit=(l.fit==='contain'?Math.min:Math.max)(bw/tex.width,bh/tex.height)
        if(l.fit!=='stretch'){bw=tex.width*fit;bh=tex.height*fit}
       }
       g.globalAlpha=l.opacity*(1-l.tint*motion*pulse*(soft?.3:1))
       tex=tc.canvas
      }else if(image&&l.fit!=='stretch'){
       const fit=(l.fit==='contain'?Math.min:Math.max)(bw/tex.width,bh/tex.height)
       bw=tex.width*fit;bh=tex.height*fit
      }
      if(l.kind==='mirror'){
       g.save();g.beginPath();g.rect(-bw/2,-bh/2,l.vertical?bw:bw/2,l.vertical?bh/2:bh);g.clip()
       g.drawImage(tex,-bw/2,-bh/2,bw,bh);g.restore()
       g.scale(l.vertical?1:-1,l.vertical?-1:1)
       g.beginPath();g.rect(-bw/2,-bh/2,l.vertical?bw:bw/2,l.vertical?bh/2:bh);g.clip()
       g.drawImage(tex,-bw/2,-bh/2,bw,bh)
      }else{
       g.drawImage(tex,-bw/2,-bh/2,bw,bh)
       if(fancy&&l.kind==='rgb'&&pulse>.015){
        const dist=l.gain*pulse*unit*(soft?.007:.015)
        for(const side of [-1,1]){
         const tint=buffer('tint');tint.save();tint.drawImage(tex,0,0,w,h);tint.globalCompositeOperation='source-in'
         tint.fillStyle=side===1?l.color:l.end;tint.fillRect(0,0,w,h);tint.restore()
         g.globalAlpha=l.opacity*(soft?.12:.26)*pulse;g.globalCompositeOperation='lighter'
         g.drawImage(tint.canvas,dist*side-bw/2,-bh/2,bw,bh)
        }
       }else if(fancy&&(l.kind==='blur'&&l.blur||l.kind==='motion'&&pulse>.02)){
        g.globalAlpha=l.opacity*(l.kind==='blur'?.27:.2*pulse)
        g.filter='blur('+Math.max(.4,l.blur*unit/580)+'px)'
        const k=l.kind==='motion'?1+motion*pulse*.04:1
        g.drawImage(tex,-bw*k/2,-bh*k/2,bw*k,bh*k)
       }
      }
     }else if(l.kind==='cover'){
      g.fillRect(-bw/2,-bh/2,bw,bh)
     }
     g.restore()
    }
    return g.canvas
   }
   const result=render(0),out=target.getContext('2d')
   out.drawImage(result,0,0,target.width,target.height)
   const fade=Math.max(doc.fadeIn?1-t/doc.fadeIn:0,life&&doc.fadeOut?1-(life-t)/doc.fadeOut:0)
   if(fade>0){out.save();out.fillStyle=doc.fadeColor;out.globalAlpha=clamp(fade);out.fillRect(0,0,target.width,target.height);out.restore()}
  }
  return {paint,clear}
 }
 return {create,demo,silent,sample}
})()
if(typeof module!=='undefined')module.exports=TemplateRender
