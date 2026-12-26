// A release listing alone never enables installation. The native build must carry a public key.
window.SelaUpdates=(()=>{
 const t=(a,b)=>Experience.t(a,b)
 let busy=false
 const dialog=$('options')
 dialog.addEventListener('click',async e=>{
  const link=e.target.closest('a')
  if(!invoke||!link)return
  e.preventDefault()
  try{await invoke('open_link',{url:link.href})}
  catch{alert(t('Could not open this link.','Tautan gagal dibuka.')+'\n'+link.href)}
 })
 const fmt=n=>(n/1048576).toFixed(1)+' MiB'
 function active(){return running||document.body.matches('.zen,.inShow')||window.Displays?.projecting}
 async function offer(parent,latest,item){
  const tag=latest.tag_name
  if(!invoke||!latest.assets.some(f=>f.name==='sela-preview.json'&&f.state==='uploaded'))return
  try{if(await invoke('signed_updates')!==true||!parent.isConnected)return}catch{return}
  const action=item(parent,'button',t('Download signed update','Unduh pembaruan bertanda tangan'))
  const info=item(parent,'span','')
  let ready=false
  const drop=()=>{
   if(ready)invoke('finish_update',{tag,install:false}).catch(()=>{})
   ready=false
  }
  dialog.addEventListener('close',drop,{once:true})
  action.onclick=async()=>{
   if(busy)return
   if(ready&&active()){
    info.textContent=t('Pause music and close fullscreen and extra displays first.','Jeda musik, keluar dari layar penuh dan tutup layar tambahan dahulu.');return
   }
   if(ready&&!confirm(t('Install the verified update and restart SELA?','Pasang pembaruan terverifikasi dan mulai ulang SELA?')))return
   busy=true;action.disabled=true
   let off
   try{
    if(ready){
     ready=false
     await invoke('finish_update',{tag,install:true})
     info.textContent=t('Installer launched.','Installer dibuka.');return
    }
    info.textContent=t('Checking package…','Memeriksa paket…')
    off=await window.__TAURI__.event.listen('update-progress',({payload:[done,total]})=>{
     info.textContent=fmt(done)+(total?' / '+fmt(total):'')
    })
    const n=await invoke('prepare_update',{tag})
    ready=true
    if(!parent.isConnected||!dialog.open){drop();return}
    info.textContent=t('Signature verified','Tanda tangan terverifikasi')+' · '+fmt(n)
    action.textContent=t('Install & restart','Pasang dan mulai ulang')
   }catch{
    info.textContent=t('Update failed. No changes were applied.','Pembaruan gagal. Tidak ada perubahan.')
    action.textContent=t('Retry','Coba lagi')
   }finally{off?.();busy=false;action.disabled=false}
  }
 }
 return {offer}
})()
