// Translate interface strings only. Never traverse lyrics, media metadata or user preset names.
window.SelaLanguage=(()=>{
 const en={
 'Pemutar':'Player','Pilihan hanya berlaku sampai SELA ditutup.':'Settings last until you close SELA.','Putar musik di Spotify, YouTube Music, atau pemutar Windows lainnya.':'Play music on Spotify, YouTube Music or another Windows player.','Windows masih sibuk. Jika berlanjut, buka ulang SELA.':'Windows is busy. Reopen SELA if this continues.','Sesi Windows belum terbaca. SELA akan mencoba lagi.':'Could not read the Windows session. Retrying.','Volume lokal':'Local volume','Berikutnya':'Next','Sebelumnya':'Previous','Lirik layar penuh (F11)':'Fullscreen lyrics (F11)','LRCLIB · per baris':'LRCLIB · line timing',

 'Musik':'Music','Tema':'Style','Tema dan efek':'Themes & effects','Lirik':'Lyrics','Waktu lirik':'Lyric timing','Lebih awal':'Show earlier','Lebih lambat':'Show later','Tepat waktu':'On time',
 'Lainnya':'More','Pilihan lainnya':'More options','Sinkron lirik':'Sync lyrics','Unduh poster':'Save poster','Selalu di atas':'Always on top','Layar penuh dengan kontrol':'Fullscreen with controls','Sampul':'Cover','Gelap':'Dark','Terang':'Light','Hujan':'Rain','Variasi':'Mix','Stabilo':'Marker','Per kata':'Solo','Gema':'Echo','Halaman':'Paper','Tenang':'Still','Klasik':'Classic','Kurangi gerak':'Reduce motion','Mode lainnya':'Other modes','Studio visual':'Visual studio',
 'Ikuti Windows':'Follow Windows','Lepas Windows':'Disconnect Windows','Buka file lokal':'Open local file','Cari musik':'Find music','Tautan & sampul':'Links & artwork','Ikuti Windows saat SELA dibuka':'Follow Windows on startup','Cari lirik otomatis di LRCLIB':'Auto-search lyrics on LRCLIB',
 'SELA membaca judul, artis, posisi, dan sampul dari sesi media aktif di perangkat ini.':'SELA reads the title, artist, position and cover from the active media session on this device.',
 'Untuk Windows dan file lokal. Pencarian mengirim judul, artis, serta album dan durasi jika tersedia.':'For Windows and local files. Searches send the title and artist, plus album and duration when available.',
 'Pilih sampul sendiri':'Choose cover','Pilih audio dari perangkat':'Choose an audio file','File diputar di perangkatmu. Atur pencarian otomatis LRCLIB di menu Musik.':'Files play locally. Set up auto-search in Music.','Buka di pemutar asli ↗':'Open in player ↗','Kembali ke demo visual':'Return to the visual demo','Buka file .lrc':'Open .lrc file','Judul':'Title','Artis':'Artist','Perbarui poster & cari lirik':'Update poster & search lyrics','Pencarian manual mengirim judul, artis, serta album dan durasi jika tersedia ke LRCLIB. Pilih .lrc untuk memakai lirik lokal.':'Manual searches send title, artist, album and duration when available to LRCLIB. Open an .lrc file to use local lyrics.',
 'Tutup ×':'Close ×','Tutup':'Close','Layar penuh':'Fullscreen','Keluar':'Exit','Putar atau jeda':'Play or pause','Posisi':'Position','Unduh PNG • 1080 × 1350':'Save PNG • 1080 × 1350','Atau klik kanan / tekan lama poster untuk menyimpan gambar.':'You can also save the image with a right click or long press.',
 'Jelajah musik':'Browse music','Judul atau komposer':'Title or composer','Cari':'Search','♡ Favorit saya':'♡ My favorites','Streaming gratis · Domain publik dan CC0':'Free streaming · Public domain and CC0','Palet warna':'Color palette','Gaya':'Style','Gerak':'Motion','Pintasan':'Shortcuts',
 'Tampilan':'Appearance','Tipografi':'Typography','Latar':'Background','Animasi & transisi':'Animation & transitions','Efek':'Effects','Acak':'Random','Audio & sinkronisasi':'Audio & sync','Layar & performa':'Display & performance','Kenyamanan':'Comfort','Preset pribadi':'My presets','Simpan':'Save','Ganti nama':'Rename','Hapus':'Delete','Duplikat':'Duplicate','Nama preset':'Preset name','Nama pengganti':'New name','Ekspor JSON':'Export JSON','Impor JSON':'Import JSON','Semua':'All','Kosong':'Clear','Ukuran':'Size','Ketebalan':'Weight','Perataan':'Alignment','Spasi kata':'Word spacing','Spasi huruf':'Letter spacing','Tinggi baris':'Line height','Garis tepi':'Outline','Bayangan':'Shadow','Layar penuh (F11)':'Fullscreen (F11)','Keluar (Esc)':'Exit (Esc)',
 'Susunan':'Layout','Satuan':'Unit','Tanpa lirik':'Without lyrics','Intensitas':'Intensity','Tunda (s)':'Delay (s)','Durasi (s)':'Duration (s)','Kecepatan':'Speed','Transisi keluar':'Exit transition','Jeda berurutan':'Stagger','Kapitalisasi':'Case','Warna teks':'Text color','Sorot kata aktif':'Highlight active word','Gradasi':'Gradient','Lebar teks':'Text width','Posisi vertikal':'Vertical position','Teks redup':'Dimmed text','Baris tetangga':'Nearby lines','Kualitas':'Quality','Efek berat':'Heavy effects','Mode aman':'Safe mode','Cegah kilatan':'Avoid flashes','Matikan camera shake':'Disable camera shake','Batas intensitas':'Intensity limit','Transisi minimum (s)':'Minimum transition (s)','Kontras tinggi':'High contrast','Pilih foto / video':'Choose photo / video','Font lokal':'Local font','Warna statis':'Static color','Kecerahan':'Brightness','Saturasi':'Saturation','Kontras':'Contrast','Opasitas':'Opacity','Arah':'Direction','Aliran':'Flow','Transisi':'Transition','Blur latar':'Background blur','Intensitas warna':'Color intensity','Tekstur':'Grain','Tepi gelap':'Vignette','Analisis audio lokal':'Local audio analysis','Offset kata (s)':'Word offset (s)','Reset sinkronisasi':'Reset sync','Selalu sembunyikan kontrol':'Always hide controls','Efek & bobot acak':'Effects & weights','Latar acak':'Random backgrounds','Transisi acak':'Random transitions','Ganti saat':'Change on','Putar / jeda':'Play / pause','Sembunyikan panel':'Hide panel','Keluar dari Studio':'Exit Studio',
 'Menunggu lirik…':'Waiting for lyrics…','Mencari lirik…':'Looking for lyrics…','Aktifkan pencarian lirik di Musik atau buka file .lrc di Sinkron lirik.':'Enable auto-search in Music or open an .lrc file in Sync lyrics.','Menunggu lagu berikutnya…':'Waiting for the next track…','Belum ada lirik yang cocok. Pilih .lrc di Sinkron.':'No matching lyrics. Open an .lrc file in Sync lyrics.','LRCLIB tidak tersedia. Coba lagi atau buka .lrc.':'LRCLIB unavailable. Retry or open an .lrc file.','Layar penuh tidak tersedia.':'Fullscreen unavailable.','Isi judul dan artis di Sinkron.':'Enter the title and artist in Sync lyrics.','File lirik tidak terbaca. Coba pilih file lain.':'Lyrics could not be read. Try another file.','File tidak memiliki lirik dengan waktu per baris.':'This file has no timed lyrics.','Demo tanpa audio':'Silent demo','Demo visual • tanpa audio':'Visual demo • no audio','Audio lokal':'Local audio','Kontrol dari Windows':'Windows media session','Membaca audio…':'Reading audio…','Format audio tidak didukung.':'Unsupported audio format.','Audio gagal diputar.':'Audio playback failed.'
 }
 const id=Object.fromEntries(Object.entries(en).map(([a,b])=>[b,a]))
 const translate=value=>{const d=Experience.prefs.lang==='id'?id:en;return Object.hasOwn(d,value)?d[value]:value}
 function tree(el){
  if(!el||el.nodeType!==1||el.closest('option,#results,#song,#artist,#playerSource'))return
  for(const n of el.childNodes){
   if(n.nodeType===1)tree(n)
   else if(n.nodeType===3){
    const v=n.nodeValue.trim(),x=translate(v)
    if(v&&x!==v)n.nodeValue=n.nodeValue.replace(v,x)
   }
  }
  for(const attr of ['placeholder','aria-label','title']){
   if(!el.hasAttribute(attr))continue
   const v=el.getAttribute(attr),tr=translate(v)
   if(tr!==v)el.setAttribute(attr,tr)
  }
 }
 function apply(){
  document.querySelectorAll('header,.sheet,#modal,#library,#preview,#visualPanel,#deck,.transport,#notice,.demoHint').forEach(tree)
  // "Style" also means "Gaya" in Studio. Keep the quick panel and toolbar consistent.
  for(const el of document.querySelectorAll('#lookMenu span,#lookBox .styleHeading strong')){
   el.textContent=Experience.t('Style','Tema')
  }
  if(lyricKind==='status'&&rows[0]&&rows[0][1]!==translate(rows[0][1]))note(translate(rows[0][1]))
  LyricClock.set(Number($('offset').value))
 }
 const observer=new MutationObserver(records=>{
  for(const item of records)if(item.target.nodeType===1)tree(item.target)
 })
 for(const key of ['editor','follow','notice'])observer.observe($(key),{childList:true,subtree:key!=='editor'})
 apply()
 return {apply,translate}
})()
