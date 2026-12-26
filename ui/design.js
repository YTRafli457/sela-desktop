// Scene selection and lyric transforms are deterministic, so the same cue can be sought or projected.
const Design=(()=>{
 const colors={
  bubble:['#ff4da2','#29031a','#4c0828','#fff2fb'],coquette:['#fff1ea','#582432','#98264d','#fff4ee'],petal:['#ffbcce','#56152a','#651939','#ffe5f1'],pop:['#ff508e','#260721','#290522','#ffd1e9'],lilac:['#dbf8ff','#141833','#474170','#fff3fb'],
  bass:['#190826','#ffeeff','#f065fb','#160418'],hard:['#160902','#fffaff','#ff7527','#260c01'],
  electric:['#241ce5','#ffffff','#e9ff55','#17152d'],editorial:['#ffd7eb','#39122c','#a80c50','#fff5fa'],
  cinema:['#0a101a','#fff6dc','#fad598','#291923'],acid:['#170e25','#d1ff49','#b5ff44','#171124'],
  aurora:['#10182f','#effff8','#7ffed7','#0e193e'],brutal:['#ff5926','#100d10','#161214','#fff6e8'],
  dreamy:['#efe3ff','#391d57','#7943ac','#ffffff'],strawberry:['#ffe2ee','#52122d','#ac184e','#fff7fc'],
  cherry:['#ffd4d9','#500a24','#a40b38','#ffffff'],lavender:['#e5ddff','#342258','#48258e','#f8f5ff'],
  blush:['#f9cbba','#5f1836','#8c2041','#fff9ea'],rose:['#280f25','#ffd4eb','#ffa5ce','#350d29'],
  candy:['#ff63bc','#310022','#260b20','#ffb4fd'],peach:['#ffe5ca','#502313','#a33c1f','#fffaff'],
  bratPaper:['#ffffff','#080808','#080808','#ffffff'],bratMono:['#ffffff','#070707','#070707','#ffffff'],
  bratStack:['#f7f7f7','#080808','#080808','#ffffff'],monoDark:['#050505','#fafafa','#ffffff','#070707'],
  brat:['#bcff24','#101306','#141808','#e4ff97'],bratPink:['#ff83d2','#180714','#260615','#ffd2e8'],
  bratBlue:['#9dccff','#0e142a','#171231','#c6ddff'],bratBlack:['#13150f','#c0ff29','#dfff66','#151907'],
  bratCream:['#fff0d3','#12100d','#262417','#fff7dd'],bratPurple:['#c69aff','#130f29','#170c2d','#e4baff'],
  rave:['#090827','#e6fcff','#77fff4','#11162e'],neon:['#10071d','#ffffff','#fd8ce7','#270922'],
  cyber:['#09192b','#ecffb9','#c8ff42','#14210f'],laser:['#18112d','#f5e9ff','#c9a6ff','#1b0b34']
 }
 const video=['ref','electric','editorial','cinema','acid','aurora','brutal','dreamy']
 const themes=['strawberry','rose','lavender','cherry','candy','peach','blush','bubble','coquette','petal','pop','lilac']
 const brat=['brat','bratPink','bratBlack','bratBlue','bratCream','bratPurple','bratDynamic','bratBeat','bratRandom','bratPaper','bratMono','bratStack']
 const dj=['rave','neon','cyber','laser','bass','hard']
 const scenes=[...video,...themes,...brat,...dj,'random']
 const basics=['aura','album','dark','light','rain']
 const backgrounds=[...basics,...scenes]
 function selectionOfBackgrounds(prefs){
  const values=Array.isArray(prefs?.backgrounds)?prefs.backgrounds:[prefs?.theme]
  return [...new Set(values.filter(name=>backgrounds.includes(name)))]
 }
 function backgroundFor(list,index){
  return list.length?list[Math.max(0,index)%list.length]:'aura'
 }
 // Cue numbers (not a timer) keep a custom rotation in sync on seek and on remote screens.
 const styles={marker:'marker',solo:'solo',echo:'echo',paper:'paper',still:'still',
  electric:'solo',editorial:'marker',cinema:'still',acid:'solo',aurora:'marker',brutal:'marker',dreamy:'marker',bratPaper:'bratPaper',bratMono:'bratMono',bratStack:'bratStack'}
 const looks=Object.keys(styles)
 function selection(prefs){
  const values=Array.isArray(prefs?.effects)?prefs.effects:[prefs?.look]
  return [...new Set(values.filter(v=>looks.includes(v)))]
 }
 const schedule=['echo','solo','marker','marker','cinema','electric','paper','editorial','still','acid','aurora','brutal','dreamy']
 function effectFor(effects,index,calm,randomEffect){
  const i=Math.max(0,index)
  const name=effects.length?effects[i%effects.length]:calm?'marker':randomEffect||schedule[i%schedule.length]
  return {name,mode:styles[name],motion:!calm&&styles[name]!==name?name:'plain'}
 }
 const typefaces={'Default':'var(--heading)','Arial Black':'"Arial Black","Segoe UI Black",var(--heading)','DM Sans':'"DM Sans",sans-serif','Space Grotesk':'"Space Grotesk",sans-serif',Georgia:'Georgia,serif',Impact:'Impact,"Arial Black",sans-serif',Consolas:'Consolas,monospace','System':'system-ui,sans-serif','Inter Black':'Inter,"Inter Black",var(--heading)','Montserrat ExtraBold':'Montserrat,"Montserrat ExtraBold",var(--heading)','Poppins Bold':'Poppins,var(--heading)','Playfair Display':'"Playfair Display",Georgia,serif','Bebas Neue':'"Bebas Neue",Impact,sans-serif'}
 const vocal=/^(?:instrumental|bridge|intro|outro|verse|chorus|pre[- ]?chorus|hook|refrain|repeat|music|spoken|guitar|solo|fade|live|feat\b|prod\b|x\d+|ulang|musik|reff|interlude)/i
 function echo(row,prev){
  if(!row)return null
  const full=row[1].trim(),m=/^([^()]*?)\s*\(([^()]{1,84})\)\s*$/.exec(full)
  if(!m)return null
  let main=m[1].trim(),back=m[2].trim()
  if(!/\p{L}/u.test(back)||vocal.test(back)||/[\[\]:]/.test(back))return null
  const repeated=s=>s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu,'').trim()
  const base=main||prev?.[1]?.trim()||''
  const likely=repeated(base).includes(repeated(back))||/^(?:oh+|ah+|yeah|la|hey|ooh+|ha|mm+)\b/i.test(back)||back.split(/\s+/).length>=2
  if(!likely||!base||(!main&&(row[0]-prev[0]>6||/[()]/.test(base))))return null
  let tokens=[],at=row[0]
  if(main&&row[2]?.length){
   for(const [ts,word] of row[2]){
    const clean=word.split('(')[0]
    if(clean.trim())tokens.push([ts,clean])
    if(word.includes('(')){at=ts;break}
   }
  }
  return {row:[row[0],base,tokens],back,at}
 }
 function projectRow(row,slot,count){
  if(!row||count<2)return row
  const text=row[1].trim()
  let parts=text.match(/\S+\s*/gu)||[]
  if(parts.length===1&&/[\u3040-\u30ff\u3400-\u9fff]/u.test(text))parts=SelaTiming.letters(text)
  const left=Math.ceil(parts.length*slot/count),right=Math.ceil(parts.length*(slot+1)/count)
  const tokens=row[2]?.length===parts.length?row[2].slice(left,right):[]
  return [row[0],parts.slice(left,right).join('').trim(),tokens]
 }
 function scene(theme,index,opts,seed){
  const i=Math.max(0,index),random=theme==='random'
  const pick=(items,tag)=>items[Math.floor(SelaTiming.rand(seed+':'+tag+':'+i)*items.length)]
  const family=dj.includes(theme)?'dj':brat.includes(theme)?'brat':themes.includes(theme)?'pastel':theme
  let tone=theme
  if(theme==='bratDynamic')tone=brat[i%6]
  if(theme==='bratBeat')tone='bratBlack'
  if(theme==='bratRandom')tone=pick(brat.slice(0,6),'b')
  if(random)tone=opts.palette?pick([...themes,...video.slice(1)],'p'):'aura'
  const effect=random&&opts.effect?pick(['marker','solo','echo','still','paper'],'e'):null
  const motion=random&&opts.motion?pick(['electric','cinema','aurora','dreamy','brutal'],'m'):family
  const face=random&&opts.font?pick(['DM Sans','Space Grotesk','Georgia','Arial Black'],'f'):'Default'
  return {family,motion,tone,face,effect}
 }
 return {backgrounds,selectionOfBackgrounds,backgroundFor,basics,looks,selection,effectFor,colors,video,themes,brat,dj,scenes,typefaces,echo,projectRow,scene}
})()
if(typeof module!=='undefined')module.exports=Design
