const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('ui/index.html')).href
module.exports=async browser=>{
 const p=await browser.newPage({viewport:{width:1100,height:740}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.setDefaultTimeout(6500)
 await p.route('https://lrclib.net/**',r=>r.fulfill({json:[]}))
 await p.addInitScript(()=>{
  window.calls=[]
  window.__TAURI__={window:{},core:{invoke:async(cmd,args)=>{
   if(cmd==='immersive'){calls.push(args.enabled);return}
   if(cmd==='media_sources'||cmd==='screens')return []
   return null
  }}}
 })
 try{
  await p.goto(url)
  await p.waitForSelector('body.zen')
  assert.deepEqual(await p.evaluate(()=>calls),[true])
  await p.waitForTimeout(2150)
  assert(await p.locator('#moreMenu').evaluate(el=>{const b=el.getBoundingClientRect();return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}))
  await p.locator('#moreMenu').click()
  await p.locator('#preferences').click()
  await p.waitForSelector('#startupMode')
  await p.selectOption('#startupMode','windowed')
  await p.locator('#closeOptions').click()
  await p.keyboard.press('q')
  await p.waitForSelector('#lookBox')
  await p.keyboard.press('Escape')
  await p.waitForFunction(()=>FocusView.zen&&!document.querySelector(':popover-open'))
  await p.keyboard.press('Escape')
  await p.waitForFunction(()=>!FocusView.zen)
  assert.deepEqual(await p.evaluate(()=>calls),[true,false])
  await p.evaluate(()=>{return Templates.open()})
  const click=sel=>p.locator(sel).click()
  await click('#vtAdd');await click('#vtNew')
  await p.waitForSelector('#vtPreview')
  await p.fill('#vtName','Halo')
  await click('#vtLayer');await click('#vtUndo');await click('#vtRedo')
  assert.equal(await p.locator('.vt-list .vt-row').count(),5)
  await p.screenshot({path:'shots/viz-editor.png'})
  await click('.vt-expand');await p.waitForSelector('#templates.vt-full')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#templates:not(.vt-full)')
  await click('#vtSave')
  await p.waitForSelector('.vt-thumb')
  await click('.vt-star')
  await p.waitForSelector('.vt-star[aria-pressed=true]')
  await click('.vt-thumb')
  await click('#vtApply')
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>calls),[])
  await p.evaluate(()=>Templates.open())
  await p.waitForSelector('.vt-thumb')
  await click('.vt-card button[aria-label="More actions"]')
  const download=p.waitForEvent('download')
  await p.locator('.vt-more').getByText('Export',{exact:true}).click()
  const exported=await download
  assert(exported.suggestedFilename().endsWith('.sela'))
  const doc=await p.evaluate(async()=>TemplateStore.get((await TemplateStore.list())[0].id))
  assert.equal(doc.name,'Halo')
  assert.deepEqual(JSON.parse(require('node:fs').readFileSync(await exported.path(),'utf8')),doc)
  await p.locator('.vt-more').getByText('Set as default',{exact:true}).click()
  await p.waitForSelector('.vt-card small')
  await p.reload()
  await p.waitForFunction(()=>Templates.name==='Halo')
  await p.evaluate(()=>Templates.open())
  await click('#vtAdd');await click('#vtImport')
  const chooser=p.waitForEvent('filechooser')
  await click('#templates .vt-empty button')
  await (await chooser).setFiles([{name:'test.sela',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))},
    {name:'test.viz',mimeType:'application/octet-stream',buffer:Buffer.from('invalid')}])
  await p.waitForSelector('.vt-body .bad')
  await click('.vt-block button')
  await p.waitForSelector('#vtPreview')
  await p.screenshot({path:'shots/viz-preview.png'})
  await click('#vtApply')
  assert.equal(await p.evaluate(()=>Templates.name),'Halo')
  await p.evaluate(async()=>{
   await Templates.use(null)
   mode='demo';time=1;duration=18;running=false
   render([[0,'Shape the next line',[[0,'Shape '],[.25,'the '],[.5,'next '],[.75,'line']]],[12,'More']],'Testing')
   FocusView.settings.effects=[]
  })
  for(const preset of ['bratPaper','bratMono','bratStack']){
   await p.evaluate(k=>{FocusView.settings.effects=[k];FocusView.selectBackgrounds([k])},preset)
   await p.waitForSelector('#focusStage[data-effect="'+preset+'"]')
   await p.waitForTimeout(500)
   await p.screenshot({path:'shots/'+preset+'.png'})
  }
  assert.deepEqual(errors,[])
  console.log('Template authoring, batch import, persistence, fullscreen and Brat variants OK')
 }catch(e){
  console.log((await p.locator('#templates').innerText()).slice(0,350))
  await p.screenshot({path:'shots/template-failure.png'})
  throw e
 }finally{await p.close()}
}
