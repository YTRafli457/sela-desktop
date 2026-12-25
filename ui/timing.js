const SelaTiming=(()=>{
 const stamp=(m,s)=>Number(m)*60+Number(s)
 function lrc(txt){
  const offset=Number(txt.match(/\[offset:([+-]?\d+)\]/i)?.[1]||0)/1000,out=[]
  for(const line of txt.split(/\r?\n/)){
   const stamps=[...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)]
   let raw=line.replace(/\[.*?\]/g,'').trim(),plain=raw.replace(/<\d+:\d+(?:\.\d+)?>/g,'').trim()
   // Preserve timed rests, including [instrumental], instead of extending the last line.
   if(!stamps.length)continue
   if(!plain&&!/^\s*(?:\[\d+:\d+(?:\.\d+)?\]\s*)+(?:\[instrumental\])?\s*$/i.test(line))continue
   for(const m of stamps){
    let start=stamp(m[1],m[2])-offset
    const tags=[...raw.matchAll(/<(\d+):(\d+(?:\.\d+)?)>/g)]
    const tokens=[]
    if(tags.length&&tags[0].index)tokens.push([start,raw.slice(0,tags[0].index)])
    tags.forEach((a,i)=>{
     let part=raw.slice(a.index+a[0].length,tags[i+1]?.index)
     if(part.trim())tokens.push([Math.round((stamp(a[1],a[2])+start-stamp(stamps[0][1],stamps[0][2]))*1000)/1000,part])
    })
    out.push([start,plain,tokens])
   }
  }
  return out.sort((a,b)=>a[0]-b[0])
 }
 const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
 const letters=s=>graphemes?Array.from(graphemes.segment(s),e=>e.segment):Array.from(s)
 function words(row,end,bpm){
  if(row[2]?.length)return row[2]
  let chunks=row[1].match(/\S+\s*/gu)||[]
  if(chunks.length===1&&/[\u3040-\u30ff\u3400-\u9fff]/u.test(row[1]))chunks=letters(row[1])
  let weights=chunks.map(w=>Math.sqrt(letters(w.trim()).length)+(/[.,!?…。，！]$/u.test(w.trim())?1.2:0))
  let span=Math.min(end-row[0],Math.max(1.6,chunks.length*(bpm?90/bpm:.85)))
  const total=weights.reduce((a,b)=>a+b,0)
  let cursor=row[0]
  return chunks.map((w,i)=>{const at=cursor;cursor+=Math.max(.05,span)*weights[i]/total;return [at,w]})
 }
 function locate(list,t){
  let lo=0,hi=list.length
  while(lo<hi){let m=(lo+hi)>>1;if(list[m][0]<=t)lo=m+1;else hi=m}
  return lo-1
 }
 function rand(key){
  let n=2166136261
  for(const c of String(key))n=Math.imul(n^c.codePointAt(0),16777619)
  n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15
  return (n>>>0)/4294967296
 }
 function pick(list,key,history=[],weight={}){
  if(!list.length)return ''
  let pool=list.filter(x=>!history.slice(-Math.min(2,list.length-1)).includes(x))
  if(!pool.length)pool=list
  let sum=pool.reduce((s,x)=>s+(weight[x]||1),0)*rand(key)
  return pool.find(x=>(sum-=weight[x]||1)<0)??pool[0]
 }
 function normalizeShift(v){return Number.isFinite(v)?Math.max(-20,Math.min(20,Math.round(v*10)))/10:0}
 function adjust(t,v){return (t*1000+Math.round(normalizeShift(v)*1000))/1000}
 return {lrc,words,locate,pick,rand,letters,normalizeShift,adjust}
})()
if(typeof module!=='undefined')module.exports=SelaTiming
