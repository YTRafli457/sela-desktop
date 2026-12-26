
const $=id=>document.getElementById(id);let audioEl=$('audio');const ctx=$('artwork').getContext('2d')
const cover=ctx.canvas
let generation=0,custom=false,shown=false,colors=['#15122e','#4c3985','#d5c5ff']
let meanCover=null,acceptedCover=null, pendingCover=null, requestNo=0
function refreshPoster(){
 if($('preview').open)drawPoster()
}
function syncInfo(){
 let t=$('titleInput').value.trim(),a=$('nameInput').value.trim()
 if(t)$('song').textContent=t
 $('artist').textContent=a
 refreshPoster()
}
function resetArtwork(){
 meanCover=acceptedCover=pendingCover=null;requestNo++

 generation++;custom=shown=false
 colors=['#15122e','#4c3985','#d5c5ff']
 document.body.removeAttribute('style')
 cover.setAttribute('aria-label','Ilustrasi pengganti sampul')
}
function palette(bytes){
 let groups=new Map()
 for(let i=0;i<bytes.length;i+=4){
  let c=Array.from(bytes.slice(i,i+3)),k=c.map(v=>v>>5).join('')
  let bucket=groups.get(k)||{n:0,sum:[0,0,0]}
  bucket.n++;c.forEach((v,j)=>bucket.sum[j]+=v);groups.set(k,bucket)
 }
 let ranked=[...groups.values()].map(({n,sum})=>{
  let c=sum.map(v=>v/n),sat=Math.max(...c)-Math.min(...c)
  return {c,score:Math.sqrt(n)*(20+sat)}
 }).sort((a,b)=>b.score-a.score)
 let a=ranked[0].c,b=ranked.find(x=>Math.hypot(...x.c.map((v,j)=>v-a[j]))>82)?.c||a
 const rgb=(c,f,s)=>'rgb('+c.map(v=>Math.round(v*f+s)).join(',')+')'
 return [rgb(b,.16,7),rgb(a,.41,13),rgb(a,.35,165)]
}
async function displayCover(src,manual=false){
 if(!src||(!manual&&(custom||src===pendingCover)))return
 if(!manual&&src===acceptedCover){if(pendingCover){pendingCover=null;requestNo++}return}
 const ticket=++requestNo;pendingCover=src
 let id=generation,im=new Image(),url=typeof src==='string'?src:URL.createObjectURL(src)
 try{
 im.src=url;await im.decode()
 if(ticket!==requestNo||id!==generation||(!manual&&custom))return
 let size=Math.min(im.width,im.height)
 if(!size)throw Error()
 ctx.fillStyle='#161616';ctx.fillRect(0,0,700,700)
 ctx.drawImage(im,(im.width-size)/2,(im.height-size)/2,size,size,0,0,700,700)
 let temp=document.createElement('canvas');temp.width=temp.height=48
 let c=temp.getContext('2d');c.drawImage(cover,0,0,48,48)
 let pixels=c.getImageData(0,0,48,48).data
 colors=palette(pixels)
 meanCover=window.FocusPalette?.average(pixels)
 let [dark,hue,accent]=colors
 document.body.style.setProperty('--album',accent);document.body.style.setProperty('--glow',hue)
 acceptedCover=src;custom=manual;shown=true;refreshPoster();cover.setAttribute('aria-label','Sampul '+$('song').textContent)
 }catch{if(manual)alert('Gambar tidak bisa dibaca. Pilih JPG, PNG atau WebP.')}
 finally{if(ticket===requestNo)pendingCover=null;if(typeof src!=='string')URL.revokeObjectURL(url)}
}
function id3(b){
 let result={},read=(i,sync)=>b.slice(i,i+4).reduce((n,v)=>n*(sync?128:256)+v,0)
 if(b[0]!==73||b[1]!==68||b[2]!==51||![3,4].includes(b[3]))return result
 let v4=b[3]===4,i=10,end=Math.min(b.length,10+read(6,true))
 if(b[5]&64)i+=read(10,v4)+(v4?0:4)
 while(i+10<=end){
 let tag=String.fromCharCode(...b.slice(i,i+4)),n=read(i+4,v4);i+=10
 if(!n||i+n>end)break
 let frame=b.subarray(i,i+n);i+=n
 if(tag==='TALB'||tag==='TIT2'||tag==='TPE1'||tag==='TCON'){
 let enc=['windows-1252','utf-16le','utf-16be','utf-8'][frame[0]]
 if(enc)result[tag]=new TextDecoder(frame[0]===1&&frame[1]===254?'utf-16be':enc).decode(frame.subarray(1)).split('\0')[0].trim()
 }
 if(tag==='APIC'){
 let p=frame.indexOf(0,1)+1;if(p<2)continue
 let front=frame[p++]===3,step=[1,2].includes(frame[0])?2:1
 while(p<frame.length&&(frame[p]||(step===2&&frame[p+1])))p+=step
 p+=step
 if(p<frame.length&&(front||!result.img))result.img=new Blob([frame.subarray(p)])
 }
 }
 return result
}
async function localArt(f){
 let id=generation
 try{
 let meta=id3(new Uint8Array(await f.slice(0,12582912).arrayBuffer()))
 if(id!==generation)return
 if(meta.TALB)albumName=meta.TALB;if(meta.TCON)detectGenre(meta.TCON);if(meta.TIT2)$('song').textContent=$('titleInput').value=meta.TIT2
 if(meta.TPE1)$('artist').textContent=$('nameInput').value=meta.TPE1
 if((meta.TIT2||meta.TPE1)&&duration&&!manualLyrics)queueLyrics()
 refreshPoster();displayCover(meta.img)
 }catch{}
}
$('picture').onchange=e=>{let f=e.target.files[0];if(f){displayCover(f,true);$('modal').close()}e.target.value=''}
$('poster').onclick=()=>{drawPoster();$('preview').showModal()}
function drawPoster(){
 let page=document.createElement('canvas');page.width=1080;page.height=1350
 let g=page.getContext('2d'),bg=g.createLinearGradient(0,0,650,1350)
 bg.addColorStop(0,colors[1]);bg.addColorStop(1,colors[0]);g.fillStyle=bg;g.fillRect(0,0,1080,1350)
 g.fillStyle=colors[2];g.font='600 26px system-ui';g.fillText('S E L A     /     R U A N G   L I R I K',75,76)
 colors.forEach((col,i)=>{g.fillStyle=col;g.beginPath();g.arc(895+i*46,65,17,0,7);g.fill()})
 g.drawImage(cover,75,122,930,930)
 g.fillStyle='white';g.font='bold 83px system-ui';g.fillText($('song').textContent,75,1170,930)
 g.fillStyle=colors[2];g.font='45px system-ui';g.fillText($('artist').textContent,75,1256,930)
 let a=$('save');a.download='Sela - '+$('song').textContent+'.png';$('proof').src=a.href=page.toDataURL()
 $('posterInfo').textContent=$('song').textContent+' · '+(custom?'Sampul pilihan':shown?'Sampul lagu':'Ilustrasi sementara · sampul belum tersedia')
}

