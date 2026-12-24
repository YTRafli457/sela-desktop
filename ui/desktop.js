const invoke=window.__TAURI__?.core?.invoke
let albumName='',lastCover=null,coverAfter=0,changedAt=0,oldCover=null,autoTimer,pollTimeout,lookupController
function stopLookup(){
 clearTimeout(autoTimer)
 lookupController?.abort()
}
async function lookup(){
 stopLookup()
 const v=++version, t=$('titleInput').value.trim(), a=$('nameInput').value.trim().replace(/ - Topic$/i,''), d=duration
 if(!a||!t)return note('Isi judul dan artis di Sinkron.')
 lookupController=new AbortController()
 const signal=lookupController.signal
 const queries=[['search',{track_name:matcher.tidy(t),artist_name:a}],['search',{q:matcher.tidy(t)+' '+a}]]
 if(albumName&&d)queries.unshift(['get',{track_name:t,artist_name:a,album_name:albumName,duration:Math.round(d)}])
 note('Mencari lirik…')
 let received=false
 for(const [endpoint,params] of queries){
  try{
   if(v!==version||signal.aborted)return
   const r=await fetch('https://lrclib.net/api/'+endpoint+'?'+new URLSearchParams(params),{signal:AbortSignal.any([signal,AbortSignal.timeout(6500)])})
   if(r.status===429)break
   if(!r.ok)continue
   let result=await r.json()
   if(v!==version||signal.aborted)return
   received=true
   let hit=matcher.choose(Array.isArray(result)?result:[result],t,a,d,albumName)
   let lyric=parse(hit?.syncedLyrics||'')
   if(lyric.length)return render(lyric,'LRCLIB · per baris')
  }catch{if(v!==version||signal.aborted)return}
 }
 if(v===version&&!signal.aborted)note(received?'Belum ada lirik yang cocok. Pilih .lrc di Sinkron.':'LRCLIB tidak tersedia. Coba lagi atau buka .lrc.')
}
function queueLyrics(){
 clearTimeout(autoTimer)
 const v=version
 if(mode==='win'&&!$('online').checked){note('Buka Sinkron untuk memilih lirik.');return}
 autoTimer=setTimeout(()=>{if(v===version)lookup()},650)
}
function receive(x,now){
 if(!x){
  if(key!=='idle'){stopLookup();key='idle';track('Windows','',0);note('Putar lagu di aplikasi musik.');lastCover=null}
  running=false;time=duration=0;coverAfter=0;return
 }
 const next=matcher.identity(x)
 if(next!==key){
  stopLookup();key=next;oldCover=lastCover;lastCover=null;changedAt=now;coverAfter=0
  track(x.title,x.artist,x.duration);albumName=x.album||'';detectGenre(x.genre)
  $('offset').value='0';$('offset').oninput()
  if(/^(iklan|advertisement|dengarkan sekarang|listen now|ad break)$/i.test(x.title))note('Jeda iklan')
  else queueLyrics()
 }
 duration=x.duration||0;running=!!x.playing;time=Math.max(0,x.position||0);last=performance.now()
 if(x.cover&&!matcher.stale(x.cover,oldCover,now-changedAt)){
  lastCover=x.cover
  if(!custom)displayCover(x.cover)
 }
}
async function monitor(id){
 if(id!==epoch||mode!=='win')return
 let delay=500
 try{
  let now=performance.now(),wantCover=now>=coverAfter
  let x=await Promise.race([invoke('current_media',{wantCover}),new Promise((_,reject)=>setTimeout(()=>reject(Error('Timeout')),8000))])
  if(id!==epoch)return
  receive(x,performance.now())
  if(wantCover)coverAfter=performance.now()+(now-changedAt<5000?650:shown?6500:1800)
 }catch(e){
  if(id!==epoch)return
  receive(null,0);note('Sesi Windows tidak terbaca. Coba putar lagu lagi.');delay=3000
  if(e.message==='Timeout'){note('Windows belum merespons. Tekan Ikuti Windows untuk mencoba lagi.');return}
 }
 pollTimeout=setTimeout(()=>monitor(id),delay)
}
$('follow').onclick=()=>{
 if(mode==='win'){location.reload();return}
 $('confirmWin').showModal()
}
$('startWin').onclick=()=>{
 $('confirmWin').close();change('win');$('follow').textContent='Lepas Windows'
 coverAfter=0;receive(null,0);monitor(epoch)
}
for(let name of ['pin','mini']){
 $(name).onclick=async()=>{
  let enabled=$(name).getAttribute('aria-pressed')!=='true'
  try{await invoke(name,{enabled});$(name).setAttribute('aria-pressed',String(enabled))
  if(name==='mini')document.body.classList.toggle('mini',enabled)
  }catch{alert('Pengaturan jendela gagal. Keluar dari layar penuh dan coba lagi.')}
 }
}
