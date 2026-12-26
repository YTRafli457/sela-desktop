const invoke=window.__TAURI__?.core?.invoke
let selectedSource='',liveSession=null,controlBusy=false
function connectControls(x){
 liveSession=x
 const caps=x?.controls||{}
 $('play').disabled=!(caps.toggle||(x?.playing?caps.pause:caps.play))
 $('seek').disabled=!(caps.seek&&x?.duration)
 for(const id of ['next','previous'])$(id).hidden=!caps[id]
 for(const id of ['shuffle','repeat']){
  const b=$(id);b.hidden=caps[id]==null
  if(!b.hidden)b.setAttribute('aria-pressed',String(!!caps[id]))
 }
 $('repeat').textContent=['Repeat','Repeat · 1','Repeat · All'][caps.repeat]||'Repeat'
}
async function sendControl(action,value=0){
 const x=liveSession
 if(!invoke||!x||mode!=='win'||controlBusy||window.selaAd)return
 controlBusy=true
 let limit
 try{
  const ok=await Promise.race([invoke('media_control',{source:x.app,title:x.title,action,value}),new Promise(resolve=>{limit=setTimeout(()=>resolve(false),5500)})])
  if(!ok&&liveSession?.app===x.app)throw Error()
 }catch{Experience.notice(Experience.t('The player did not accept that control.','Pemutar tidak menerima perintah ini.'))}
 finally{clearTimeout(limit);controlBusy=false}
}
function initTransport(){
 const source=$('playerSource')
 $('playerLabel').hidden=!invoke
 $('musicBox').addEventListener('beforetoggle',async e=>{
  if(!invoke||e.newState!=='open')return
  try{
   const ids=await invoke('media_sources')
   source.replaceChildren(new Option('Auto',''))
   for(const id of new Set([...(Array.isArray(ids)?ids:[]),selectedSource]))if(id)source.add(new Option(id.split('!').pop(),id))
   source.value=selectedSource
  }catch{source.title='Windows Media Session'}
 })
 source.onchange=()=>{selectedSource=source.value;followWindows()}
 $('previous').onclick=()=>sendControl('previous')
 $('next').onclick=()=>sendControl('next')
 $('shuffle').onclick=()=>sendControl('shuffle',Number(!liveSession?.controls?.shuffle))
 $('repeat').onclick=()=>sendControl('repeat',((liveSession?.controls?.repeat||0)+1)%3)
 $('seek').addEventListener('change',e=>{if(mode==='win')sendControl('seek',+e.target.value)})
 window.addEventListener('keydown',e=>{
  if(mode!=='win'||!e.altKey||e.repeat||document.querySelector('dialog[open]'))return
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   const button=$(e.key==='ArrowRight'?'next':'previous')
   if(!button.hidden){e.preventDefault();button.click()}
  }
 })
}
let albumName='',lastCover=null,coverAfter=0,changedAt=0,oldCover=null,autoTimer,pollTimeout,lookupController
function stopLookup(){
 clearTimeout(autoTimer)
 lookupController?.abort()
}
// Only user-selected timed text stays in memory, keyed to this exact session or file.
const importedLyrics=new Map()
function saveLyrics(lines){
 if(!key||key==='idle'||window.selaAd)return
 importedLyrics.set(key,{lines,duration})
}
function useImportedLyrics(){
 const cached=importedLyrics.get(key)
 if(!cached||cached.duration&&duration&&Math.abs(cached.duration-duration)>2)return false
 stopLookup()
 manualLyrics=true
 render(cached.lines,'LRC • lokal')
 return true
}
async function lookup(automatic=false){
 stopLookup()
 const v=++version,d=duration
 // Never send an unfinished edit from the manual correction dialog.
 const t=(automatic?$('song').textContent:$('titleInput').value).trim()
 const a=(automatic?$('artist').textContent:$('nameInput').value).trim().replace(/ - Topic$/i,'')
 if(!a||!t)return note('Isi judul dan artis di Sinkron.')
 lookupController=new AbortController()
 if(!automatic)importedLyrics.delete(key)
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
   if(lyric.some(row=>row[1]))return render(lyric,'LRCLIB · per baris')
  }catch{if(v!==version||signal.aborted)return}
 }
 if(v===version&&!signal.aborted)note(received?'Belum ada lirik yang cocok. Pilih .lrc di Sinkron.':'LRCLIB tidak tersedia. Coba lagi atau buka .lrc.')
}
const waitingHint='Putar musik di Spotify, YouTube Music, atau pemutar Windows lainnya.'
let pendingReads=0,previousAlbum=''
function queueLyrics(){
 clearTimeout(autoTimer)
 if(manualLyrics||window.selaAd||useImportedLyrics())return
 lookupController?.abort()
 const v=version
 note('Menunggu lirik…')
 autoTimer=setTimeout(()=>{
  if(v===version&&!manualLyrics&&!window.selaAd)lookup(true)
 },650)
}
function receive(x,now){
 const artist=x?.artist?.trim()||''
 const spot=/^spotify$/i.test(artist)
 const generic=/^(iklan|advertisement|ad break)$/i.test(x?.title?.trim()||'')
 window.selaAd=spot||(generic&&(!artist||/^(youtube music|advertisement|iklan)$/i.test(artist))&&!x.album)
 connectControls(window.selaAd?null:x)
 if(!x){
  if(key!=='idle'){
   stopLookup();key='idle';track('Windows','',0);albumName=''
   lastCover=oldCover=null;previousAlbum=''
   window.document?.body.classList.add('waiting')
   note(waitingHint)
  }
  running=false;time=duration=0;coverAfter=0;return
 }
 const next=matcher.identity(x)
 if(next!==key){
  stopLookup();key=next
  window.document?.body.classList.remove('waiting')
  if(lastCover){oldCover=lastCover;previousAlbum=albumName}
  lastCover=null;changedAt=now;coverAfter=0
  track(x.title,x.artist,x.duration);albumName=x.album||'';detectGenre(x.genre)
  // A title alone cannot reliably identify an ad. Stay neutral when metadata is sparse.
  const canLookup=!window.selaAd&&(!!x.artist?.trim()||!/^(iklan|advertisement|dengarkan sekarang|listen now|ad break)$/i.test(x.title))
  if(canLookup)queueLyrics()
  else note('Menunggu lagu berikutnya…')
 }
 duration=x.duration||0;running=!!x.playing;time=Math.max(0,x.position||0);last=performance.now()
 const differentAlbum=previousAlbum&&albumName&&previousAlbum!==albumName
 if(x.cover&&!matcher.stale(x.cover,oldCover,now-changedAt,differentAlbum)){
  lastCover=x.cover
  if(!custom)displayCover(x.cover)
 }
}
async function readSession(wantCover){
 // A timeout cannot cancel a native WinRT call. Leave room for a retry, but cap outstanding calls.
 if(pendingReads>=2)throw Error('Busy')
 let timeout
 const request=Promise.resolve().then(()=>invoke('current_media',{wantCover,source:selectedSource})).finally(()=>pendingReads--)
 pendingReads++
 try{
  return await Promise.race([request,new Promise((_,reject)=>{
   timeout=setTimeout(()=>reject(Error('Timeout')),8000)
  })])
 }finally{clearTimeout(timeout)}
}
async function monitor(id){
 if(id!==epoch||mode!=='win')return
 let delay=500
 try{
  const wantCover=performance.now()>=coverAfter
  const x=await readSession(wantCover)
  if(id!==epoch||mode!=='win')return
  const now=performance.now()
  if(sessionMessage&&key==='idle')note(waitingHint)
  sessionMessage=''
  receive(x,now)
  if(x&&wantCover)coverAfter=now+(now-changedAt<5000?650:shown?6500:1800)
 }catch{
  if(id!==epoch||mode!=='win')return
  // Keep the user's LRC and freeze the local clock until the next valid position.
  running=false;delay=3000;coverAfter=0
  sessionMessage=pendingReads>=2?'Windows masih sibuk. Jika berlanjut, buka ulang SELA.':'Sesi Windows belum terbaca. SELA akan mencoba lagi.'
  if(key==='idle')note(sessionMessage)
 }
 pollTimeout=setTimeout(()=>monitor(id),delay)
}
function followWindows(){
 change('win');$('follow').textContent='Lepas Windows'
 sessionMessage='';receive(null,0);monitor(epoch)
}
function mediaPreferences(){
 const auto=$('autoFollow'),storageKey='sela.media.v1'
 let saved={}
 try{saved=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
 auto.checked=saved.auto!==false
 function save(){
  try{
   localStorage.setItem(storageKey,JSON.stringify({auto:auto.checked}))
   $('prefError').hidden=true
  }catch{
   $('prefError').hidden=false
   $('prefError').textContent='Pilihan hanya berlaku sampai SELA ditutup.'
  }
 }
 auto.onchange=save
 if(!invoke){
  for(const id of ['follow','startOption','sessionInfo','pin','mini'])$(id).hidden=true
  return
 }
 $('follow').onclick=()=>{
  if(mode==='win'){change('demo');showDemo()}
  else followWindows()
 }
 if(auto.checked)followWindows()
}
if(typeof document!=='undefined'&&!Number.isInteger(window.__SELA_OUTPUT)){
 mediaPreferences()
 if(typeof window.addEventListener==='function')initTransport()
}
for(let name of ['pin','mini']){
 $(name).onclick=async()=>{
  let enabled=$(name).getAttribute('aria-pressed')!=='true'
  try{await invoke(name,{enabled});$(name).setAttribute('aria-pressed',String(enabled))
  if(name==='mini')document.body.classList.toggle('mini',enabled)
  }catch{alert('Pengaturan jendela gagal. Keluar dari layar penuh dan coba lagi.')}
 }
}
