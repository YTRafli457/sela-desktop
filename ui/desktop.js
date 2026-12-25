const invoke=window.__TAURI__?.core?.invoke
let albumName='',lastCover=null,coverAfter=0,changedAt=0,oldCover=null,autoTimer,pollTimeout,lookupController
function stopLookup(){
 clearTimeout(autoTimer)
 lookupController?.abort()
}
async function lookup(automatic=false){
 stopLookup()
 const v=++version, t=$('titleInput').value.trim(), a=$('nameInput').value.trim().replace(/ - Topic$/i,''), d=duration
 if(!a||!t)return note('Isi judul dan artis di Sinkron.')
 lookupController=new AbortController()
 automaticSearch=automatic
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
const offlineHint='Aktifkan pencarian lirik di Musik atau buka file .lrc di Sinkron lirik.'
const waitingHint='Putar musik di Spotify, YouTube Music, atau pemutar Windows lainnya.'
let automaticSearch=false,sessionMessage='',pendingReads=0,previousAlbum='',canLookup=false
function queueLyrics(){
 clearTimeout(autoTimer)
 if(manualLyrics)return
 const v=version
 if(!$('online').checked){note(offlineHint);return}
 note('Menunggu lirik…')
 autoTimer=setTimeout(()=>{
  if(v===version&&$('online').checked&&!manualLyrics)lookup(true)
 },650)
}
function receive(x,now){
 if(!x){
  if(key!=='idle'){
   stopLookup();key='idle';track('Windows','',0);albumName=''
   lastCover=oldCover=null;previousAlbum='';canLookup=false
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
  canLookup=!!x.artist?.trim()||!/^(iklan|advertisement|dengarkan sekarang|listen now|ad break)$/i.test(x.title)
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
 const request=Promise.resolve().then(()=>invoke('current_media',{wantCover})).finally(()=>pendingReads--)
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
 const auto=$('autoFollow'),online=$('online'),storageKey='sela.media.v1'
 let saved={}
 try{saved=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
 auto.checked=saved.auto!==false
 online.checked=saved.online===true
 function save(){
  try{
   localStorage.setItem(storageKey,JSON.stringify({auto:auto.checked,online:online.checked}))
   $('prefError').hidden=true
  }catch{
   $('prefError').hidden=false
   $('prefError').textContent='Pilihan hanya berlaku sampai SELA ditutup.'
  }
 }
 auto.onchange=save
 online.onchange=()=>{
  save()
  if(!online.checked){
   clearTimeout(autoTimer)
   if(automaticSearch)lookupController?.abort()
   if(!manualLyrics&&lyricKind==='status'&&(mode==='win'&&canLookup||mode==='local'&&!stream))note(offlineHint)
  }else if(!manualLyrics&&lyricKind==='status'&&(mode==='win'&&canLookup||mode==='local'&&!stream&&duration)){
   queueLyrics()
  }
 }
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
if(typeof document!=='undefined')mediaPreferences()
for(let name of ['pin','mini']){
 $(name).onclick=async()=>{
  let enabled=$(name).getAttribute('aria-pressed')!=='true'
  try{await invoke(name,{enabled});$(name).setAttribute('aria-pressed',String(enabled))
  if(name==='mini')document.body.classList.toggle('mini',enabled)
  }catch{alert('Pengaturan jendela gagal. Keluar dari layar penuh dan coba lagi.')}
 }
}
