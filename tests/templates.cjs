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
   if(cmd==='current_media')return window.sessionMock||null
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
  // Startup -> Windows detects Spotify -> idle -> pointer wake, without Escape.
  await p.evaluate(()=>{
   Experience.prefs.pure=true;Experience.refresh()
   window.sessionMock={app:'Spotify',title:'Fixture',artist:'Test',duration:60,position:2,playing:true}
  })
  await p.mouse.move(220,320)
  await p.waitForSelector('body.zen.pure:not(.greeting,.waiting)')
  await p.waitForSelector('body.zen:not(.peek)')
  await p.waitForSelector('#notice:visible')
  await p.mouse.move(250,330)
  await p.waitForSelector('body.zen.peek')
  assert.notEqual(await p.evaluate(()=>getComputedStyle(document.body).cursor),'none')
  await p.click('#lookMenu')
  await p.evaluate(()=>render([[0,'Live preview'],[16,'Second line']],'Test'))
  await p.waitForSelector('#phrase:visible')
  await p.click('#quickVisual')
  for(const id of ['fx','mix','filters','presets','limits','backgrounds','type','art']){
   await p.selectOption('#visualSection',id)
   await p.waitForSelector('#prefBody[data-section='+id+']')
   assert(await p.evaluate(()=>document.getElementById('focusStage').getBoundingClientRect().right<=document.querySelector('#options').getBoundingClientRect().left))
  }
  await p.waitForTimeout(2200)
  await p.screenshot({path:'shots/spotify-dock.png'})
  await p.setViewportSize({width:460,height:790})
  assert(await p.evaluate(()=>document.querySelector('#focusStage').getBoundingClientRect().bottom<=document.querySelector('#options').getBoundingClientRect().top))
  await p.screenshot({path:'shots/narrow-dock.png'})
  await p.setViewportSize({width:1100,height:740})
  await p.click('#closeOptions')
  assert.deepEqual(await p.evaluate(()=>calls),[true])
  await p.evaluate(()=>{window.sessionMock=null;Experience.prefs.pure=false;Experience.refresh()})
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
  await p.evaluate(async()=>{
   const c=document.createElement('canvas');c.width=20;c.height=25
   const webp=await new Promise(resolve=>c.toBlob(resolve,'image/webp'))
   const data=await TemplateIO.image(new Uint8Array(await webp.arrayBuffer()))
   if(!data.startsWith('data:image/webp;base64,'))throw Error('WebP')
  })
  const screen=await p.locator('#vtPreview').boundingBox()
  await p.mouse.move(screen.x+screen.width*.5,screen.y+screen.height*.5)
  await p.mouse.down()
  await p.mouse.move(screen.x+screen.width*.61,screen.y+screen.height*.56,{steps:5})
  await p.mouse.up()
  assert(+await p.inputValue('[data-prop="x"]')>.55)
  await click('#vtUndo')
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
  await p.evaluate(()=>{
   FocusView.settings.effects=[]
   FocusView.refresh()
  })
  await p.waitForSelector('#focusStage[data-look="none"]')
  await p.evaluate(()=>MixUI.open('mix','effects'))
  await p.selectOption('[data-mix="order"]','weighted')
  await p.check('[data-choice="echo"]')
  await p.check('[data-choice="acid"]')
  await p.locator('.mixRow').filter({has:p.locator('[data-choice="acid"]')}).locator('input[type=range]').press('Home')
  await p.waitForFunction(()=>Director.cfg.effects.weights.acid===0)
  await p.waitForSelector('#focusStage[data-look="echo"]')
  await p.screenshot({path:'shots/smart-mix.png'})
  await p.evaluate(()=>MixUI.open('art'))
  await p.getByText('Use gradient',{exact:true}).click()
  await p.selectOption('[data-mix="motion"]','background')
  await p.waitForSelector('#mixGradient')
  await p.screenshot({path:'shots/gradient.png'})
  await p.evaluate(()=>MixUI.open('filters'))
  await p.getByText('Add filter',{exact:true}).click()
  await p.waitForSelector('.fxPlate')
  await p.evaluate(()=>MixUI.open('limits'))
  await p.waitForSelector('[data-mix="fps"]')
  await p.evaluate(()=>MixUI.open('presets'))
  await p.locator('#prefBody').getByPlaceholder('Preset name').fill('Test saved mix')
  await p.locator('#prefBody').getByText('Save current',{exact:true}).click()
  await p.waitForFunction(()=>MixPresets.entries.length===1)
  await p.evaluate(()=>{$('options').close();MixPresets.apply(MixPresets.built('Pink Aesthetic'))})
  await p.waitForFunction(()=>Templates.name==='Pink Rave')
  await p.evaluate(()=>MixPresets.apply(MixPresets.entries[0].value))
  await p.waitForSelector('#focusStage[data-look="echo"]')
  await p.reload()
  await p.waitForFunction(()=>Director.cfg.effects.weights.acid===0&&MixPresets.entries.length===1)
  const count=await p.evaluate(()=>{
   const picks={gradients:null,filters:null}
   const a=StageArt.measure(null,.5,Director.opt)
   let n=0
   for(const filter of StageArt.filters){
    picks.filters=filter
    StageArt.paint(500000+(++n)*250,.03,a,picks,Director.opt,{})
    if(!document.querySelector('.fxPlate'))throw Error(filter)
   }
   return n
  })
  assert.equal(count,32)
  assert.deepEqual(errors,[])
  console.log('Template authoring, batch import, persistence, fullscreen and Brat variants OK')
 }catch(e){
  console.log((await p.locator('#templates').innerText()).slice(0,350))
  await p.screenshot({path:'shots/template-failure.png'})
  throw e
 }finally{await p.close()}
}
