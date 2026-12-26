// Only analyse the file the listener has opened. Never request microphone access.
const SelaAudio=(()=>{
 let ctx,node,wave,fft,last=0,avg=0,intervals=[],tap=0,source
 let info={active:false}
 function enable(el){
  try{
   if(!ctx){
    ctx=new AudioContext()
    const input=ctx.createMediaElementSource(el)
    node=ctx.createAnalyser();node.fftSize=8192
    input.connect(node);node.connect(ctx.destination)
    fft=new Uint8Array(node.frequencyBinCount);wave=new Float32Array(node.fftSize)
   }
   ctx.resume().catch(()=>{})
  }catch{info.active=false}
 }
 function reset(){intervals=[];last=avg=tap=0;info={active:false}}
 function measure(el,t){
  if(!node||ctx.state!=='running'||!el.src.startsWith('blob:'))return {active:false}
  if(source!==el.src||t<last||t-last>.5){reset();source=el.src}
  if(el.paused||t===last)return info
  last=t
  node.getByteFrequencyData(fft);node.getFloatTimeDomainData(wave)
  let sq=0,peak=0
  for(let v of wave){sq+=v*v;peak=Math.max(peak,Math.abs(v))}
  let rms=Math.sqrt(sq/wave.length)
  const band=(l,h)=>{
   let start=Math.floor(l*node.fftSize/ctx.sampleRate),end=Math.min(fft.length,Math.ceil(h*node.fftSize/ctx.sampleRate)),s=0
   for(let j=start;j<end;j++)s+=fft[j]
   return s/(end-start)/255
  }
  let bass=band(35,180),mid=band(180,2000),treble=band(2000,10000),power=bass*.6+rms
  let onset=avg>.02&&power>avg*1.24&&rms>.009&&t-tap>.28
  avg=avg*.9+power*.1
  if(onset){
   if(t-tap<1.25&&tap>0){intervals.push(t-tap);if(intervals.length>12)intervals.shift()}else intervals=[]
   tap=t
  }
  if(t-tap>2)intervals=[]
  let bpm=intervals.length>=4?Math.round(60/[...intervals].sort((a,b)=>a-b)[Math.floor(intervals.length/2)]):0
  return info={active:true,rate:ctx.sampleRate,bpm,peak,rms,bass,mid,treble,silent:rms<.004,onset,energy:Math.min(1,3*rms+.4*bass),pulse:tap?Math.max(0,1-4*(t-tap)):0,fft,wave}
 }
 return {enable,measure,reset}
})()
