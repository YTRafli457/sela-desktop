// Analysis uses the shared FFT bins (Nyquist = sample rate / 2). No audio buffer is retained.
const Reactive=(()=>{
 const clamp=n=>Math.min(1,Math.max(0,n))
 function band(a,lo,hi){
  const n=a.fft.length*2/a.rate,i=Math.max(1,Math.floor(n*lo)),end=Math.min(a.fft.length,Math.ceil(n*hi))
  let sq=0
  for(let k=i;k<end;k++)sq+=(a.fft[k]/255)**2
  return Math.sqrt(sq/Math.max(1,end-i))
 }
 function meter(){
  const state={sub:0,bass:0,mid:0,treble:0,energy:0,beat:0,peak:0,amplitude:0,drop:0}
  let baseline=0,age=0,hold=0
  return (a,dt,opt)=>{
   const live=a?.active&&!a.silent&&a.fft?.length
   const v=live?{sub:band(a,20,65),bass:Math.max(a.bass,band(a,65,205)),mid:band(a,205,2100),treble:band(a,2100,12000),
    beat:a.pulse,energy:a.energy,peak:a.peak??a.wave.reduce((s,x)=>Math.max(s,Math.abs(x)),0),amplitude:3*a.rms}:{}
   age+=dt;hold-=dt
   if(live&&age>2&&hold<=0&&v.beat>.7&&v.bass>.38&&v.energy>baseline*1.6+.12){v.drop=1;hold=2}
   baseline+=((v.energy||0)-baseline)*(1-Math.exp(-dt/2))
   for(const k of Object.keys(state)){
    const target=clamp((v[k]||0)*opt.gain),rise=target>state[k]
    const seconds=rise?(k==='drop'?.01:.018+.06*opt.smooth):k==='drop'?.6:.12+.48*opt.smooth
    state[k]+=(target-state[k])*(1-Math.exp(-dt/seconds))
    if(state[k]<.0005)state[k]=0
   }
   return state
  }
 }
 return {band,meter,clamp}
})()
const GradientPaint=(()=>{
 const names=['Liquid Gradient','Bass Pulse Gradient','Aurora Gradient','Neon Rave Gradient','RGB Flow','Mesh Gradient','Radial Pulse','Gradient Wave','Dreamy Gradient','Dark Energy','Holographic Gradient','Chrome Gradient','Ambient Gradient','Liquid Glass Gradient']
 const palettes={'Neon Green':'07130f 22e75e c1fb5b','RGB Rave':'e91b64 26eeb4 294dff','Cyberpunk':'180b40 8354ff f425a9 37dcff','Electric Blue':'0a104e 1733e9 41cfff','Purple Neon':'0f0327 7346ec ec75fa','Pink Rave':'340c37 ff0079 ff8fcc','Hot Pink':'580d31 ff188c ffb4bd','Lavender Dream':'443272 b788ff f3d8fa','Strawberry Milk':'b13864 ff98ae fff0e4','Cotton Candy':'618bde f5a1db ffe1ec','Cherry Blossom':'532956 f9a9ca fde4e8','Sunset':'461c7c fd4166 ffe177','Aurora':'041f38 137c9e 51fdc8 b291ff','Ocean':'02173b 1755af 49d4f6','Midnight':'080a23 27265b 4955a3','Pastel':'f3bbda aea7ef acdfef','Monochrome':'121212 707070 e0e0e0','Album Cover Colors':'','Custom Gradient':''}
 const def={palette:'Aurora',mode:'linear',direction:35,saturation:1,brightness:.82,contrast:1,glow:.4,blur:3,opacity:.92,speed:1,movement:.7,sense:1,bass:1,beat:1,blend:'screen',stops:[{color:'#20204c',at:0},{color:'#9864ff',at:.48},{color:'#ff87cb',at:1}]}
 const normalize=(data,defaults)=>{
  const o=structuredClone(defaults)
  for(const [k,v] of Object.entries(o))if(typeof data?.[k]===typeof v&&typeof v!=='object'&&(typeof v!=='number'||Number.isFinite(data[k])))o[k]=data[k]
  return o
 }
 function clean(data){
  const v=normalize(data,def)
  if(!Object.hasOwn(palettes,v.palette))v.palette='Aurora'
  if(Array.isArray(data?.stops)){
   const s=data.stops.filter(x=>/^#[a-f0-9]{6}$/i.test(x?.color)&&Number.isFinite(x.at)).slice(0,10)
   if(s.length>=2)v.stops=s.map(x=>({color:x.color,at:Reactive.clamp(x.at)}))
  }
  for(const k of Object.keys(v))if(typeof v[k]==='number')v[k]=SmartMix.limit(v[k],0,k==='direction'?360:k==='blur'?22:3)
  return v
 }
 function colors(o,cover){
  if(o.palette==='Custom Gradient')return o.stops.slice().sort((a,b)=>a.at-b.at)
  const c=palettes[o.palette]||palettes.Aurora
  let values=c.split(' ').map(x=>'#'+x)
  if(o.palette==='Album Cover Colors'&&cover)values=[.38,1,1.65].map(f=>'rgb('+cover.map(x=>Math.min(255,x*f)).join(',')+')')
  return values.map((color,i)=>({color,at:i/(values.length-1)}))
 }
 const tau=Math.PI*2
 function draw(g,name,o,a,clock,cover){
  const {width:w,height:h}=g.canvas,s=Math.max(w,h),x=w/2,y=h/2,stops=colors(o,cover)
  const t=clock*o.speed,d=o.direction*tau/360,mode=names.indexOf(name)
  const bass=Math.min(1,(a.bass*.75+a.sub*.5)*o.bass),hit=Math.min(1,a.beat*o.beat),light=a.amplitude*o.glow
  const move=o.movement*Math.min(1,o.sense*(a.energy+.18)),drift=.12*move
  const color=i=>stops[i%stops.length].color
  function fill(b){for(const stop of stops)b.addColorStop(stop.at,stop.color);g.fillStyle=b;g.fillRect(0,0,w,h)}
  function linear(angle,offset=0){
   const dx=.5*s*Math.cos(angle),dy=.5*s*Math.sin(angle)
   return g.createLinearGradient(x-dx+offset,y-dy,x+dx+offset,y+dy)
  }
  function orb(cx,cy,r,i,opacity=1,ratio=1){
   g.save();g.translate(cx*w,cy*h);g.scale(r*s,r*s*ratio)
   const b=g.createRadialGradient(0,0,0,0,0,1);b.addColorStop(0,color(i));b.addColorStop(1,'transparent')
   g.fillStyle=b;g.globalAlpha=Reactive.clamp(opacity);g.fillRect(-1,-1,2,2);g.restore()
  }
  g.clearRect(0,0,w,h)
  const cx=x+w*drift*Math.cos(t),cy=y+h*drift*Math.sin(t*.8+a.mid)
  const base=o.mode==='conic'?g.createConicGradient(t*.18+d,cx,cy):o.mode==='radial'?g.createRadialGradient(cx,cy,0,cx,cy,s*.7):linear(d+.15*Math.sin(t))
  fill(base)
  g.save()
  g.fillStyle='#08091a';g.globalAlpha=.54;g.fillRect(0,0,w,h);g.globalAlpha=1
  g.globalCompositeOperation=o.blend
  if(mode===5||o.mode==='mesh')for(let i=0;i<6;i++)orb(.5+.42*Math.cos(i+t*(.4+i*.09)),.5+.4*Math.sin(i*3+t*.5),.38+.12*a.mid,i,.88)
  switch(mode){
   case 0:for(let i=0;i<4;i++)orb(.5+.39*Math.cos(t+i*2),.5+.36*Math.sin(t*.66+i),.46+.2*bass,i,.84,.84+.39*Math.sin(i+t));break
   case 1:orb(.5,.5,.16+.54*bass,1,.78);orb(.5,.5,.07+.16*hit,2,.45+light);break
   case 2:case 7:
    for(let j=0;j<4;j++){
     g.beginPath()
     for(let i=0;i<=80;i++){
      const u=i/80,v=.5+.12*(j-2)+Math.sin(u*(mode===2?3:8)+t+j*.7)*(.12+a.mid*.14)+Math.cos(u*18-t)*.024
      g.lineTo(w*u,h*v)
     }
     g.lineWidth=h*(mode===2?.25:.026)*(1+bass);g.strokeStyle=color(j);g.globalAlpha=mode===2?.28:.65;g.stroke()
    }break
   case 3:for(let i=0;i<12;i++){g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+s*Math.cos(t*.3+i*tau/12),cy+s*Math.sin(t*.3+i*tau/12));g.strokeStyle=color(i);g.lineWidth=s*(.012+.025*hit);g.stroke()}break
   case 4:for(let i=0;i<3;i++)orb((i/3+t*.12)%1,.5+.23*Math.cos(t+i),.3+i*.07,i,.78,2);break
   case 6:for(let i=0;i<4;i++){g.beginPath();g.arc(cx,cy,s*((i+t*.55)%4+.3)*.14,0,tau);g.strokeStyle=color(i);g.lineWidth=s*(.008+.03*hit);g.globalAlpha=.55;g.stroke()}break
   case 8:for(let i=0;i<25;i++)orb(.5+.53*Math.cos(i*25+t*.13),1-(i*.347+t*.02)%1,.016+.08*(i%5)/5,i,.26+light);break
   case 9:orb(.5,.5,.52+.16*bass,1,.66);g.globalCompositeOperation='source-over';g.beginPath();g.arc(cx,cy,s*(.13+.1*bass),0,tau);g.fillStyle='#060512';g.fill();break
   case 10:fill(g.createConicGradient(d+t*.24,cx,cy));for(let i=0;i<9;i++)orb(i/8,.5+.2*Math.sin(i+t),.17,i,.48,.31);break
   case 11:{const b=linear(d+.23*Math.sin(t));for(let i=0;i<=16;i++)b.addColorStop(i/16,i%4===1?'white':i%2?color(i):'#040716');fill(b);break}
   case 12:orb(.23,.6,.6,1,.24+a.energy*.15);orb(.8,.3,.64,2,.3);break
   case 13:for(let i=0;i<5;i++){const px=x+.38*w*Math.cos(t*.35+i),py=y+.28*h*Math.sin(t*.55+i*3),r=s*(.11+.05*bass);orb(px/w,py/h,r/s,i,.48);g.beginPath();g.arc(px,py,r,2.7,5.5);g.lineWidth=.009*s;g.strokeStyle='#ffffff9e';g.stroke()}break
  }
  orb(cx/w,cy/h,.58,2,.5*light+.1*a.treble)
  g.restore()
 }
 return {names,palettes,clean,draw,normalize}
})()
if(typeof module!=='undefined')module.exports={Reactive,GradientPaint}
