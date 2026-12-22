const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
 const p=await b.newPage({viewport:{width:1440,height:1200}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(4000)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/白银之城抽卡分析.html').href)
 await p.waitForTimeout(950);await p.screenshot({path:'report-desktop.png'})
 assert.equal(await p.locator('#wall button').count(),10)
 assert.equal(await p.locator('#wall img').count(),10)
 assert.equal(await p.innerText('.collectionHead h2'),'抽卡总结')
 assert.equal(await p.locator('[data-group=standard] button').count(),3)
 assert.equal(await p.locator('[data-group=debut] button').count(),1)
 assert.equal(await p.locator('[data-group=limited] button').count(),6)
 assert.equal(await p.innerText('.signaturePair em'),'4')
 assert.match(await p.getAttribute('.signaturePair button:first-child','title'),/灰姑娘/)
 assert.match(await p.getAttribute('.signaturePair button:last-child','title'),/石中流火之谜/)
 await p.locator('.collection').screenshot({path:'summary-desktop.png'})
 await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
 assert.equal(await p.evaluate(async()=>{
   const icons=Object.values(motiveIcons)
   await Promise.all(icons.map(async src=>{const img=new Image();img.src=src;await img.decode()}))
   return icons.length
 }),72)
 assert.equal(await p.evaluate(()=>iconSource({n:'未知动机',p:4})===motiveIcons['未明的动机']),true)
 assert.equal(await p.locator('#trailTabs button').count(),4)
 assert.equal(await p.locator('#tabs button').count(),5)
 assert.equal(await p.locator('#graphs,#trend,#ratio').count(),0)
 assert.doesNotMatch(await p.innerText('#trailTabs')+await p.innerText('#tabs'),/首演剧目/)
 assert.equal(await p.locator('#trail .stamp').count(),3)
 assert.equal(await p.locator('#trail .barText').first().innerText(),'已垫 18 抽')
 assert.equal(await p.evaluate(()=>names.slice(1).every((_,i)=>drawHistory(demo,i+1).flatMap(g=>g.pulls).length===demo.filter(x=>x.p===i+1).length)),true);assert.equal(await p.locator('#trail .barText').nth(1).innerText(),'61 抽');assert.equal(await p.evaluate(()=>drawHistory([{p:1,r:5},{p:1,r:5}],1).map(g=>g.pulls.length).join()),'0,1,1');assert.equal(await p.locator('#wall button').count(),10)
 await p.click('#wall button');await p.keyboard.press('Escape')
 await p.click('.viewTabs button:last-child');await p.click('.viewTabs button:first-child')
 await p.click('#trailTabs button:nth-child(2)')
 assert.equal(await p.locator('#trail .face img').count(),1)
 await p.click('#trail .pullRow:last-child');await p.keyboard.press('Escape')
 await p.click('#trailTabs button:first-child')
 for(const width of [320,768,1024,390]){
   await p.setViewportSize({width,height:1350})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   assert(await p.evaluate(()=>all('.signaturePair').every(el=>{
    const [a,b]=el.querySelectorAll('button')
    return b.getBoundingClientRect().left>=a.getBoundingClientRect().right
   })))
 }
 await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
 await p.waitForTimeout(750);await p.screenshot({path:'report-mobile.png'})
 await p.locator('.collection').screenshot({path:'summary-mobile.png'})
 await p.evaluate(()=>apply({records:[{name:'测试',pool:'限时剧目',rarity:5,time:'2026-12-01 12:00:01'},{name:'未知',pool:'限时剧目',rarity:0,time:'2026-12-02 12:00:01'}]}))
 assert.equal(await p.locator('#trail .stamp').count(),0)
 assert.equal(await p.locator('#trail .barText').first().innerText(),'待核对')
 await p.click('#trailTabs button:nth-child(2)');assert.match(await p.innerText('#trail'),/暂无/)
 await p.evaluate(()=>{source=[{n:'测试',p:5,t:'2026-12-20 00:00:00',r:5}];render()})
 assert.equal(await p.locator('#trailTabs [aria-pressed=true]').count(),1)
 assert.equal(await p.locator('#table .entry:not(.columnNames)').count(),1)
 assert.deepEqual(await p.evaluate(()=>{
   trailPool=1
   source=[39,40,74,75].flatMap(n=>Array.from({length:n},(_,i)=>({r:i?3:5,n:'测试',p:1})))
   renderTrail()
   return all('.pullRow').map(row=>[row.querySelector('.barText').textContent,getComputedStyle(row.querySelector('.meter')).backgroundColor,getComputedStyle(row.querySelector('.barText')).color])
 }),[
   ['已垫 0 抽','rgba(0, 0, 0, 0)','rgb(112, 110, 131)'],
   ['39 抽','rgb(33, 188, 132)','rgb(8, 121, 78)'],
   ['40 抽','rgb(245, 193, 43)','rgb(147, 98, 0)'],
   ['74 抽','rgb(245, 193, 43)','rgb(147, 98, 0)'],
   ['75 抽','rgb(239, 98, 101)','rgb(193, 48, 58)']
 ])
 await p.evaluate(()=>{
   source=[[2,'石中流火之谜'],[1,'灰姑娘'],[1,'灰姑娘'],[3,'灰姑娘'],[4,'石中流火之谜'],[2,'血洗礼之谜']].map(([p,n],i)=>({p,n,t:i===1||i===2?'2026-10-10 10:00:00':'2026-12-20 10:00:00',r:5,up:p<=2}))
   recentOnly=false;renderWall()
 })
 assert.equal(await p.locator('.signaturePair').count(),1)
 assert.equal(await p.locator('.signaturePair .missingSlot').count(),0)
 assert.equal(await p.locator('[data-group=standard] button').count(),2)
 assert.equal(await p.innerText('.signaturePair em'),'2')
 await p.click('.signaturePair button')
 assert.equal(await p.locator('dialog .entry').count(),2)
 await p.keyboard.press('Escape')
 await p.click('.viewTabs button:last-child')
 assert.equal(await p.locator('.signaturePair').count(),0)
 assert.equal(await p.locator('[data-group=limited] button').count(),2)
 assert.deepEqual(errors,[]);console.log('Report, portraits, intervals, UP status, filters, missing data and layout OK')
}finally{await b.close()}
})()