function art(n){resetArtwork();
let g=ctx.createLinearGradient(0,0,0,640);['#32297e','#7869d6','#f7a4b3','#ffd1a0'].forEach((c,i)=>g.addColorStop(i/3,c));ctx.fillStyle=g;ctx.fillRect(0,0,700,700)
ctx.fillStyle='#fff0c9';ctx.beginPath();ctx.arc(406,319,139,0,7);ctx.fill()
for(let j=0;j<7;j++){ctx.fillStyle=['#bd7fb4','#975fa6','#753d96','#562f84','#3b2368','#231949','#141432'][j];ctx.beginPath();ctx.moveTo(0,700);for(let x=0;x<=700;x++)ctx.lineTo(x,390+44*j+55*Math.sin(x/140+j*2+n)+13*Math.sin(x/49+j)+4*Math.sin(x/14+j));ctx.lineTo(700,700);ctx.fill()}
for(let i=0;i<95000;i++){ctx.fillStyle=Math.random()<.5?'#ffffff15':'#0001';ctx.fillRect(Math.random()*700,Math.random()*700,1.6,1.6)}
}
let mode='demo',time=0,duration=32,running=false,last=performance.now(),rows=[],idx=-2,version=0,key='',objectURL,epoch=0
let motion=false, detected='', timeline=[], cue=0
const styles={
 Pop:['#ffb1d8','#ffe397','#bcf2ff','bounce','slide','pop'],
 Rock:['#ff937f','#ffda76','#fff3df','shake','slam','shake'],
 EDM:['#78ffe2','#ccabff','#a2dbff','slam','pop','shake'],
 'Hip-hop':['#caff85','#ffa275','#fff5bb','slide','slam','pop'],
 Ballad:['#ffcebf','#dfcbff','#cfe4ff','float','fade','float'],
 Jazz:['#e6c18e','#a4e1ce','#ffeac3','float','slide','fade']
}
function genreOf(tag){
 let s=String(tag||'').trim(),num=s.match(/^\(?(\d+)\)?$/)?.[1]
 if(num)s=({0:'blues',4:'disco',5:'funk',7:'hip hop',8:'jazz',9:'metal',12:'other',13:'pop',15:'rap',17:'rock',18:'techno',26:'ambient',32:'classical',35:'house',52:'electronic',116:'ballad'})[num]||''
 if(/hip.?hop|rap\b|trap\b/i.test(s))return 'Hip-hop'
 if(/rock|metal|punk|grunge/i.test(s))return 'Rock'
 if(/edm|dance|electro|house|techno|trance|dubstep|disco/i.test(s))return 'EDM'
 if(/jazz|funk|blues|swing/i.test(s))return 'Jazz'
 if(/ballad|balada|acoustic|ambient|lo.?fi|classical|folk|r&b|chill/i.test(s))return 'Ballad'
 return /pop/i.test(s)?'Pop':''
}
function activeGenre(){return $('genre').value||detected||'Pop'}
function detectGenre(tag){
 detected=genreOf(tag)
 $('genre').options[0].textContent='Auto · '+(detected||'Pop (default)')
 idx=-2
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function switchView(next){
 motion=next;if(!next){timeline=[];$('stage').replaceChildren()}
 $('classic').setAttribute('aria-pressed',String(!motion))
 $('kinetic').setAttribute('aria-pressed',String(motion))
 $('screen').classList.toggle('moving',motion)
 $('motionControls').hidden=!motion
 $('stage').hidden=!motion
 $('lines').hidden=motion
 idx=-2;update()
}
$('classic').onclick=()=>switchView(false)
$('kinetic').onclick=()=>switchView(true)
for(let id of ['genre','unit','paint'])$(id).onchange=()=>{idx=-2;update()}
reduced.onchange=()=>{idx=-2;update()}
const poses={
 shake:['translateY(32%) rotate(-5deg)','translateY(-13%) rotate(3deg)','translateY(9%)','translateY(-5%)','none'],
 bounce:['translateY(63%) scale(.72)','translateY(-12%) scale(1.05)','none'],
 slam:['scale(1.45) rotate(6deg)','scale(.91)','none'],
 slide:['translateX(-45%) skew(-10deg)','translateX(5%)','none'],
 pop:['scale(.45) rotate(-9deg)','scale(1.1)','none'],
 float:['translateY(40%)','none'],fade:['translateY(-16%)','none']
}
function compose(i){
 const stage=$('stage')
 timeline=[];stage.replaceChildren()
 if(i<0){stage.textContent='···';return}
 const [start,str]=rows[i];cue=start
 const ms=Math.max(80,1000*((rows[i+1]?.[0]??(duration>start?Math.min(duration,start+4):start+4))-start))
 const genre=activeGenre(),style=styles[genre],soft=genre==='Ballad'||genre==='Jazz'
 let seed=(Math.imul(i+1,7919)+Math.floor(start*1000)+str.length*433)>>>0
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const unit=$('unit').value,kind=unit==='mix'?['word','letter','line'][Math.floor(rand()*3)]:unit
 const box=document.createElement('div');box.className='phrase';box.setAttribute('aria-label',str)
 box.style.textAlign=['left','center','right'][Math.floor(rand()*3)]
 box.style.fontWeight=soft?'600':'900'
 box.style.fontFamily=soft?'DM Sans, sans-serif':'Space Grotesk, sans-serif'
 stage.append(box)
 let parts=[]
 const split=globalThis.Intl?.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
 for(let word of str.trim().split(/\s+/)){
  const block=document.createElement('span');block.className='word';box.append(block,document.createTextNode(' '))
  const letters=kind==='letter'&&str.length<180?(split?Array.from(split.segment(word),o=>o.segment):Array.from(word)):[word]
  for(let piece of letters){
   let el=document.createElement('span');el.textContent=piece;el.className='piece';block.append(el);parts.push(el)
  }
 }
 let size=Math.min(stage.clientHeight*.20,stage.clientWidth*(.105+rand()*.035))
 box.style.fontSize=size+'px'
 while((box.scrollHeight>stage.clientHeight*.72||box.scrollWidth>stage.clientWidth*.9)&&size>10){size*=.90;box.style.fontSize=size+'px'}
 box.style.top=(stage.clientHeight-box.offsetHeight)*(.18+.64*rand())+'px'
 box.style.left=(stage.clientWidth-box.offsetWidth)*(.1+.8*rand())+'px'
 let color=$('paint').value
 let hue=Math.floor(rand()*360)
 let fx=style[3+Math.floor(rand()*3)]
 parts.forEach((el,j)=>{
  el.style.color=color==='art'?'var(--album,var(--tint))':color==='random'?'hsl('+((hue+Math.floor(rand()*5)*44)%360)+' 92% 82%)':style[Math.floor(rand()*3)]
  if(reduced.matches)return
  let effect=kind==='word'?style[3+Math.floor(rand()*3)]:fx
  let delay=kind==='line'?0:ms*.68*j/parts.length
  let length=Math.min(ms*.27,soft?730:genre==='EDM'?245:390)
  const anim=el.animate([{opacity:0},{opacity:1,offset:.47},{opacity:1}],{duration:length,delay,fill:'both'})
  const move=el.animate(poses[effect].map(transform=>({transform})),{duration:length,delay,fill:'both',easing:'ease-out'})
  for(const a of [anim,move]){a.pause();timeline.push(a)}
 })
}
function tickMotion(){
 let t=Math.max(running?0:150,(lyricTime()-cue)*1000)
 for(let a of timeline)a.currentTime=t
}

let lyricKind='status',manualLyrics=false,sessionMessage=''
function track(t,a,d){manualLyrics=false;detectGenre("");$('song').textContent=$('titleInput').value=t;$('artist').textContent=$('nameInput').value=a;duration=d||0;art(t.length);refreshPoster();time=0;version++}
function render(data,label,kind='lyrics'){lyricKind=kind;rows=data;idx=-2;$('badge').textContent=label;$('lines').replaceChildren(...data.map(([ts,s])=>{let p=document.createElement('p');p.textContent=s;p.onclick=()=>jump(ts-Number($('offset').value));return p}));update()}
function lyricTime(){return SelaTiming.adjust(time,Number($('offset').value))}
function update(){let i=SelaTiming.locate(rows,lyricTime());if(motion&&lyricKind!=='status'){if(i!==idx){idx=i;compose(i)}tickMotion();return}
if(i===idx)return;idx=i;if(motion){timeline=[];$('stage').textContent=rows[0]?.[1]||'';return}let list=$('lines');Array.from(list.children).forEach((p,k)=>p.classList.toggle('on',k===i));let p=list.children[Math.max(0,i)];if(p)list.style.transform='translateY(-'+(p.offsetTop+p.offsetHeight/2)+'px)'}
function parse(s){return SelaTiming.lrc(s)}
function note(s){render([[0,window.SelaLanguage?.translate(s)??s]],'Sela','status')}
function show(src){$('sources').hidden=!src;$('settings').hidden=src;$('modal').showModal()}
$('source').onclick=()=>show(true);$('sync').onclick=()=>show(false);$('search').onclick=()=>{syncInfo();$('modal').close();manualLyrics=false;lookup()}

async function importLyrics(file){
 // Claim priority before reading the file, even if a network response arrives this frame.
 stopLookup()
 const v=++version,wasLocal=manualLyrics&&lyricKind==='lyrics'
 manualLyrics=true
 let error='File lirik tidak terbaca. Coba pilih file lain.'
 try{
  const parsed=parse(await file.text())
  if(v!==version)return
  if(parsed.some(row=>row[1])){
   saveLyrics(parsed)
   render(parsed,'LRC • lokal')
   return
  }
  error='File tidak memiliki lirik dengan waktu per baris.'
 }catch{if(v!==version)return}
 manualLyrics=wasLocal
 if(lyricKind==='lyrics'){
  Experience.notice(window.SelaLanguage?.translate(error)??error)
 }else if(!window.selaAd&&((mode==='win'&&key!=='idle')||(mode==='local'&&!stream))){
  Experience.notice(window.SelaLanguage?.translate(error)??error)
  queueLyrics()
 }else note(error)
}
$('lrc').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 e.target.value=''
 $('modal').close()
 await importLyrics(file)
}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('go').onclick=()=>{try{let u=new URL($('url').value);if(u.protocol==='https:'&&['open.spotify.com','youtu.be','youtube.com','www.youtube.com','music.youtube.com','music.apple.com'].includes(u.hostname)){window.open(u.href,'_blank','noopener,noreferrer');$('modal').close();return}}catch{}$('error').textContent='Periksa link musik kamu.'}
const fileAudio=audioEl,netAudio=new Audio()
function change(m){connectControls(null);window.selaAd=false;document.body.classList.toggle('waiting',false);stopLookup();clearTimeout(pollTimeout);albumName='';$('follow').textContent='Ikuti Windows';stream=null;$('credit').hidden=true;epoch++;version++;audioEl.pause();audioEl.onloadedmetadata=null;audioEl.onerror=null;audioEl.removeAttribute('src');audioEl.load();audioEl=fileAudio;SelaAudio.reset();running=false;mode=m;$('play').disabled=$('seek').disabled=m==='win';$('modal').close();key=''}
$('file').onchange=e=>{
 const files=Array.from(e.target.files)
 e.target.value=''
 if(!files.length)return
 const lyrics=files.filter(f=>/\.lrc$/i.test(f.name))
 const audio=files.filter(f=>!lyrics.includes(f))
 if(files.length===1&&lyrics.length){$('modal').close();return importLyrics(lyrics[0])}
 if(audio.length!==1||lyrics.length>1){
  Experience.notice(Experience.t('Choose one audio file and optionally one .lrc.','Pilih satu audio dan, jika ada, satu file .lrc.'))
  return
 }
 const f=audio[0]
 change('local');SelaAudio.enable(fileAudio)
 if(objectURL)URL.revokeObjectURL(objectURL)
 const parts=f.name.replace(/\.[^.]+$/,'').split(' - '),a=parts.length>1?parts.shift():''
 key=JSON.stringify(['file',f.name,f.size,f.lastModified])
 track(parts.join(' - '),a,0)
 localArt(f);note('Membaca audio…')
 if(lyrics.length)importLyrics(lyrics[0])
 audioEl.onloadedmetadata=()=>{duration=audioEl.duration;if(!manualLyrics)queueLyrics()}
 audioEl.onerror=()=>note('Format audio tidak didukung.')
 audioEl.src=objectURL=URL.createObjectURL(f)
 audioEl.play().catch(()=>{})
}
function jump(t){if(mode==='win')return;time=Math.max(0,Math.min(duration,t));if(mode==='local')audioEl.currentTime=time}
$('seek').oninput=e=>jump(+e.target.value)
$('play').onclick=()=>{if(mode==='win'){sendControl(running?'pause':'play');return}if(mode==='local'){if(audioEl.paused)audioEl.play().catch(()=>note('Audio gagal diputar.'));else audioEl.pause()}else if(mode==='demo'){if(time>=duration)time=0;running=!running;last=performance.now()}}
function clock(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function frame(ts){if(mode==='local'){if(Number.isFinite(audioEl.duration))duration=audioEl.duration;time=audioEl.currentTime;running=!audioEl.paused}else if(running){time+=Math.max(0,ts-last)/1000;if(duration&&time>=duration){running=false;time=duration}}last=ts;if(document.body.classList.contains('inShow')){requestAnimationFrame(frame);return}if(window.FocusView?.enabled)window.FocusView.tick(ts);else {if(typeof Experience!=='undefined')Experience.ready();update();$('seek').style.setProperty('--progress',(duration?100*time/duration:0)+'%')};if(mode!=='win'||!$('seek').matches(':active')){$('seek').max=duration;$('seek').value=time;}$('now').textContent=clock(time);$('end').textContent=clock(duration);$('play').textContent=running?'Ⅱ':'▶';const caption={demo:'Demo visual • tanpa audio',local:stream?'Streaming · Commons':'Audio lokal',win:sessionMessage||(mode==='win'&&liveSession?.app)||'Kontrol dari Windows',spotify:'Spotify · hanya baca'}[mode];const translated=window.SelaLanguage?.translate(caption)??caption;if($('status').textContent!==translated)$('status').textContent=translated;requestAnimationFrame(frame)}
onresize=()=>idx=-2
function showDemo(){track('Selepas Senja','Sela Studio',32);render(['Di ujung jalan','Langit pelan memudar','Kota menyalakan lampu','Kita masih di sini','Menyimpan warna sore','Di balik kaca kereta','Sampai malam tiba','Dan kita pulang'].map((s,i)=>[4*i,s]),'Pratinjau • teks contoh');time=10.2}
showDemo();requestAnimationFrame(frame)
const tracks=[{"file": "Erik Satie - gymnopedies - la 1 ere. lent et douloureux.ogg", "title": "Gymnopédie No. 1", "artist": "Erik Satie", "url": "https://upload.wikimedia.org/wikipedia/commons/9/90/Erik_Satie_-_gymnopedies_-_la_1_ere._lent_et_douloureux.ogg"}, {"file": "Chopin Nocturne No. 2 in E Flat Major, Op. 9.ogg", "title": "Nocturne Op. 9 No. 2", "artist": "Frédéric Chopin", "url": "https://upload.wikimedia.org/wikipedia/commons/0/04/Chopin_Nocturne_No._2_in_E_Flat_Major%2C_Op._9.ogg"}, {"file": "Bach, Goldberg Variations, Aria (Musopen version).ogg", "title": "Goldberg Variations · Aria", "artist": "J. S. Bach", "url": "https://upload.wikimedia.org/wikipedia/commons/a/af/Bach%2C_Goldberg_Variations%2C_Aria_%28Musopen_version%29.ogg"}, {"file": "Chopin - Nocturne-op-55-no-2.ogg", "title": "Nocturne Op. 55 No. 2", "artist": "Frédéric Chopin", "url": "https://upload.wikimedia.org/wikipedia/commons/8/8f/Chopin_-_Nocturne-op-55-no-2.ogg"}, {"file": "Johann Sebastian Bach - partita no. 3 in e major, bwv 1006 - 1. preludio.ogg", "title": "Partita No. 3 · Preludio", "artist": "J. S. Bach", "url": "https://upload.wikimedia.org/wikipedia/commons/9/97/Johann_Sebastian_Bach_-_partita_no._3_in_e_major%2C_bwv_1006_-_1._preludio.ogg"}, {"file": "Chopin - Mazurka-op-50-no-1.ogg", "title": "Mazurka Op. 50 No. 1", "artist": "Frédéric Chopin", "url": "https://upload.wikimedia.org/wikipedia/commons/1/1b/Chopin_-_Mazurka-op-50-no-1.ogg"}, {"file": "Chopin - Nocturne-op-55-no-1.ogg", "title": "Nocturne Op. 55 No. 1", "artist": "Frédéric Chopin", "url": "https://upload.wikimedia.org/wikipedia/commons/2/2f/Chopin_-_Nocturne-op-55-no-1.ogg"}]
let favorites=new Map(),onlyFav=false,stream=null,searchNo=0
try{favorites=new Map(JSON.parse(localStorage.getItem('sela.favs')||'[]'))}catch{}
function sourceURL(song){return 'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(song.file)}
function paintResults(items,info=''){
 const list=$('results');list.replaceChildren()
 $('resultMsg').textContent=info||items.length+' rekaman · Wikimedia Commons'
 for(const song of items){
 const row=document.createElement('div'),play=document.createElement('button'),star=document.createElement('button'),sub=document.createElement('small'),src=document.createElement('a')
 play.textContent='▶  '+song.title;sub.textContent=song.artist;play.append(sub);play.onclick=()=>listen(song)
 star.textContent=favorites.has(song.file)?'♥':'♡';star.setAttribute('aria-label','Favorit '+song.title);star.setAttribute('aria-pressed',favorites.has(song.file))
 star.onclick=()=>{
 if(favorites.has(song.file))favorites.delete(song.file);else favorites.set(song.file,song)
 try{localStorage.setItem('sela.favs',JSON.stringify([...favorites]))}catch{$('resultMsg').textContent='Favorit hanya tersimpan selama halaman terbuka.'}
 if(onlyFav)filterList();else{star.textContent=favorites.has(song.file)?'♥':'♡';star.setAttribute('aria-pressed',favorites.has(song.file))}
 }
 src.href=sourceURL(song);src.target='_blank';src.rel='noopener noreferrer';src.textContent='↗';src.setAttribute('aria-label','Sumber '+song.title)
 row.append(play,star,src);list.append(row)
 }
}
const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
function filterList(){
 searchNo++
 let q=clean($('query').value)
 let found=(onlyFav?[...favorites.values()]:tracks).filter(s=>clean(s.title+' '+s.artist+' '+s.file).includes(q))
 paintResults(found,found.length?'':onlyFav?'Tidak ada favorit yang cocok.':'Coba tombol Cari untuk menelusuri Wikimedia Commons.')
}
$('browse').onclick=()=>{filterList();$('library').showModal();$('query').focus()}
$('query').oninput=filterList
$('favorites').onclick=()=>{onlyFav=!onlyFav;$('favorites').setAttribute('aria-pressed',onlyFav);filterList()}
$('find').onsubmit=async e=>{
 e.preventDefault()
 const q=$('query').value.trim().replace(/[^\p{L}\p{N} ]/gu,' ').trim()
 if(onlyFav||!q)return filterList()
 const id=++searchNo
 const matches=tracks.filter(s=>clean(s.title+' '+s.artist+' '+s.file).includes(clean(q)))
 paintResults(matches,'Mencari rekaman domain publik…')
 try{
 let query=new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',generator:'search',gsrnamespace:'6',gsrsearch:q+' filetype:audio',gsrlimit:'35',prop:'imageinfo',iiprop:'url|mime|extmetadata',iiextmetadatafilter:'LicenseShortName|Copyrighted'})
 let response=await fetch('https://commons.wikimedia.org/w/api.php?'+query,{signal:AbortSignal.timeout(11000)})
 if(!response.ok)throw Error()
 let data=await response.json();if(data.error)throw Error()
 if(id!==searchNo)return
 for(let page of data.query?.pages||[]){
 let i=page.imageinfo?.[0],meta=i?.extmetadata,file=page.title.slice(5)
 if(!/^(CC0|CC0 1.0|Public domain)$/i.test(meta?.LicenseShortName?.value||'')||meta?.Copyrighted?.value==='True'||!/^audio\//.test(i.mime)||!i.url.startsWith('https://upload.wikimedia.org/wikipedia/commons/')||matches.some(t=>t.file===file))continue
 matches.push({file,url:i.url,title:file.replace(/\.[^.]+$/,''),artist:meta.LicenseShortName.value+' · Commons'})
 }
 paintResults(matches,matches.length?'':'Tidak ditemukan rekaman bebas yang sesuai. Coba judul lain atau buka file lokal.')
 }catch{if(id===searchNo)paintResults(matches,'Pencarian online tidak tersedia. Hapus kata kunci untuk daftar pilihan.')}
}
function listen(song){
 if(!/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//.test(song.url))return
 change('local');audioEl=netAudio;stream=song;$('library').close()
 if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}
 track(song.title,song.artist,0);detectGenre('classical')
 $('credit').href=sourceURL(song);$('credit').hidden=false
 note('Memuat rekaman…')
 const v=version
 audioEl.onloadedmetadata=()=>{
 duration=Number.isFinite(audioEl.duration)?audioEl.duration:0
 if(v!==version)return
 const phrases=[song.title,song.artist,'Sela','♪']
 render(Array.from({length:Math.max(1,Math.min(600,Math.ceil(duration/7)))},(_,i)=>[i*7,phrases[i%4]]),'Info rekaman · tanpa lirik','info')
 }
 audioEl.onerror=()=>note('Rekaman gagal dimuat. Coba rekaman lain atau buka sumbernya.')
 audioEl.src=song.url
 audioEl.play().catch(e=>{if(stream===song&&e.name==='NotAllowedError')note('Tekan putar untuk mulai.')})
}

for(const b of document.querySelectorAll('[data-action]')){
 b.onclick=()=>{
  const a=b.dataset.action
  if(a==='close')b.closest('dialog').close()
  else if(a==='reload'){change('demo');showDemo()}
  else $(a).click()
 }
}
