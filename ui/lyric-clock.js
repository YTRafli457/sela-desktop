// One signed shift shared by all lyric renderers. Playback time is never changed.
const LyricClock=(()=>{
 const key='sela.lyricShift.v1',source=$('offset'),mounts=[...document.querySelectorAll('.clockMount')]
 const format=v=>Math.abs(v).toFixed(1).replace('.',',')
 const title=v=>Experience.prefs.lang==='en'?(!v?'On time':Math.abs(v).toFixed(1)+' s '+(v>0?'earlier':'later')):!v?'Tepat waktu':format(v)+' dtk lebih '+(v>0?'awal':'lambat')
 function set(seconds){
  const v=SelaTiming.normalizeShift(seconds)
  source.value=String(v)
  if(!Number.isInteger(window.__SELA_OUTPUT))try{localStorage.setItem(key,source.value)}catch{}
  for(const root of mounts){
   const f=root.querySelector('input')
   f.value=v
   f.setAttribute('aria-valuetext',title(v))
   f.style.setProperty('--from',Math.min(50,50+v*25)+'%')
   f.style.setProperty('--to',Math.max(50,50+v*25)+'%')
   root.querySelector('output').textContent=title(v)
   root.querySelector('button').disabled=v===0
  }
  $('timeMenu').toggleAttribute('data-shift',v!==0)
  $('timeMenu').title=Experience.t('Lyric timing · ','Waktu lirik · ')+title(v)
 }
 for(const mount of mounts){
  mount.innerHTML='<div class="clockHead"><strong>Waktu lirik</strong><button type="button">Reset</button></div><output aria-live="polite"></output><div class="rail"><input type="range" min="-2" max="2" step="0.1" value="0" aria-label="Waktu lirik"></div><div class="scale"><span>−2 dtk</span><b>0</b><span>+2 dtk</span></div><div class="directions"><span>Lebih lambat</span><span>Lebih awal</span></div>'
  mount.querySelector('input').oninput=e=>set(Number(e.target.value))
  mount.querySelector('button').onclick=()=>set(0)
 }
 let value=0
 try{
  const saved=localStorage.getItem(key)
  if(saved!==null)value=Number(saved)
  else value=JSON.parse(localStorage.getItem('sela.studio')||'{}').current?.manual||0
 }catch{}
 set(value)
 return {set}
})()
