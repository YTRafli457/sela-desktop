const matcher = (() => {
 const tidy=s=>String(s||'').replace(/\s*[\[(](?:official\s+)?(?:music video|video|audio|lyrics?|lyric video|official video|visualizer|hd|4k|feat\.?\s+[^)\]]+)[\])]\s*/ig,' ').trim()
 const norm=s=>tidy(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 function choose(data,title,artist,duration,album){
  const a=norm(artist),t=norm(title)
  if(!a||!t)return
  return data.filter(x=>x.syncedLyrics&&norm(x.trackName||x.name)===t&&norm(x.artistName)===a&&(!duration||Math.abs(x.duration-duration)<=4))
    .sort((x,y)=>score(x)-score(y))[0]
  function score(x){return (duration?Math.abs(x.duration-duration):0)+(album&&norm(x.albumName)!==norm(album)?2:0)}
 }
 function identity(x){return JSON.stringify([x.app,x.title,x.artist,x.album])}
 function stale(img,old,age,differentAlbum=false){return !!img&&img===old&&(differentAlbum||age<3000)}
 return {tidy,choose,identity,stale}
})()
if(typeof module!=='undefined')module.exports=matcher
