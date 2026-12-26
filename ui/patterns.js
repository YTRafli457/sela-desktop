// Native, editable scenes. No third-party images or templates are shipped here.
const Patterns=(()=>{
 const list=[
 ['Neon Circle','circle','69fdf1','a267fb','100e28'],
 ['Bass Reactor','double','ff8653','ffe4a3','260b15'],
 ['Cyber Rave','polygon','00fdeb','ec29ac','181033'],
 ['Pink Rave','inner','ff5599','ffcadf','320925'],
 ['Minimal Wave','wave','f4f7ff','97abd8','141620'],
 ['Cosmic Pulse','spiral','c1afff','557bff','090827'],
 ['Hardstyle Reactor','quad','fff691','ff4214','140813'],
 ['Aurora Flow','dual','74ffbe','9f8aff','081333'],
 ['Retro Audio','mirror','ff8362','ffef86','311b2e'],
 ['SELA Signature','outer','e0cafd','9875ed','151128'],
 ['Immersive Hybrid','linear','98eee8','fdadcf','121c37'],
 ['Midnight Spectrum','vertical','689dfd','ba96f2','0a122d'],
 ['Gentle','line','bab9de','99d8df','181827']]
 const names=Object.fromEntries(list.map(([n],i)=>['built-'+i,n]))
 function scene(id){
  if(!Object.hasOwn(names,id))return null
  const i=Number(id.slice(6)),[name,shape,c,e,b]=list[i],color='#'+c,end='#'+e,background='#'+b
  const l=TemplateIO.layer,wave=['wave','dual','line'].includes(shape),flat=wave||['linear','mirror','vertical'].includes(shape)
  const layers=[l('fill',{form:'orb',color,end:background,opacity:i===12?.15:.43,sx:1.9,sy:1.9,zoom:.12,x:i%2?.34:.66,y:.36})]
  if([0,2,3,5,6,7,11].includes(i))layers.push(l('particles',{color,end,count:90+i*5,speed:.52,trail:1.2,particleSize:2,life:13,opacity:.66}))
  layers.push(l(wave?'wave':'spectrum',{color,end,shape,form:flat?'linear':'circle',style:wave?'line':i===5?'dots':'bars',count:wave?260:i===8?62:144,angle:i*26,mirror:!wave,
   glow:i===12?0:6,zoom:i===1?.14:.04,height:wave?.38:i===3?.12:.155,radius:i===3?.39:.29,width:i===8?5:2.1,y:i===10?.82:.5,sx:flat?.9:1,spin:[2,5].includes(i)?3:0,shake:i===6?.16:0}))
  if(!flat&&i!==5)layers.push(l(i===9?'logo':'cover',{form:'circle',color:'#ffffff',sx:.44,sy:.44,zoom:.1}))
  return TemplateIO.clean({schema:'sela.visualizer',name,version:1,author:'Rafli Studio',background,layers})
 }
 return {names,scene}
})()
if(typeof module!=='undefined')module.exports=Patterns
