// Shared navigation and credits. Icons are inline so the settings also work offline.
const Preferences=(()=>{
 const paths={
  general:'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2 M15 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  backgrounds:'M12 3 2 8l10 5 10-5zM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5',
  type:'M3 19 9 4l6 15M5 14h8m3-4q5-2 5 2v7m0-5q-6-1-5 3 1 3 5 0',
  fx:'M11 4q.9 7 8 8-7 .8-8 8-1-7-8-8 7-1 8-8zM19 2v5m-2.5-2.5h5',
  screens:'M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2zM12 17v4m-5 0h10',
  updates:'M20 10a8 8 0 1 0 0 5M20 5v5h-5M12 7v9m-3-3 3 3 3-3',
  about:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.4',
  link:'M6 18 18 6M7 6h11v11',
  heart:'M12 20 4 12C-2 6 7 0 12 7c5-7 14-1 8 5z',
  website:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  code:'m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16',
  music:'M9 16V6l11-2v11M9 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  author:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 1 1 16 0'
 }
 function icon(key){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  path.setAttribute('d',paths[key]||paths.fx)
  svg.append(path)
  return svg
 }
 function nav(tab,show,t,item){
  const tabs=$('prefTabs')
  tabs.replaceChildren()
  tabs.setAttribute('aria-label',t('Settings','Pengaturan'))
  const sections={general:t('General','Umum'),backgrounds:t('Backgrounds','Latar'),type:t('Typography','Huruf'),fx:t('Lyric effects','Efek lirik'),mix:'Smart Mix',art:t('Gradients','Gradasi'),filters:t('Filters','Filter'),presets:t('Presets','Preset'),limits:t('Safety & quality','Batas & kualitas'),screens:t('Displays','Layar'),updates:t('Updates','Pembaruan'),about:t('About SELA','Tentang SELA')}
  const docked=['backgrounds','type','fx','mix','art','filters','presets','limits'].includes(tab)
  $('options').classList.toggle('visualDock',docked)
  let picker=$('visualSection')
  if(!picker){
   picker=document.createElement('select')
   picker.id='visualSection'
   $('settingsTitle').after(picker)
   picker.onchange=()=>{show(picker.value);(picker.hidden?tabs.querySelector('[aria-pressed=true]'):picker).focus()}
  }
  picker.hidden=!docked
  picker.setAttribute('aria-label',t('Settings section','Bagian pengaturan'))
  picker.replaceChildren(...Object.entries(sections).map(([id,name])=>new Option(name,id,false,id===tab)))
  $('settingsTitle').textContent=sections[tab]
  $('prefBody').dataset.section=tab
  for(const [key,name] of Object.entries(sections)){
   const button=item(tabs,'button','')
   button.dataset.section=key
   button.title=name
   button.setAttribute('aria-label',name)
   button.setAttribute('aria-pressed',String(key===tab))
   item(button,'span','','railIcon').append(icon(key))
   item(button,'span',name,'railLabel')
   button.onclick=()=>{
    show(key)
    const target=picker.hidden?tabs.querySelector('[aria-pressed=true]'):picker
    target.focus({preventScroll:true})
   }
  }
 }
 function about(root,t,item){
  const repo='https://github.com/YTRafli457/SELA-Lyrics'
  const hero=item(root,'div','','aboutHero')
  const logo=item(hero,'img','')
  logo.src='mark.svg';logo.alt=''
  item(hero,'strong','SELA Lyrics')
  item(hero,'div',t('Your music. Your lyrics. Your vibe.','Musikmu. Lirikmu. Suasanamu.'),'aboutTag')
  item(hero,'small','0.5.3 Beta 1  /  Windows x64')
  const rows=item(root,'div','','infoRows')
  function row(key,label,value,url){
   const el=item(rows,url?'a':'div','','infoRow')
   el.append(icon(key))
   item(el,'span',label)
   item(el,'span',value,'rowValue')
   if(url){
    el.href=url;el.target='_blank';el.rel='noreferrer noopener'
    el.append(icon('link'))
   }
   if(key==='heart')el.classList.add('supportLink')
  }
  row('author',t('Created by','Dibuat oleh'),'Rafli Studio')
  row('website',t('Website','Situs web'),'raflistudio.vercel.app','https://raflistudio.vercel.app/sela')
  row('music',t('Lyrics','Sumber lirik'),'LRCLIB')
  row('code',t('Source code','Kode sumber'),'GitHub',repo)
  row('heart',t('Support SELA','Dukung SELA'),'Trakteer','https://trakteer.id/rafli_firdaus11')
  const links=item(root,'div','','aboutLinks')
  for(const [title,url] of [[t('Release notes','Catatan rilis'),repo+'/releases'],[t('Send feedback','Kirim masukan'),repo+'/issues/new'],['GPL-3.0',repo+'/blob/main/LICENSE'],[t('Fonts · OFL','Font · OFL'),repo+'/tree/main/ui/fonts']]){
   const a=item(links,'a',title)
   a.href=url;a.target='_blank';a.rel='noreferrer noopener'
  }
 }
 return {nav,about,icon}
})()
