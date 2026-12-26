// Strict data-only reader. Never extract to disk, execute expressions or resolve URLs.
const TemplateIO=(()=>{
 const MiB=1048576, MAX=20*MiB
 const guard=(yes,code='invalid')=>{if(!yes)throw new Error(code)}
 const utf8=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes)
 const crcTable=Uint32Array.from({length:256},(_,n)=>{
  for(let j=0;j<8;j++)n=n&1?0xedb88320^(n>>>1):n>>>1
  return n>>>0
 })
 function checksum(data){
  let n=-1
  for(const b of data)n=(n>>>8)^crcTable[(n^b)&255]
  return (n^-1)>>>0
 }
 async function unzip(bytes){
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
  const u=i=>v.getUint16(i,true),w=i=>v.getUint32(i,true)
  let end=bytes.length-22
  while(end>=Math.max(0,bytes.length-65557)&&w(end)!==0x06054b50)end--
  guard(end>=0&&end+22+u(end+20)===bytes.length&&u(end+4)===0&&u(end+6)===0,'zip')
  const count=u(end+10),directory=w(end+16)
  guard(count>0&&count<=128&&count===u(end+8)&&directory+w(end+12)===end,'limit')
  const files=new Map(),ranges=[]
  let offset=directory,total=0
  for(let i=0;i<count;i++){
   guard(offset+46<=end&&w(offset)===0x02014b50,'zip')
   const flags=u(offset+8),method=u(offset+10),crc=w(offset+16),length=w(offset+20),size=w(offset+24)
   const l=u(offset+28),local=w(offset+42),name=utf8(bytes.subarray(offset+46,offset+46+l))
   offset+=46+l+u(offset+30)+u(offset+32)
   guard(name&&name.length<=160&&!/[\\/\x00-\x1f:]/.test(name)&&name!=='.'&&name!=='..'&&!files.has(name),'path')
   guard(!(flags&1)&&[0,8].includes(method)&&local+30<=directory&&w(local)===0x04034b50&&u(local+6)===flags&&u(local+8)===method,'zip')
   const start=local+30+u(local+26)+u(local+28)
   guard(utf8(bytes.subarray(local+30,local+30+u(local+26)))===name&&start+length<=directory,'zip')
   guard(!ranges.some(([a,b])=>local<b&&start+length>a),'zip')
   ranges.push([local,start+length])
   total+=size
   guard(size<=(name==='scene.json'?3:9)*MiB&&total<=36*MiB&&size<=Math.max(65536,length*220),'limit')
   files.set(name,async()=>{
    const chunk=bytes.subarray(start,start+length)
    let raw=chunk
    if(method===8){
     const rdr=new Blob([chunk]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
     raw=new Uint8Array(size)
     let p=0
     try{
      while(true){
       const {done,value}=await rdr.read()
       if(done)break
       guard(p+value.length<=size,'limit')
       raw.set(value,p);p+=value.length
      }
     }finally{await rdr.cancel().catch(()=>{})}
     guard(p===size,'zip')
    }
    guard(raw.length===size&&checksum(raw)===crc,'crc')
    return raw
   })
  }
  guard(offset===end&&files.has('scene.json'),'scene')
  return files
 }
 function parse(bytes){
  const root=JSON.parse(utf8(bytes).replace(/^\uFEFF/,''))
  guard(root&&typeof root==='object'&&!Array.isArray(root))
  const walk=[[root,1]]
  let count=0
  while(walk.length){
   const [o,d]=walk.pop()
   guard(d<=24&&++count<=30000,'limit')
   const keys=Object.keys(o)
   guard(keys.length<1024&&walk.length+keys.length<=30000,'limit')
   for(const k of keys){
    guard(!['__proto__','prototype','constructor'].includes(k)&&k.length<=128,'invalid')
    if(o[k]&&typeof o[k]==='object')walk.push([o[k],d+1])
   }
  }
  return root
 }
 // Check dimensions before invoking an image decoder. Allow PNG, JPEG and single-frame WebP.
 function dimensions(a){
  const v=new DataView(a.buffer,a.byteOffset,a.byteLength)
  if(a.length>=26&&v.getUint32(0)===0x52494646&&v.getUint32(8)===0x57454250){
   guard(v.getUint32(4,true)===a.length-8,'image')
   let width=0,height=0,ref=null,index=12
   while(index+8<=a.length){
    const type=v.getUint32(index),size=v.getUint32(index+4,true),p=index+8
    guard(size>0&&p+size<=a.length&&type!==0x414e494d&&type!==0x414e4d46,'image')
    if(type===0x56503858){
     guard(!ref&&size===10&&index===12&&(a[p]&2)===0,'image')
     ref=[1+(v.getUint32(p+3,true)>>>8),1+(v.getUint32(p+6,true)>>>8)]
    }else if(type===0x5650384c){
     guard(!width&&size>=5&&a[p]===47,'image')
     const bits=v.getUint32(p+1,true);width=(bits&16383)+1;height=((bits>>>14)&16383)+1
    }else if(type===0x56503820){
     guard(!width&&size>=10&&a[p+3]===157&&a[p+4]===1&&a[p+5]===42,'image')
     width=v.getUint16(p+6,true)&16383;height=v.getUint16(p+8,true)&16383
    }
    index=p+size+(size&1)
   }
   guard(index===a.length&&width&&height&&(!ref||ref[0]===width&&ref[1]===height),'image')
   return [width,height,'image/webp']
  }
  if(a.length>32&&v.getUint32(0)===0x89504e47&&v.getUint32(4)===0x0d0a1a0a&&v.getUint32(12)===0x49484452){
   for(let p=8;p+12<=a.length;){
    const tag=v.getUint32(p+4)
    guard(tag!==0x6163544c,'image')
    if(tag===0x49444154)break
    p+=12+v.getUint32(p)
   }
   return [v.getUint32(16),v.getUint32(20),'image/png']
  }
  if(a[0]===255&&a[1]===216){
   for(let p=2;p+10<a.length;){
    guard(a[p++]===255,'image')
    while(a[p]===255)p++
    const k=a[p++],l=v.getUint16(p)
    guard(l>=2&&k!==218,'image')
    if([192,193,194].includes(k))return [v.getUint16(p+5),v.getUint16(p+3),'image/jpeg']
    p+=l
   }
  }
  throw Error('image')
 }
 async function image(bytes,budget={pixels:0},native=false){
  guard(bytes.length<=9*MiB,'limit')
  const [w,h,mime]=dimensions(bytes)
  guard(w&&h&&Math.max(w,h)<=6000&&w*h<=12000000&&(budget.pixels+=w*h)<=24000000,'limit')
  const blob=new Blob([bytes],{type:mime})
  const bitmap=await createImageBitmap(blob)
  try{
   guard(bitmap.width*bitmap.height===w*h,'image')
   if(native&&Math.max(w,h)<=1920){
    return await new Promise((resolve,reject)=>{
     const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('image'));r.readAsDataURL(blob)
    })
   }
   const c=document.createElement('canvas'),factor=Math.min(1,1920/Math.max(w,h))
   c.width=Math.max(1,Math.round(bitmap.width*factor));c.height=Math.max(1,Math.round(bitmap.height*factor))
   c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height)
   return c.toDataURL(mime,.94)
  }finally{bitmap.close()}
 }
 const kinds=['spectrum','wave','particles','image','cover','fill','text','group','mirror','motion','rgb','blur','logo','lyrics']
 const blends=['source-over','lighter','multiply','screen','overlay','difference']
 const num=(v,d=0,low=0,hi=1)=>Number.isFinite(+v)?Math.max(low,Math.min(hi,+v)):d
 const str=(s,n=72)=>typeof s==='string'?s.replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n):''
 const hex=(s,d)=>typeof s==='string'&&/^#[\da-f]{6}$/i.test(s)?s:d
 const assetId=s=>typeof s==='string'&&/^[A-Za-z0-9_. -]{1,120}$/.test(s)&&!['constructor','prototype','__proto__'].includes(s)
 function layer(kind,o={}){
  guard(kinds.includes(kind),'layer')
  for(const key of ['group','source','mask']){
   if(o[key]!==undefined)guard(Number.isInteger(o[key])&&o[key]>=(key==='group'?0:-1)&&o[key]<24,'link')
  }
  if(o.asset)guard(assetId(o.asset),'path')
  return {kind,locked:!!o.locked,shape:["double","inner","outer","vertical","mirror","quad","polygon","spiral","dual","radial","tunnel","particles","neon","horizontal","oscilloscope"].includes(o.shape)?o.shape:"standard",drive:["energy","mid","treble","beat","sub"].includes(o.drive)?o.drive:"bass",name:str(o.name,60),visible:o.visible!==false,group:Math.floor(num(o.group,0,0,23)),source:Math.floor(num(o.source,-1,-1,23)),mask:Math.floor(num(o.mask,-1,-1,23)),
   asset:assetId(o.asset)?o.asset:'',text:str(o.text,160)||'{TimeCurrent}',size:num(o.size,44,8,220),
   x:num(o.x,.5,-2,3),y:num(o.y,.5,-2,3),ax:num(o.ax,.5),ay:num(o.ay,.5),
   sx:num(o.sx,1,-5,5),sy:num(o.sy,1,-5,5),rotate:num(o.rotate,0,-360,360),opacity:num(o.opacity,1),
   blend:blends.includes(o.blend)?o.blend:'source-over',color:hex(o.color,'#d5baff'),end:hex(o.end,'#72f3ff'),
   angle:num(o.angle,0,0,360),glow:num(o.glow,0,0,36),blur:num(o.blur,0,0,18),speed:num(o.speed,1,0,6),
   zoom:num(o.zoom,0,0,1),gain:num(o.gain,1,0,5),beat:num(o.beat,0,0,2),spin:num(o.spin,0,-180,180),
   shake:num(o.shake,0,0,1),driftX:num(o.driftX,0,-30,30),driftY:num(o.driftY,0,-30,30),
   revealX:num(o.revealX,0,-20,20),revealY:num(o.revealY,0,-20,20),tint:num(o.tint,0,0,1),
   form:['circle','linear','orb','rect'].includes(o.form)?o.form:kind==='spectrum'||kind==='cover'?'circle':'linear',
   fit:['cover','contain','stretch'].includes(o.fit)?o.fit:'cover',gray:!!o.gray,
   style:['line','dots','bars'].includes(o.style)?o.style:'bars',count:Math.round(num(o.count,96,4,512)),
   low:num(o.low,35,0,21999),high:num(o.high,12000,1,22000),linear:num(o.linear,.15),gap:num(o.gap,0,0,.98),
   mirror:!!o.mirror,mirrorY:!!o.mirrorY,reverse:!!o.reverse,repeat:Math.round(num(o.repeat,1,1,6)),
   radius:num(o.radius,.26,.01,.85),height:num(o.height,.19,-1,1),floor:num(o.floor,.007,0,.25),
   width:num(o.width,2,.4,30),smooth:num(o.smooth,.4,0,.97),delay:Math.round(num(o.delay,0,0,8)),
   particleSize:num(o.particleSize,1.9,.1,18),trail:num(o.trail,0,0,10),direction:num(o.direction,0,0,360),
   life:num(o.life,6,.5,40),vertical:!!o.vertical,provider:Math.round(num(o.provider,0,0,7))}
 }
 function graph(layers){
  const groups=new Map([[0,[]]]),used=new Set(),visiting=new Set()
  for(const l of layers){
   if(!groups.has(l.group))groups.set(l.group,[])
   groups.get(l.group).push(l)
  }
  function visit(i){
   guard(!visiting.has(i),'cycle')
   if(used.has(i))return
   guard(groups.has(i),'link')
   visiting.add(i)
   for(const l of groups.get(i))for(const id of [l.source,l.mask])if(id>=0)visit(id)
   visiting.delete(i);used.add(i)
  }
  visit(0)
  const unused=[...groups.keys()].filter(i=>!used.has(i))
  for(const i of unused)visit(i)
  return {groups,unused}
 }
 function clean(d){
  guard(d.schema==='sela.visualizer'&&d.version===1,'version')
  guard(Array.isArray(d.layers)&&d.layers.length>0&&d.layers.length<=96,'limit')
  const layers=d.layers.map(l=>layer(l.kind,l))
  guard(layers.some(l=>l.group===0),'link')
  guard(layers.every(l=>!['group','mirror','motion','rgb','blur'].includes(l.kind)||l.source>=0),'link')
  guard(layers.every(l=>l.kind!=='image'||l.asset),'image')
  guard(layers.every(l=>l.low<l.high),'band')
  graph(layers)
  const ids=new Set(layers.map(l=>l.asset).filter(Boolean))
  const assets={}
  for(const id of ids){
   guard(Object.hasOwn(d.assets??{},id)&&typeof d.assets[id]==='string','image')
   assets[id]=d.assets[id]
  }
  guard(ids.size<=16&&Object.values(assets).reduce((s,a)=>s+a.length,0)<18*MiB,'limit')
  return {schema:'sela.visualizer',version:1,name:str(d.name)||'SELA',author:str(d.author),background:hex(d.background,'#100d20'),
   meta:{origin:str(d.meta?.origin)||'SELA',note:str(d.meta?.note,200)},assets,layers,
   fadeIn:num(d.fadeIn,0,0,30),fadeOut:num(d.fadeOut,0,0,30),fadeColor:hex(d.fadeColor,'#000000'),
   audio:Array.isArray(d.audio)?d.audio.slice(0,8).map(feed):[]}
 }
 function feed(o){
  return {type:str(o.type,20),count:Math.round(num(o.count,96,4,512)),low:num(o.low,30,0,21999),high:num(o.high,16000,1,22000),
   mirror:!!o.mirror,repeat:Math.round(num(o.repeat,1,1,6)),linear:num(o.linear,.1),smooth:num(o.smooth,.45,0,.97),
   gain:num(o.gain,1,0,5),fftSize:num(o.fftSize,2048,128,8192),beatFrom:num(o.beatFrom,0),beatTo:num(o.beatTo,.2)}
 }
 const value=(o,key,d)=>o?.[key]?.v??o?.[key]??d
 const vector=(s,d)=>typeof s==='string'?s.trim().split(/\s+/).map(Number):d
 function color(v,fallback='#ffffff'){
  if(Number.isInteger(v))return ['#'+(v&0xffffff).toString(16).padStart(6,'0'),(v>>>24)/255]
  if(typeof v==='string'&&/^#[\da-f]{6}$/i.test(v))return [v,1]
  const values=vector(v,[])
  if(values.length<3)return [fallback,1]
  const [h,s,l,a]=values.map(v=>num(v))
  const channel=n=>{const k=(n+h*12)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')}
  return ['#'+channel(0)+channel(8)+channel(4),a??1]
 }
 function convert(root,name,warnings){
  guard(root?.objType==='Root'&&Array.isArray(root.compositions),'scene')
  guard(String(root.ver)==='10','version')
  guard(root.compositions.length<=24,'limit')
  const all=root.compositions.flatMap((c,g)=>{
   guard(Array.isArray(c?.elements)&&c.elements.length<=96,'scene')
   return c.elements.map(e=>[g,e])
  })
  guard(all.length<=96,'limit')
  const audio=all.filter(([,e])=>e.objType==='AudioProvider').map(([,e])=>{
   const v=(k,d)=>value(e,k,d)
   return feed({type:v('sampleProvider'),count:v('sampleOutCount'),low:v('lowerHz'),high:v('higherHz'),linear:v('hzLinearFactor'),mirror:v('mirrorSamples'),repeat:v('repeatSamples'),smooth:1-v('smooth',.6)*.75,gain:v('outputMultiplier'),fftSize:2**num(v('fftSize'),11,7,13),beatFrom:v('beatRangeBarFirst'),beatTo:v('beatRangeBarLast')})
  })
  const ref=v=>typeof v==='string'&&/^composition:\d+$/.test(v)?Number(v.split(':')[1]):-1
  const layers=[]
  for(const [g,e] of all){
   const type=e.objType,v=(k,d)=>value(e,k,d)
   if(type==='AudioProvider')continue
   const [x,y]=vector(v('position'),[.5,.5]),[sx,sy]=vector(v('scale'),[1,1]),[ax,ay]=vector(v('alignmentPosition'),[.5,.5])
   const measure=k=>[value(e[k],'measureWhat','Nothing'),value(e[k],'A',0),value(e[k],'B',0)]
   const [movement,dx,dy]=measure('MeasurePos'),[scale,zx,zy]=measure('measureScale'),[rot,speed,boost]=measure('measureRot')
   const asset=v('customImage',''),mask=ref(v('MaskImage')),blend=v('blendMode','Alpha')
   const layerColor=color(v('color',v('Color',v('ColorFrom'))))
   const o={group:g,x,y,ax,ay,sx,sy,visible:!!v('visible',1),name:str(e._name,48)||str(type),rotate:v('rotation'),
    blend:({Alpha:'source-over',PreMulAlpha:'source-over',Add:'lighter',Screen:'screen',Multiply:'multiply'})[blend],
    color:layerColor[0],end:color(v('ColorTo'),layerColor[0])[0],opacity:layerColor[1],mask,
    spin:rot.startsWith('TotalTime')?speed*36:0,beat:rot.includes('Beat')?boost*.12:0,
    shake:movement.includes('Shake')?dx*.1:0,driftX:movement==='TrackPosition'?dx:0,driftY:movement==='TrackPosition'?dy:0,
    zoom:scale.includes('Beat')?zx*.22:0,revealX:scale==='TrackPosition'?zx:0,revealY:scale==='TrackPosition'?zy:0}
   if(!o.blend||blend==='PreMulAlpha')warnings.add('blend')
   if([movement,scale,rot].some(m=>m!=='Nothing')||measure('MeasureColorBlend')[0]!=='Nothing')warnings.add('motion')
   if(v('colorKeyEnabled')||mask!==-1)warnings.add('mask')
   let kind
   if(type==='Bars'||type==='Waveform'){
    const idx=Math.max(0,v('audioProviderIndex',1)-1),a=audio[idx]||feed({})
    const seg=e.Segment1,style=value(e,'Segment1','Bars'),form=v('ShapePath')
    kind=type==='Waveform'||a.type==='Waveform'?'wave':'spectrum'
    const [from,opacity]=color(value(seg,'colorFrom'))
    Object.assign(o,a,{provider:idx,color:from,opacity,end:color(value(seg,'colorTo'),from)[0],
     form:form==='Circle'?'circle':'linear',style:style==='Line'?'line':style==='RoundBars'?'dots':'bars',
     reverse:!!v('flipInput'),radius:value(e.ShapePath,'radius',1)*.5,gap:value(e.ShapePath,'gap'),
     delay:v('reactionDelay'),smooth:Math.min(.94,a.smooth+v('softness',0)/34),floor:v('minHeightScale'),
     height:v('heightScale',1)*value(seg,'barHeightMultiplier',1)*.35,width:1.5+v('softness',0)/5})
    if(v('Segment2','None')!=='None'||!['Circle','HorizontalLine','Line'].includes(form))warnings.add('segment')
    warnings.add('fft')
   }else if(type==='Particles'){
    kind='particles'
    Object.assign(o,{count:Math.min(400,v('CountLimit',128),Math.round(v('lifetime',6)/Math.max(.001,v('spawnTime',.04)))),
     speed:v('Speed',100)/100,life:v('lifetime'),trail:v('trailLength'),particleSize:v('particleScale',1)*v('endSize',5)/6,
     direction:value(e.SpawnArea,'vectorAngle',0),mirror:!!v('mirrorX'),mirrorY:!!v('mirrorY'),beat:measure('MeasureOverallSpeed')[1],glow:3})
    warnings.add('particles')
   }else if(type==='Image'){
    o.gray=String(v('saturation','')).startsWith('Constant 0.0 ')
    o.tint=measure('MeasureColorBlend')[0]==='Beat'?.25:0
    o.form=v('Shape')==='Circle'?'circle':'rect'
    o.fit=v('keepAspectRatioAndCropToFit')?'cover':v('keepAspectRatio',1)?'contain':'stretch'
    if(v('blurEnabled'))o.blur=v('blurRadius',4)
    if(ref(asset)>=0){kind='group';o.source=ref(asset)}
    else if(/^local:/.test(asset)){kind='image';o.asset=asset.slice(6);guard(assetId(o.asset),'path')}
    else if(!asset||/albumart/i.test(asset))kind='cover'
    else if(asset==='internalres:black'||asset==='internalres:white'){kind='fill';o.color=o.end=asset.endsWith('black')?'#000000':'#ffffff'}
    else if(asset.startsWith('internalres:particle')){kind='fill';o.form='orb';warnings.add('sprite')}
    else{kind='fill';o.opacity=.12;warnings.add('asset')}
   }else if(type==='Text'){
    kind='text';o.text=v('text');o.size=v('fontSize');warnings.add('font')
   }else if(['MotionBlurEffect','RgbSplitEffect','MirrorEffect','BlurEffect'].includes(type)){
    kind=({MotionBlurEffect:'motion',RgbSplitEffect:'rgb',MirrorEffect:'mirror',BlurEffect:'blur'})[type]
    o.source=Number(v('sourceCompositionIndex',ref(v('TargetImage',v('targetImage')))))
    o.vertical=v('mirrorMode')==='Vertical'
    o.blur=v('blurRadius',kind==='motion'?2:0)*v('blurMultiplier',1)
    if(kind==='rgb'){o.color=color(v('splitColor0'))[0];o.end=color(v('splitColor1'))[0];o.gain=Math.abs(vector(v('splitAmount'),[0,0.01])[1])*100}
    if(kind==='motion')o.beat=vector(v('blurAmountMultiplier'),[0,.2])[1]
    warnings.add(kind)
   }else{
    warnings.add('unsupported')
    const target=ref(v('TargetImage',v('targetImage')))
    if(target>=0){kind='group';o.source=target}
    else {kind='fill';o.form='orb';o.opacity=.08}
   }
   layers.push(layer(kind,o))
  }
  const first=root.compositions[0]
  return {schema:'sela.visualizer',version:1,name,meta:{origin:'VIZ v10 · '+str(String(root.template??''))},layers,audio,assets:{},
   background:'#080812',fadeIn:value(first,'introFadeDuration'),fadeOut:value(first,'outroFadeDuration'),fadeColor:color(value(first,'introFadeColor'))[0]}
 }
 async function read(file,onProgress=()=>{}){
  guard(file.size>0&&file.size<=MAX,'limit')
  const bytes=new Uint8Array(await file.arrayBuffer()),warnings=new Set(),budget={pixels:0}
  onProgress(.1)
  const zip=bytes[0]===80&&bytes[1]===75?await unzip(bytes):null
  const root=parse(zip?await zip.get('scene.json')():bytes)
  const native=root.schema==='sela.visualizer'
  if(!native)guard(bytes.length<=3*MiB||zip,'limit')
  const doc=native?clean(root):convert(root,file.name.replace(/\.[^.]+$/,''),warnings)
  const ids=[...new Set(doc.layers.map(l=>l.asset).filter(Boolean))]
  guard(ids.length<=16,'limit')
  for(const [i,id] of ids.entries()){
   onProgress(.2+.7*i/ids.length)
   if(native){
    const a=doc.assets[id]
    guard(a.length<=12*MiB+32&&/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(a),'image')
    const data=Uint8Array.from(atob(a.slice(a.indexOf(',')+1)),c=>c.charCodeAt(0))
    guard(a.startsWith('data:'+dimensions(data)[2]+';base64,'),'image')
    doc.assets[id]=await image(data,budget,true)
   }else if(zip?.has(id)){
    doc.assets[id]=await image(await zip.get(id)(),budget)
   }else{
    warnings.add('asset')
    for(const l of doc.layers)if(l.asset===id){l.kind='cover';l.asset=''}
   }
  }
  const result=clean(doc),{groups,unused}=graph(result.layers)
  if(unused.length)warnings.add('unused')
  onProgress(1)
  return {doc:result,report:{type:native?'SELA v1':result.meta.origin,groups:groups.size,unused,warnings:[...warnings],
   skipped:zip?[...zip.keys()].filter(x=>!ids.includes(x)&&x!=='scene.json').length:0}}
 }
 return {read,image,clean,layer,graph,kinds,blends,str,checksum,MAX}
})()
if(typeof module!=='undefined')module.exports=TemplateIO
