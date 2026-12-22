const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({reducedMotion:'reduce',deviceScaleFactor:1})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(3500)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/白银之城抽卡分析.html').href)
 await p.evaluate(async()=>{await archiveQueue;persist(demo.slice(0,102).map((x,i)=>({...x,p:i%3===0?2:1,r:i===5?5:3,n:i===5?'灰姑娘':'硬币之谜',up:i===5})), '1234567890')})
 for(const width of [1440,801,768,390,320]){
  await p.setViewportSize({width,height:850})
  await p.evaluate(()=>window.scrollTo(0,0))
  await p.waitForTimeout(120)
  assert.equal(await p.evaluate(()=>document.body.scrollWidth),width)
  assert(await p.evaluate(()=>$('.art').offsetHeight>100))
  assert.equal(await p.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(243, 243, 247)')
  if(width===390||width===1440)await p.screenshot({path:'small'+width+'.png'})
  for(const go of ['pools','records','home']){
   await p.click('[data-go="'+go+'"]')
   await p.waitForTimeout(100)
   assert.equal(await p.getAttribute('nav .active','data-go'),go)
  }
  await p.click('#mode')
  assert(await p.isVisible('#accountRows'))
  await p.keyboard.press('Escape')
  await p.click('.actions .outline')
  assert(await p.isVisible('#drop'))
  await p.keyboard.press('Escape')
  await p.click('[data-go=records]')
  await p.fill('#logs input','灰姑娘')
  assert.equal(await p.locator('#table .entry:not(.columnNames)').count(),1)
  await p.fill('#logs input','')
  await p.click('[data-go=home]')
 }
 assert.deepEqual(errors,[])
 console.log('UI checks OK')
 }finally{await b.close()}
})()
