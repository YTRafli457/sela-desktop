// Keep only the current draw, short cooldown histories and a counter per domain.
const SmartMix=(()=>{
 const groups=['effects','backgrounds','themes','gradients','filters','templates','fonts']
 const orders=['off','fixed','sequential','random','smart','weighted','combo']
 const clocks=['line','word','section','song','beat','interval','manual']
 const limit=(v,min,max,d=min)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):d
 const weight=(c,k)=>limit(c.weights?.[k],0,100,50)
 const clean=a=>Array.isArray(a)?Array.from(new Set(a.filter(x=>typeof x==='string'&&x.length<100))).slice(0,512):[]
 function config(name,c={}){
  const order=[...orders,...(name==='filters'?['stack','mix']:[])].includes(c.order)?c.order:['effects','backgrounds'].includes(name)?'sequential':'off'
  return {order,clock:clocks.includes(c.clock)?c.clock:'line',interval:limit(c.interval,1,3600,10),anti:c.anti!==false,cool:Math.trunc(limit(c.cool,0,50)),items:clean(c.items),hidden:clean(c.hidden),stars:clean(c.stars),weights:Object.fromEntries(clean(Object.keys(c.weights||{})).map(x=>[x,weight(c,x)])),fixed:typeof c.fixed==='string'?c.fixed:''}
 }
 const pool=(c,list=c.items)=>c.order==='off'?[]:list.filter(k=>!c.hidden.includes(k)&&weight(c,k)>0)
 function hash(key){
  let n=2166136261
  for(const ch of key)n=Math.imul(n^ch.charCodeAt(0),16777619)
  n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15;n=Math.imul(n,0x846ca68b)
  return (n^(n>>>16))>>>0
 }
 const rand=k=>hash(k)/4294967296
 const gcd=(a,b)=>b?gcd(b,a%b):a
 // Mixed-radix traversal. A coprime step is a bijection, even for non-power-of-two lengths.
 function deck(length,seed,turn){
  if(length<2)return 0
  let step=1+Math.floor(rand(seed+'stride')*(length-1))
  while(gcd(step,length)!==1)step++
  const start=Math.floor(rand(seed+'start')*length)
  return length<5e7?(start+step*(turn%length))%length:Number((BigInt(start)+BigInt(step)*BigInt(turn%length))%BigInt(length))
 }
 function draw(c,options,history,key){
  let list=options,block=Math.min(Math.max(c.cool,Number(c.anti)),options.length-1)
  if(block>0)list=options.filter(k=>!history.slice(-block).includes(k))
  const w=id=>c.order==='weighted'?weight(c,id):1
  let v=rand(key)*list.reduce((s,id)=>s+w(id),0)
  return list.find(id=>(v-=w(id))<0)??list.at(-1)
 }
 function create(seed){
  const states=new Map()
  function state(k,key,token){
   let s=states.get(k)
   if(!s||key!==s.key){s={key,n:-1,h:[]};states.set(k,s)}
   if(s.token!==token){s.token=token;s.n++;s.changed=true}else s.changed=false
   return s
  }
  function run(settings,times,cap=6,minimum=1,maximum=3){
   const result={},bundles=new Map()
   for(const cat of groups){
    const c=settings[cat],list=pool(c),token=String(times[cat]),key=JSON.stringify([cat,c.order,c.clock,list,c.anti,c.cool,c.weights,cap,minimum,maximum])
    if(!list.length){result[cat]=null;continue}
    if(c.order==='fixed'){result[cat]=list.includes(c.fixed)?c.fixed:list[0];continue}
    if(c.order==='stack'){result[cat]=list.slice(0,cap);continue}
    if(c.order==='combo'){
     const id=c.clock+(c.clock==='interval'?c.interval:'')
     if(!bundles.has(id))bundles.set(id,[])
     bundles.get(id).push({cat,list,token})
     continue
    }
    const s=state(cat,key,token)
    if(s.changed){
     const keySeed=seed+cat+key
     if(c.order==='sequential')s.pick=list[Number.isInteger(times[cat])?Math.abs(times[cat])%list.length:s.n%list.length]
     else if(c.order==='smart'){
      const k=s.n%list.length
      if(!k){
       s.deck=list.slice()
       for(let i=list.length-1;i>0;i--){const j=Math.floor(rand(keySeed+s.n+'-'+i)*(i+1));[s.deck[i],s.deck[j]]=[s.deck[j],s.deck[i]]}
      }
      const block=Math.min(list.length-1,Math.max(c.cool,Number(c.anti)))
      const index=block&&s.deck.findIndex(id=>!s.h.slice(-block).includes(id))
      s.pick=s.deck.splice(Math.max(0,index),1)[0]
     }else if(c.order==='mix'){
      const max=Math.min(list.length,cap,maximum),min=Math.min(minimum,max)
      const n=min+Math.floor(rand(keySeed+'count'+s.n)*(max-min+1)),left=list.slice(),picks=[]
      for(let j=0;j<n;j++){
       const pick=draw(c,left,s.h,keySeed+s.n+'/'+j)
       picks.push(pick);left.splice(left.indexOf(pick),1)
      }
      s.pick=picks
     }else s.pick=draw(c,list,s.h,keySeed+s.n)
     s.h=s.h.concat(s.pick).slice(-50)
    }
    result[cat]=s.pick
   }
   for(const [id,group] of bundles){
    const key=JSON.stringify(group.map(g=>[g.cat,g.list]))
    const s=state('bundle'+id,key,JSON.stringify(group.map(g=>g.token)))
    const total=group.reduce((acc,g)=>acc*g.list.length,1)
    let n=deck(total,seed+key,s.n)
    for(const {cat,list} of group){result[cat]=list[n%list.length];n=Math.floor(n/list.length)}
   }
   return result
  }
  return {run}
 }
 return {groups,config,orders,clocks,pool,weight,create,limit,deck,clean}
})()
if(typeof module!=='undefined')module.exports=SmartMix
