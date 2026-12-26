// Projectors are extra SELA webviews on this PC. The channel never opens a network port.
window.Displays=(()=>{
 const t=Experience.t,id=window.__SELA_OUTPUT,out=Experience.out
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('studio.rafli.sela.preview.displays'):null
 const targets=new Set(),keyName='sela.displays.v1'
 let config={layout:'normal',include:true,order:0,bezel:0,screens:{}},snapshotRows=null,dirty=true,lastSettings='',suspended=false
 try{const data=JSON.parse(localStorage.getItem(keyName));if(data?.screens)config={...config,...data}}catch{}
 let vizRev=-1,sharedTemplate=null
 let assignment={layout:'normal',slot:0,count:1,bezel:0}
 const save=()=>{try{localStorage.setItem(keyName,JSON.stringify(config))}catch{Experience.notice(t('Cannot save display settings.','Pengaturan layar gagal disimpan.'))}dirty=true;send()}
 function arrange(){
  const ordered=[...targets].map(n=>({id:n,order:config.screens[n]?.order??n+1}))
  if(config.include)ordered.push({id:-1,order:config.order})
  ordered.sort((a,b)=>a.order-b.order||a.id-b.id)
  return ordered.map(({id},slot)=>({id,slot,count:ordered.length,layout:config.layout,bezel:config.bezel,...config.screens[id]}))
 }
 function assign(data){
  if(!data)data={layout:'normal',slot:0,count:1,bezel:0}
  if(JSON.stringify(assignment)===JSON.stringify(data))return
  assignment=data
  const {layout,slot,count,bezel}=assignment
  const wide=layout==='wide',tall=layout==='tall'
  const box=$('focusStage')
  box.style.transformOrigin='0 0'
  box.style.transform=wide||tall?'translate('+(wide?-slot*(100+bezel):0)+'%,'+(tall?-slot*(100+bezel):0)+'%) scale('+(wide?count:1)+','+(tall?count:1)+')':''
  window.FocusView.refresh()
 }
 function send(){
  if(out||!channel)return
  const list=arrange()
  assign(list.find(s=>s.id===-1))
  if(!targets.size)return
  for(const v of list)if(v.preset){const saved=window.MixPresets?.entries.find(e=>e.id===v.preset);if(saved)v.localMix=MixPresets.valid(saved.value)}
  const state={list,mix:window.Director?.snapshot(),viz:window.Templates?.policy(),theme:FocusView.settings,mean:meanCover,title:$('song').textContent,kind:lyricKind,version:generation,settings:Experience.prefs,wordShift:Studio.config.wordShift}
  if(window.Templates&&Templates.revision!==vizRev){
   channel.postMessage({type:'template',value:Templates.snapshot()});vizRev=Templates.revision
  }
  const fingerprint=JSON.stringify(state)
  if(dirty||snapshotRows!==rows||fingerprint!==lastSettings){
   channel.postMessage({type:'scene',state,rows})
   lastSettings=fingerprint;snapshotRows=rows;dirty=false
  }
  channel.postMessage({type:'time',frame:window.Director?.frame,clock:window.StageArt?.clock,at:Date.now(),time,running,duration,offset:Number($('offset').value),ad:window.selaAd})
 }
 function refreshPanel(){
  if($('options').open&&Experience.tab==='screens')Experience.show('screens')
 }
 if(channel)channel.onmessage=({data})=>{
  if(!out){
   if((data.type==='hello'||data.type==='alive'&&!targets.has(data.id))&&Number.isInteger(data.id)){targets.add(data.id);vizRev=-1;dirty=true;send()}
   if(data.type==='bye'){targets.delete(data.id);dirty=true;send();refreshPanel()}
   return
  }
  if(data.type==='identify'&&id===data.id){
   const flag=$('feedback')
   flag.textContent='SELA · '+String(id+1);flag.hidden=false
   clearTimeout(window.labelTimer);window.labelTimer=setTimeout(()=>flag.hidden=true,3500)
  }
  if(data.type==='template'){sharedTemplate=data.value;if(!assignment.localMix)window.Templates?.receive(data.value)}
  if(data.type==='vizFrame')window.Templates?.receiveAudio(data.frame)
  if(data.type==='scene'){
   const s=data.state,view=s.list.find(v=>v.id===id)
   if(!view)return
   const prev=assignment.localMix
   assign(view)
   if(prev&&!view.localMix&&sharedTemplate)window.Templates?.receive(sharedTemplate)
   if(view.localMix&&window.Templates){
    Templates.configure({mode:view.localMix.play})
    if(view.localMix.cfg.templates.order==='off'&&(!prev||prev.active!==view.localMix.active)){
     if(view.localMix.active)Templates.load(view.localMix.active).catch(()=>Templates.use(null))
     else Templates.use(null)
    }
   }
   window.templateOverride=!view.localMix&&!!view.theme;window.Templates?.receivePolicy(s.viz)
   window.outputFont=view.face||''
   Object.assign(Experience.prefs,s.settings)
   Experience.labels()
   Object.assign(FocusView.settings,s.theme,{theme:view.theme||s.theme.theme,backgrounds:view.theme?[view.theme]:s.theme.backgrounds,effects:view.look?Design.selection(view):s.theme.effects})
   if(view.localMix){
    const m=view.localMix
    FocusView.settings.effects=m.cfg.effects.items;FocusView.settings.backgrounds=m.cfg.backgrounds.items
    Experience.prefs.fonts=m.fonts
    if(!view.face)window.outputFont=''
   }
   window.Director?.receive(view.localMix||s.mix,view.localMix||view.theme||view.look||view.face,!!view.localMix)
   Studio.config.wordShift=s.wordShift
   meanCover=s.mean;$('song').textContent=s.title;generation=s.version
   lyricKind=s.kind;rows=data.rows;FocusView.refresh()
   document.body.classList.remove('blankOutput')
  }
  if(data.type==='time'){
   window.Director?.follow(data.frame,data.clock)
   time=Math.max(0,data.time+(data.running?(Date.now()-data.at)/1000:0)+(assignment.delay||0))
   duration=data.duration;running=data.running;last=performance.now()
   $('offset').value=String(data.offset);window.selaAd=!!data.ad
   document.body.classList.toggle('onBreak',!!data.ad&&Experience.prefs.pulse)
   $('breakView').hidden=!(data.ad&&Experience.prefs.pulse)
  }
 }
 if(out){
  document.body.classList.add('blankOutput')
  mode='display';running=false;rows=[]
  channel?.postMessage({type:'hello',id})
  setInterval(()=>channel?.postMessage({type:'alive',id}),3000)
  window.addEventListener('beforeunload',()=>channel?.postMessage({type:'bye',id}))
  window.addEventListener('keydown',e=>{if(e.key==='Escape')invoke('project',{index:id,enabled:false}).catch(()=>{})},true)
 }else if(channel){
  setInterval(()=>{if(targets.size)send()},250)
  document.addEventListener('visibilitychange',()=>{dirty=true;send()})
 }
 function line(i){
  const {layout,slot,count}=assignment
  return layout==='sequence'&&i>=0?i+slot-Math.floor(count/2):i
 }
 function transform(row,i){
  const {layout,slot,count}=assignment
  if(!row||lyricKind!=='lyrics'||count<2)return row
  if(layout==='split')return Design.projectRow(row,slot,count)
  if(layout==='surround'){
   const m=Design.echo(row,rows[i-1])
   if(m)return slot===Math.floor(count/2)?m.row:[row[0],m.back,[]]
  }
  return row
 }
 let panelRevision=0
 const pending=new Set()
 async function panel(root){
  const revision=++panelRevision
  const add=(at,tag,label)=>{const e=document.createElement(tag);e.textContent=label;at.append(e);return e}
  const label=(at,title,tag)=>add(add(at,'label',title),tag,'')
  const item=(at,title,items,record,k)=>{
   const v=label(at,title,'select')
   if(items)for(const [value,name] of Object.entries(items))v.add(new Option(name,value))
   else Experience.fillScenes(v,true)
   v.value=record[k]||'';v.onchange=()=>{record[k]=v.value;save()}
  }
  const range=(at,title,record,k,min,max,step)=>{
   const parent=add(at,'label',title),v=add(parent,'input',''),n=add(parent,'output',record[k]||0)
   v.type='range';v.min=min;v.max=max;v.step=step;v.value=record[k]||0
   v.oninput=()=>{record[k]=+v.value;n.textContent=v.value;save()}
  }
  add(root,'p',t('Use Extend in Windows. Check each display you want to use.','Pilih Extend di Windows, lalu centang layar yang ingin digunakan.'))
  if(!invoke||!channel){add(root,'p',t('Available in SELA for Windows.','Tersedia di SELA untuk Windows.'));return}
  const grid=add(root,'div','');grid.className='monitorGrid'
  const hint=add(root,'p','');hint.setAttribute('role','status')
  const refresh=add(root,'button',t('Refresh displays','Muat ulang layar'));refresh.onclick=refreshPanel
  const controls=add(root,'div','');controls.className='prefGroup'
  item(controls,t('Layout','Susunan'),{normal:t('Mirror','Cermin'),split:t('Split lyrics','Lirik terpisah'),sequence:t('Sequential','Berurutan'),surround:'Surround Echo',wide:'Extended ↔',tall:'Extended ↕'},config,'layout')
  range(controls,t('Main order','Urutan utama'),config,'order',0,10,1)
  range(controls,'Bezel %',config,'bezel',0,6,.25)
  let screens,mainIndex
  try{
   [screens,mainIndex]=await Promise.all([invoke('screens'),invoke('screen_index').catch(()=>null)])
  }catch{}
  if(revision!==panelRevision||!grid.isConnected)return
  if(!Array.isArray(screens)||!screens.length){
   hint.textContent=t('No display found. Try refreshing.','Layar belum terdeteksi. Coba muat ulang.')
   return
  }
  if(screens.length===1)hint.textContent=t('Connect another monitor via HDMI or DisplayPort.','Hubungkan monitor tambahan lewat HDMI atau DisplayPort.')
  function tile(name,sub,index,main){
   const label=add(grid,'label','');label.className='monitorTile'
   label.append(Preferences.icon('screens'))
   const box=add(label,'input','');box.type='checkbox';box.className='check'
   box.dataset.monitor=String(index)
   box.checked=main?config.include:targets.has(index)
   box.disabled=pending.has(index)
   add(label,'b',name)
   add(label,'small',sub)
   box.onchange=async()=>{
    if(main){config.include=box.checked;save();return}
    const enabled=box.checked
    pending.add(index);box.disabled=true
    hint.textContent=''
    try{
     await invoke('project',{index,enabled})
     if(enabled)targets.add(index);else targets.delete(index)
     dirty=true;send()
    }catch{
     box.checked=targets.has(index)
     hint.textContent=t('Cannot change this display. Check Extend mode and refresh.','Layar tidak bisa diubah. Periksa mode Extend dan muat ulang.')
     return
    }finally{pending.delete(index);box.disabled=false}
    refreshPanel()
   }
  }
  if(!Number.isInteger(mainIndex))tile(t('Main window','Jendela utama'),'SELA',-1,true)
  screens.forEach((description,index)=>{
   const main=mainIndex===index
   const name=t('Display ','Layar ')+(index+1)
   const dims=description.split(' · ').pop()
   tile(name,main?t('Main · ','Utama · ')+dims:dims,index,main)
   if(main||!targets.has(index))return
   const card=add(root,'details','');card.className='displayCard'
   const entry=config.screens[index]??={order:index+1,delay:0,theme:'',face:'',look:''}
   add(card,'summary',name+' · '+t('Adjust','Sesuaikan'))
   add(card,'button',t('Identify','Identifikasi')).onclick=()=>channel.postMessage({type:'identify',id:index})
   item(card,t('Mix preset','Preset mix'),{'':t('Follow main','Ikuti utama'),...Object.fromEntries((window.MixPresets?.entries||[]).map(e=>[e.id,e.name]))},entry,'preset')
   item(card,'Mode',null,entry,'theme')
   item(card,'Font',{'':'Auto',...Object.fromEntries(Object.keys(Design.typefaces).map(k=>[k,k]))},entry,'face')
   item(card,t('Effect','Efek'),{'':t('Follow main','Ikuti utama'),...Experience.effectNames()},entry,'look')
   range(card,t('Order','Urutan'),entry,'order',0,10,1)
   range(card,t('Offset (s)','Selisih (d)'),entry,'delay',-2,2,.05)
  })
 }
 return {line,transform,panel,sendLevels:frame=>channel?.postMessage({type:'vizFrame',frame}),get projecting(){return targets.size>0}}
})()
