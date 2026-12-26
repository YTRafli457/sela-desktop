'use strict'
const $=id=>document.getElementById(id)
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value}
const hide=(id,flag)=>{$(id).hidden=flag}
const prefs=localStorage
const hasAccess=()=>!!last?.access
const network=()=>$('online').checked
const isAd=()=>track?.artist?.trim().toLowerCase()==='spotify'
const names={'com.spotify.music':'Spotify','com.google.android.apps.youtube.music':'YouTube Music'}
let last=null,track=null,key='',lines=[],origin='',message='',demo=false,stamp=0,revision=0,pending=null
let offset=0,shown='',timer,importing=null
const example={app:'demo',title:'Demo tanpa suara',artist:'Rafli Studio',duration:24000,position:0,playing:true,speed:1}
const sample=[[0,'Langit mulai ungu'],[4,'Lampu kota menyala'],[8,'Ada jeda di antara kita'],[12,'Biar malam berjalan pelan'],[16,'Kita punya waktu'],[20,'Menunggu pagi datang']]
function setTheme(value){
 document.body.dataset.theme=value
 for(const b of document.querySelectorAll('button[data-theme]'))b.setAttribute('aria-pressed',String(b.dataset.theme===value))
 prefs.theme=value
}
for(const b of $('themes').children)b.onclick=()=>setTheme(b.dataset.theme)
setTheme(prefs.theme||'aura')
function shift(v){
 offset=Math.max(-20,Math.min(20,Number(v)||0))
 $('shift').value=offset
 text('reset',(offset>0?'+':'')+(offset/10).toFixed(1).replace('.',',')+' dtk')
 prefs.shift=offset
}
shift(prefs.shift)
$('shift').oninput=e=>{shift(e.target.value);paint()}
$('reset').onclick=()=>{shift(0);paint()}
$('online').checked=prefs.online==='yes'
function controls(){
 $('file').disabled=!track||demo
 $('retry').disabled=!track||demo||!network()||!track.artist||isAd()
 text('retry',origin==='local'?'Pakai LRCLIB':'Cari ulang')
 text('access',hasAccess()?'Kelola akses pemutar':'Hubungkan pemutar')
}
function openSheet(permission){
 hide('scrim',false);hide('permission',!permission);hide('prefs',permission)
 text('sheetTitle',permission?'Hubungkan pemutar':'Pengaturan')
 text('fileHint',!track||demo?'Putar lagu di pemutar untuk membuka lirik lokal.':'File .lrc berlaku untuk lagu ini sampai lagu berganti.')
 controls()
 $('sheet').scrollTop=0
}
window.closeSheet=()=>{if($('scrim').hidden)return false;hide('scrim',true);return true}
$('settings').onclick=()=>openSheet(false)
$('close').onclick=window.closeSheet
$('scrim').onclick=e=>{if(e.target===$('scrim'))window.closeSheet()}
$('connect').onclick=$('access').onclick=()=>openSheet(true)
$('grant').onclick=()=>{window.closeSheet();Sela.settings()}
function content(list,source,msg=''){
 lines=list;origin=source;message=msg;shown='';controls();paint()
}
function lookup(){
 const id=++revision
 clearTimeout(timer)
 if(!track||demo)return
 if(isAd())return content([],'','Jeda dari pemutar')
 if(!network())return content([],'','Buka file .lrc atau aktifkan LRCLIB di Pengaturan.')
 if(!track.artist)return content([],'','Nama artis tidak tersedia. Buka file .lrc.')
 content([],'','Mencari lirik…')
 timer=setTimeout(()=>{if(id===revision&&network())Sela.lookup(id,track.title,track.artist)},420)
}
$('online').onchange=()=>{
 prefs.online=network()?'yes':'no'
 if(origin!=='local')lookup()
 controls()
}
$('retry').onclick=()=>{lookup();window.closeSheet()}
$('file').onclick=()=>{
 importing={id:++revision,key};clearTimeout(timer)
 Sela.open(revision)
}
function parse(raw){
 if(typeof raw!=='string'||raw.length>262144||raw.split('\n').some(line=>line.length>2048))return []
 const a=SelaTiming.lrc(raw)
 return a.length<=5000&&a.some(x=>x[1])?a:[]
}
window.response=({id,type,text:payload})=>{
 if(id!==revision)return
 if(type==='remote'||type==='network'){
  if(!network()||!track||demo||origin==='local')return
  try{
   const matches=JSON.parse(payload)
   const selected=matcher.choose(matches,track.title,track.artist,track.duration/1000,track.album)
   const a=parse(selected?.syncedLyrics)
   if(a.length)return content(a,'LRCLIB')
   content([],'','Lirik sinkron belum ditemukan. Coba file .lrc.')
  }catch{content([],'','LRCLIB belum terhubung. Coba lagi di Pengaturan.')}
  return
 }
 if(!importing||importing.key!==key)return
 importing=null
 const a=type==='local'?parse(payload):[]
 if(a.length){content(a,'local');window.closeSheet()}
 else{
  if(!lines.length)lookup()
  if(type!=='cancel')text('fileHint','Gunakan .lrc UTF-8 bertanda waktu, maksimal 256 KB.')
 }
}
function apply(data){
 const next=data?.title?matcher.identity(data):''
 if(next!==key){
  key=next;revision++;clearTimeout(timer);importing=null
  lines=[];origin='';message='';shown=''
  text('fileHint','')
 }
 const changed=!track||matcher.identity(track)!==next
 track=next?data:null
 stamp=performance.now()
 hide('welcome',!!track);hide('stage',!track);hide('signature',!!track);hide('player',!track)
 hide('stop',!demo)
 if(!track){
  text('heading',hasAccess()?'Menunggu musik':'Putar musikmu.')
  text('hint',hasAccess()?'Putar lagu di Spotify lalu kembali ke SELA Lyrics.':'Hubungkan Spotify atau pemutar lain untuk melihat lirik mengikuti lagumu.')
  hide('connect',hasAccess());controls();return
 }
 text('pulse',track.playing?'▮╻▮':'Ⅱ')
 text('song',track.title)
 const player=names[track.app]||(/echo/i.test(track.app)?'Echo':'Pemutar')
 text('artist',[track.artist,demo?'':player].filter(Boolean).join(' · '))
 if(changed){
  if(demo)content(sample,'Demo')
  else lookup()
 }
 paint()
}
window.session=data=>{
 last=data
 if(!demo)apply(data)
}
$('sample').onclick=()=>{demo=true;apply(example)}
$('stop').onclick=()=>{demo=false;apply(last)}
function clock(ms){return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')}
function paint(){
 if(!track)return
 const duration=track.duration
 let pos=track.position
 const known=pos>=0
 if(known&&track.playing)pos+=(performance.now()-stamp)*track.speed
 if(demo)pos%=duration
 else if(duration>0)pos=Math.min(duration,pos)
 hide('progress',!known||!duration)
 if(duration>0&&known)$('progress').value=pos*100/duration
 text('clock',known?clock(pos)+(duration?' / '+clock(duration):''):'—')
 text('source',origin==='local'?'File .lrc':origin||'SELA Lyrics')
 const i=SelaTiming.locate(lines,SelaTiming.adjust(pos/1000,offset/10))
 const current=!known?'Pemutar tidak membagikan posisi lagu.':message||(lines[i]?.[1]||'♪')
 if(shown===i+'|'+current)return
 shown=i+'|'+current
 const status=!!message||!known
 $('stage').classList.toggle('status',status)
 text('prev',status?'':lines[i-1]?.[1]||'')
 text('line',current);text('next',status?'':lines[i+1]?.[1]||'')
 $('line').classList.remove('rise');void $('line').offsetWidth;$('line').classList.add('rise')
 document.querySelector('main').scrollTop=Math.max(0,$('line').offsetTop-$('line').offsetHeight/2-innerHeight/2)
}
apply(null)
setInterval(()=>{if(!document.hidden&&track?.playing)paint()},80)
