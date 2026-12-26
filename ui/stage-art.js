window.StageArt=(()=>{
 const G=GradientPaint,t=Experience.t,D=Director,stage=$('focusStage'),measure=Reactive.meter()
 const filters=['Retro TV','VHS Tape','Analog Film','Old Monitor','Digicam Y2K','CCTV','Rearview Mirror','Fisheye','Rainy Glass','Liquid Glass','Frosted Glass','Broken Glass','Prism','Dream Blur','Bloom','Chromatic Aberration','Black & White','Sepia','Halftone','Pixelated','Paper Texture','Grain','Noise','Vignette','Holographic','Chrome','Light Leak','Kaleidoscope','Underwater','Thermal','Night Vision','Infrared']
 const defaults={target:'stage',amount:.6,opacity:.8,motion:'static',signal:'bass',speed:1,gain:1,color:'#b6ffbf',blur:2,curve:.4,frame:true,width:.89,height:.53,border:10,flip:false,drops:false,side:false,stamp:false,centerX:.5,centerY:.5,grain:.35,angle:0,glow:.5}
 const canvas=$('mixGradient'),g=canvas.getContext('2d'),shade=$('mixShade')
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.style.cssText='position:absolute;width:0;height:0;pointer-events:none'
 svg.setAttribute('aria-hidden','true');document.body.append(svg)
 const layers=new Map(),nodes={stage,background:$('mixBackground'),lyrics:$('verse'),visualizer:$('templateStage'),cover:$('spImage')}
 let prior=0,clock=0,old='',filterKey='',ft=0,preview=null
 const cleanFilter=o=>{
  const v=G.normalize(o,defaults)
  for(const k in v)if(typeof v[k]==='number')v[k]=SmartMix.limit(v[k],0,['border','blur'].includes(k)?20:k==='angle'?360:3)
  if(!Object.hasOwn(nodes,v.target))v.target='stage'
  if(!/^#[0-9a-f]{6}$/i.test(v.color))v.color=defaults.color
  return v
 }
 function svgNode(p,k,attrs){
  const el=document.createElementNS(svg.namespaceURI,k);p.append(el)
  for(const [key,v] of Object.entries(attrs))el.setAttribute(key,v)
  return el
 }
 function lens(name,o,id){
  const f=svgNode(svg,'filter',{id,x:'-12%',y:'-12%',width:'124%',height:'124%','color-interpolation-filters':'sRGB'})
  if(name==='Pixelated'||name==='Digicam Y2K'){
   const n=name==='Pixelated'?5:2
   svgNode(f,'feFlood',{'flood-color':'white',x:0,y:0,width:1,height:1,result:'dot'})
   svgNode(f,'feComposite',{in:'SourceGraphic',in2:'dot',operator:'in',result:'sample'})
   svgNode(f,'feTile',{in:'dot',x:0,y:0,width:n,height:n,result:'grid'})
   svgNode(f,'feMorphology',{in:'SourceGraphic',operator:'dilate',radius:name==='Pixelated'?2:.55})
   return null
  }
  if(['Rainy Glass','Liquid Glass','Underwater'].includes(name))svgNode(f,'feTurbulence',{type:'fractalNoise',baseFrequency:name==='Rainy Glass'?'.07 .02':'.008 .016',numOctaves:1,result:'map'})
  else{
   const c=document.createElement('canvas');c.width=c.height=96
   const ctx=c.getContext('2d'),m=ctx.createImageData(96,96)
   for(let i=0;i<96*96;i++){
    const x=(i%96)/95-o.centerX,y=Math.floor(i/96)/95-o.centerY,r=Math.hypot(x,y),h=Math.atan2(y,x)
    let z=(.24-r*r)*3.2
    if(name==='Broken Glass')z=Math.sin(Math.floor(h*3)+Math.floor(r*9))*.22
    if(name==='Kaleidoscope')z=Math.cos(h*8+r*9)*.7
    m.data.set([128+x*z*255,128+y*z*255,0,255],4*i)
   }
   ctx.putImageData(m,0,0)
   svgNode(f,'feImage',{href:c.toDataURL(),preserveAspectRatio:'none',x:0,y:0,width:'100%',height:'100%',result:'map'})
  }
  return svgNode(f,'feDisplacementMap',{in:'SourceGraphic',in2:'map',xChannelSelector:'R',yChannelSelector:'G',scale:0})
 }
 const lenses=['Fisheye','Rearview Mirror','Retro TV','Rainy Glass','Broken Glass','Liquid Glass','Kaleidoscope','Underwater','Pixelated','Digicam Y2K']
 function build(list,art){
  for(const l of layers.values())l.c.remove()
  layers.clear();svg.replaceChildren()
  for(const n of Object.values(nodes))if(n){n.style.removeProperty('filter');n.style.removeProperty('clip-path');n.style.removeProperty('scale')}
  for(const name of list){
   const o=cleanFilter(art.filters?.[name]),c=document.createElement('canvas'),id='glass'+filters.indexOf(name)
   c.className='fxPlate';c.setAttribute('aria-hidden','true')
   c.style.zIndex=o.target==='background'?'-2':o.target==='visualizer'?'-1':'2'
   stage.append(c)
   layers.set(name,{c,id,o,warp:lenses.includes(name)?lens(name,o,id):null})
  }
 }
 function texture(c,n,o,p,tm){
  const k=c.getContext('2d'),W=c.width,H=c.height,mid=W/2
  k.clearRect(0,0,W,H)
  k.save();k.globalAlpha=Math.min(1,p)
  k.fillStyle='#000';k.strokeStyle='#fff'
  if(['Retro TV','Old Monitor','CCTV','VHS Tape'].includes(n)){
   k.globalAlpha=p*.34
   for(let j=1;j<H;j+=4)k.fillRect(0,j,W,1)
   if(n==='Old Monitor')for(let j=2;j<W;j+=4)k.fillRect(j,0,1,H)
   if(n==='VHS Tape'){k.fillStyle='#b5e5ff';k.fillRect(0,H*(.25+tm*.16)%H,W,4)}
  }
  if(['Retro TV','Analog Film','Vignette','Old Monitor','Night Vision'].includes(n)){
   const b=k.createRadialGradient(mid,H*.5,H*.22,mid,H*.5,W*.57)
   b.addColorStop(0,'transparent');b.addColorStop(1,'#020106')
   k.globalAlpha=p;k.fillStyle=b;k.fillRect(0,0,W,H)
  }
  if(n==='Rearview Mirror'||n==='Retro TV'){
   const tv=n==='Retro TV',w=tv?W*.995:W*o.width,h=tv?H*.99:H*o.height
   k.globalAlpha=1
   k.beginPath();k.roundRect((W-w)/2,(H-h)/2,w,h,tv?22:o.side?[h*.3,h*.7,h*.32,h*.25]:[h*.16,h*.16,h*.32,h*.32])
   if(o.frame){
    k.strokeStyle='#131318';k.lineWidth=Math.max(.1,o.border);k.stroke()
    k.strokeStyle='#eee8ff66';k.lineWidth=.8;k.stroke()
    k.rect(0,0,W,H);k.fillStyle='#05050be8';k.fill('evenodd')
   }
   const b=k.createLinearGradient(0,0,W,H)
   b.addColorStop(.2,'transparent');b.addColorStop(.45,'#ffffff24');b.addColorStop(.5,'transparent')
   k.fillStyle=b;k.fillRect(0,0,W,H)
  }
  if(n==='Rainy Glass'||o.drops){
   k.globalAlpha=p*.65
   for(let i=1;i<128;i++){
    const x=(Math.sin(i*172)*.5+.5)*W,y=(i*171+tm*(12+i%19))%(H+20),r=1+i%5
    k.strokeStyle='#eef5ff94';k.beginPath();k.ellipse(x,y,r,r*1.32,.2,.5,3.2);k.stroke()
    k.fillStyle='#ffffff20';k.fillRect(x-1,y-r*6,1,r*6)
   }
  }
  if(n==='Broken Glass'){
   k.globalAlpha=p*.63
   for(let i=0;i<15;i++){k.beginPath();k.moveTo(mid,H*.4);for(let j=1;j<7;j++)k.lineTo(mid+W*.09*j*Math.cos(i*3.73+j*.026),H*(.4+.13*j*Math.sin(i*3.73+j*.02)));k.stroke()}
  }
  if(n==='Halftone'){
   for(let i=0;i<W;i+=6)for(let j=0;j<H;j+=6){k.beginPath();k.arc(i,j,1.4,0,6.29);k.fill()}
  }
  if(['Analog Film','Grain','Noise','Paper Texture','CCTV','VHS Tape','Digicam Y2K','Retro TV'].includes(n)){
   const paper=n==='Paper Texture'
   if(paper){k.globalAlpha=.21*p;k.fillStyle='#f8dabc';k.fillRect(0,0,W,H)}
   k.globalAlpha=p*o.grain
   for(let i=1;i<2300;i++){
    k.fillStyle=i%2?'#161329':'#fffcf9'
    const size=n==='Noise'?2:1
    k.fillRect(i*7231%W,(i*i*53+Math.floor(tm*12)*467)%H,paper?4:size,size)
   }
  }
  if(['Holographic','Chrome','Prism','Light Leak','Analog Film','Liquid Glass'].includes(n)){
   const b=k.createLinearGradient(0,0,W,H),chrome=n==='Chrome'
   for(let i=0;i<=8;i++)b.addColorStop(i/8,chrome?i%2?'white':'#15131f':n==='Light Leak'||n==='Analog Film'?i===1?'#ff723e':'transparent':'hsl('+(i*37+o.angle+tm*22)+' 88% 77%)')
   k.globalAlpha=p*(n==='Light Leak'?.72:.26);k.fillStyle=b;k.fillRect(0,0,W,H)
  }
  if(o.stamp){
   k.fillStyle=n==='CCTV'?'#ffaca2':'#fff';k.font='bold 14px monospace'
   k.fillText(n==='CCTV'?'● REC · FX':n==='Digicam Y2K'?new Date().toLocaleDateString():new Date(time*1000).toISOString().slice(11,19),22,H-22)
  }
  k.restore()
 }
 function styles(n,o,p,tm){
  const chroma='drop-shadow('+p*3+'px 0 0 #ff297f) drop-shadow(-'+p*4+'px 0 0 #37e7fa)'
  const blur='blur('+(o.blur*p)+'px)'
  return ({
   'Black & White':'grayscale('+p+')',Sepia:'sepia('+p+')',CCTV:'grayscale('+p+') contrast('+(1+p*.6)+')',
   'Retro TV':chroma,'VHS Tape':chroma+' contrast('+(1+p*.25)+')','Analog Film':'sepia('+p*.46+') saturate('+(1-.43*p)+')',
   'Old Monitor':'grayscale('+p+') drop-shadow(0 0 4px '+o.color+')','Digicam Y2K':'saturate('+(1+p)+') contrast('+(1+p*.32)+')',
   'Frosted Glass':blur+' brightness('+(1+p*.15)+')','Dream Blur':blur+' saturate('+(1+p*.5)+')',
   Bloom:'brightness('+(1+p*.17)+') drop-shadow(0 0 '+(15*p*o.glow)+'px '+o.color+')',
   'Chromatic Aberration':chroma,Prism:chroma,'Night Vision':'grayscale(1) sepia(1) hue-rotate(64deg) saturate('+(1+4*p)+')',
   Thermal:'invert('+p+') hue-rotate(242deg) saturate('+(1+3*p)+')',Infrared:'sepia('+p+') hue-rotate(305deg) contrast('+(1+p)+')',
   Holographic:'hue-rotate('+(o.angle+tm*8)+'deg)',Chrome:'grayscale('+p+') contrast('+(1+p)+')',
   Underwater:'hue-rotate('+(p*34)+'deg) saturate('+(1+.4*p)+')',Halftone:'contrast('+(1+p)+')'
  })[n]||''
 }
 function paint(ts,dt,a,picks,opt,art){
  const o=Studio.config,calm=o.safe||o.reduce||reduced.matches||FocusView.settings.reduce
  const frozen=calm||['lyrics','static'].includes(opt.motion)
  const level=Math.min(opt.limit,Experience.prefs.intensity)
  const gradient=picks.gradients,list=[picks.filters].flat().filter(n=>filters.includes(n)&&art.filters?.[n]?.enabled!==false)
  const key=JSON.stringify([list,list.map(n=>art.filters?.[n]),opt.brightness])
  if(key!==filterKey){filterKey=key;build(list,art);prior=-1e4}
  if(!frozen)clock+=dt*(a.energy*.95+a.bass*.18)*(1+(opt.drop?a.drop:0))
  if(running&&!calm)ft+=dt
  stage.classList.toggle('stillBG',frozen);stage.classList.toggle('stillText',['background','static'].includes(opt.motion))
  const bg=!!gradient
  stage.classList.toggle('colorSurface',bg&&opt.contrast)
  stage.classList.toggle('blendViz',bg)
  stage.classList.toggle('softInk',!!gradient&&opt.shadow)
  canvas.hidden=!bg
  shade.style.opacity=opt.dim
  const editing=preview?.isConnected&&$('options').open
  if(!bg&&!list.length&&opt.brightness===1&&!editing)return
  if(ts-prior<1000/Math.min(o.fps,calm?10:o.quality==='Low'?20:45))return
  prior=ts
  const ratio=Math.min(1,({Low:330,Balanced:540,High:780,Ultra:1100}[o.quality]||540)*opt.res/Math.max(1,innerWidth))
  const resize=c=>{const w=Math.max(1,Math.round(innerWidth*ratio)),h=Math.max(1,Math.round(innerHeight*ratio));if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
  const idle=Object.fromEntries(Object.keys(a).map(k=>[k,0]))
  if(bg||editing){
   const v=G.clean(art.gradient),n=gradient||G.names[0],signal=frozen?idle:Object.fromEntries(Object.entries(a).map(([k,x])=>[k,x*level*v.sense]))
   const fx='brightness('+v.brightness+') contrast('+v.contrast+') saturate('+v.saturation+') blur('+v.blur+'px)'
   if(bg){
    resize(canvas)
    if(old!==n&&old&&!frozen&&opt.transition!=='instant')canvas.animate({opacity:[.32,v.opacity]},{duration:480})
    old=n;canvas.style.filter=fx;canvas.style.opacity=v.opacity;G.draw(g,n,v,signal,frozen?0:clock,meanCover)
   }
   if(editing){preview.style.filter=fx;preview.style.opacity=v.opacity;G.draw(preview.getContext('2d'),n,v,signal,frozen?0:clock,meanCover)}
  }
  const props={stage:opt.brightness<1?['brightness('+opt.brightness+')']:[],lyrics:[],visualizer:[],background:[],cover:[]}
  for(const [n,{o:v,c,id,warp}] of layers){
   const animate=!calm&&opt.motion!=='static'&&!(v.target==='lyrics'&&opt.motion==='background')&&!(v.target!=='lyrics'&&opt.motion==='lyrics')
   const time=animate&&v.motion!=='static'?ft*v.speed:0
   const drive=v.motion==='audio'&&animate?Reactive.clamp((a[v.signal]||0)*v.gain):0
   const p=Reactive.clamp(v.amount*v.opacity*level*(v.motion==='audio'?.35+drive:v.motion==='anim'?.85+.15*Math.sin(time):1))
   if(v.target==='stage'&&n==='Rearview Mirror'&&v.frame){$('verse').style.scale=String(Math.min(.88,v.width,v.height+.12))}
   if(v.flip&&n==='Rearview Mirror')nodes[v.target].style.scale='-1 1'
   if(warp)warp.setAttribute('scale',Math.round(175*v.curve*p*opt.distortion*(1+.12*Math.sin(time))))
   if(lenses.includes(n))props[v.target].push('url(#'+id+')')
   props[v.target].push(styles(n,v,p,time))
   c.hidden=v.target==='lyrics'||v.target==='cover'
   if(!c.hidden){
    resize(c)
    const signature=c.width+'x'+c.height+'@'+p
    if(animate&&v.motion!=='static'||c.dataset.cache!==signature){texture(c,n,v,p,time);c.dataset.cache=signature}
   }
  }
  for(const [target,values] of Object.entries(props))if(nodes[target]&&values.length)nodes[target].style.filter=values.filter(Boolean).join(' ')
 }
 return {filters,gradients:G.names,measure,paint,cleanFilter,defaults,get clock(){return clock},align:n=>{if(Number.isFinite(n))clock=n},setPreview:c=>{preview=c}}
})()

StageArt.settings=(panel,page,ui)=>{
 const {el,btn,group,row,field,repaint,map,open}=ui,t=Experience.t,D=Director,S=StageArt,G=GradientPaint
 const art=D.art,o=D.opt,grad=page==='art',key=grad?'gradients':'filters',c=D.cfg[key]
 const save=()=>D.save(false)
 const change=()=>{save();repaint()}
 const title=el(panel,'div','','prefGroup')
 field(title,t('Animate','Gerakkan'),o,'motion',{both:t('Both','Keduanya'),background:t('Background only','Hanya latar'),lyrics:t('Lyrics only','Hanya lirik'),static:t('Static','Statis')},ui.save)
 field(title,t('Windows audio analysis','Analisis audio Windows'),{mix:Templates.prefs.mix},'mix',null,v=>Templates.configure({mix:v}))
 el(title,'p',t('Includes other sounds on the default device. No recordings.','Suara lain dari perangkat utama dapat ikut terdeteksi. Audio tidak disimpan.'))
 btn(title,'Smart Mix ↗',()=>open('mix',key))
 const options=D.available(key,grad?S.gradients:S.filters)
 const select=row(panel),pick=el(select,'select')
 pick.setAttribute('aria-label',grad?t('Gradient','Gradasi'):'Filter')
 for(const item of options)pick.add(new Option(item,item))
 if(!options.length)return
 if(grad&&options.includes(c.items[0]))pick.value=c.items[0]
 btn(select,grad?t('Use gradient','Pakai gradasi'):t('Add filter','Tambah filter'),()=>{
  c.order=grad?'fixed':'stack';c.fixed=pick.value
  D.select(key,grad?[pick.value]:Array.from(new Set(c.items.concat(pick.value))));repaint()
 })
 btn(select,t('Off','Matikan'),()=>{c.order='off';change()})
 if(grad){
  const v=art.gradient=G.clean(art.gradient)
  const preview=el(panel,'canvas','','artPreview');preview.width=420;preview.height=160;S.setPreview(preview)
  const b=group(panel,t('Gradient editor','Editor gradasi'),true)
  field(b,t('Palette','Palet'),v,'palette',map(Object.keys(G.palettes)),change)
  field(b,t('Shape','Bentuk'),v,'mode',{linear:'Linear',radial:'Radial',conic:'Conic',mesh:'Mesh'})
  field(b,t('Blend','Perpaduan'),v,'blend',map(['screen','source-over','lighter','multiply','overlay']))
  field(b,t('Direction','Arah'),v,'direction',[0,360,1])
  if(v.palette==='Custom Gradient'){
   for(const stop of v.stops){
    const r=row(b);field(r,t('Color','Warna'),stop,'color','color')
    field(r,'%',stop,'at',[0,1,.01])
    if(v.stops.length>2)btn(r,'−',()=>{v.stops.splice(v.stops.indexOf(stop),1);change()})
   }
   if(v.stops.length<10)btn(b,t('+ Color','+ Warna'),()=>{v.stops.push({at:.5,color:'#ffffff'});change()})
  }
  const labels={saturation:t('Saturation','Saturasi'),brightness:t('Brightness','Terang'),contrast:t('Contrast','Kontras'),glow:t('Glow','Pijar'),blur:'Blur',opacity:t('Opacity','Opasitas'),speed:t('Speed','Kecepatan'),movement:t('Movement','Gerak'),sense:t('Sensitivity','Sensitivitas'),bass:'Bass',beat:'Beat'}
  for(const [k,name] of Object.entries(labels))field(b,name,v,k,[0,k==='blur'?22:k==='opacity'?1:2,.05])
  field(b,'Smoothing',o,'smooth',[0,1,.05])
  field(b,t('Drop accent · estimated','Aksen drop · perkiraan'),o,'drop')
  btn(b,'Reset',()=>{delete art.gradient;change()})
  el(panel,'p',t('Save this palette and stack together in Presets.','Simpan palet dan tumpukan filter bersama di Preset.'))
 }else{
  art.filters??={}
  if(c.items.length>D.cap())el(panel,'p',t('Active filters limited by quality','Filter aktif dibatasi kualitas')+' · '+D.cap())
  function move(i,j){if(i<0||j<0||j>=c.items.length||i===j)return;c.items.splice(j,0,c.items.splice(i,1)[0]);change()}
  for(const [i,n] of c.items.entries()){
   if(!options.includes(n))continue
   const v=art.filters[n]={...S.cleanFilter(art.filters[n]),enabled:art.filters[n]?.enabled!==false}
   const b=group(panel,(i+1)+' · '+n,i===0),r=row(b)
   const d=b.parentElement;d.firstChild.draggable=true
   d.ondragstart=e=>e.dataTransfer.setData('application/x-sela-filter',String(i))
   d.ondragover=e=>e.preventDefault()
   d.ondrop=e=>{e.preventDefault();const x=e.dataTransfer.getData('application/x-sela-filter');if(/^\d+$/.test(x))move(+x,i)}
   field(r,t('Enabled','Aktif'),v,'enabled',null,save)
   btn(r,'↑',()=>move(i,i-1));btn(r,'↓',()=>move(i,i+1));btn(r,t('Remove','Hapus'),()=>{c.items.splice(i,1);change()})
   field(b,t('Apply to','Terapkan ke'),v,'target',{stage:t('Stage','Panggung'),lyrics:t('Lyrics','Lirik'),background:t('Background','Latar'),visualizer:'Visualizer',cover:t('Cover · classic','Sampul · klasik')})
   field(b,t('Intensity','Intensitas'),v,'amount',[0,1,.01])
   field(b,t('Opacity','Opasitas'),v,'opacity',[0,1,.01])
   field(b,t('Motion','Gerak'),v,'motion',{static:t('Static','Statis'),anim:t('Animated','Animasi'),audio:t('Audio-reactive','Ikuti musik')},change)
   if(v.motion==='audio'){
    field(b,t('Signal','Sinyal'),v,'signal',map(['bass','sub','mid','treble','energy','peak','amplitude','beat','drop']))
    field(b,t('Sensitivity','Sensitivitas'),v,'gain',[0,3,.05])
   }
   if(v.motion!=='static')field(b,t('Speed','Kecepatan'),v,'speed',[0,3,.05])
   if(n==='Rearview Mirror'){
    for(const [k,label] of Object.entries({side:t('Side mirror','Spion samping'),frame:t('Frame','Bingkai'),flip:t('Flip','Balik'),drops:t('Rain','Hujan')}))field(b,label,v,k,null)
    field(b,t('Width','Lebar'),v,'width',[.4,1,.01]);field(b,t('Height','Tinggi'),v,'height',[.25,1,.01]);field(b,t('Border','Tepi'),v,'border',[0,20,1])
   }
   if(n==='Fisheye')for(const k of ['centerX','centerY'])field(b,k,v,k,[0,1,.01])
   if(/VHS|CCTV|Digicam/.test(n))field(b,t('Indicator','Penanda'),v,'stamp',null)
   if(/Retro|Analog|Grain|Paper|Noise|VHS|CCTV|Digicam/.test(n))field(b,'Grain',v,'grain',[0,1,.01])
   if(/Fisheye|Rearview|Retro TV|Glass|Underwater|Kaleidoscope/.test(n)&&n!=='Frosted Glass')field(b,t('Distortion','Distorsi'),v,'curve',[0,1,.01])
   if(/Blur|Frosted/.test(n))field(b,'Blur',v,'blur',[0,10,.1])
   if(/Bloom|Monitor/.test(n))field(b,t('Color','Warna'),v,'color','color')
   if(n==='Bloom')field(b,'Glow',v,'glow',[0,2,.05])
   if(/Prism|Holographic/.test(n))field(b,t('Angle','Sudut'),v,'angle',[0,360,1])
  }
  btn(panel,t('Reset stack','Atur ulang tumpukan'),()=>{art.filters={};c.items=[];c.order='off';change()})
 }
 btn(panel,t('Save as preset','Simpan sebagai preset'),()=>open('presets'))
}
