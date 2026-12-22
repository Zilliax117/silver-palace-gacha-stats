const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage()
 p.setDefaultTimeout(5000)
 p.setDefaultNavigationTimeout(60000)
 p.on('pageerror',e=>console.error(e.message));p.on('dialog',d=>d.accept())
 await p.route('http://localhost:6123/',r=>r.fulfill({path:'白银之城抽卡分析.html',contentType:'text/html; charset=utf-8'}));await p.goto('http://localhost:6123/')
 await p.evaluate(async()=>{
   await archiveQueue
   localStorage.setItem(key,JSON.stringify({uid:'123',rows:[{n:'灰姑娘',r:5,t:'2026-12-22 10:00:00',p:1,up:true}]}))
 })
 await p.reload()
 console.log(await p.evaluate(async()=>{
   await archiveQueue
   const root=await navigator.storage.getDirectory()
   window.showDirectoryPicker=()=>root.getDirectoryHandle('test',{create:true})
   manage();await linkFolder();await archiveQueue
   return [source.length,diskNote,typeof folder?.queryPermission]
 }))
 const saved=await p.evaluate(async()=>{
   for(let j=1;j<=12;j++)apply({uid:'123',records:[{name:'灰姑娘',time:'2026-12-22 12:00:'+String(j).padStart(2,'0'),pool:'限时剧目',rarity:5,up:true}]})
   await archiveQueue
   const files=[]
   for await(const f of folder.values())files.push(JSON.parse(await (await f.getFile()).text()))
   return [versions.length,source.length,diskNote,files.length,files.find(x=>x.records.length===13)]
 })
 console.log(saved.slice(0,4))
 assert.equal(saved[0],10);assert.equal(saved[1],13);assert.equal(saved[3],13)
 assert(saved[4].records.every(x=>x.up&&x.rarity===5))
 await p.reload()
 console.log(await p.evaluate(async()=>{await archiveQueue;manage();return [versions.length,folder.name,diskNote]}))
 await p.waitForTimeout(400)
 await p.locator('dialog').screenshot({path:'backup-preview.png'})
 await p.click('.danger button:first-child')
 await p.evaluate(()=>archiveQueue);await p.reload()
 await p.evaluate(async()=>{await archiveQueue;manage()})
 await p.click('#versionRows button')
 assert.equal(await p.evaluate(()=>source.length),13)
 await p.evaluate(async()=>{await archiveQueue;folder={queryPermission:async()=>'denied'};persist(source,uid);await archiveQueue})
 assert.equal(await p.evaluate(()=>diskError),true)
 await p.evaluate(async()=>{await disconnectFolder();clearLocal();await archiveQueue;await purgeHistory();manage()})
 const [picker]=await Promise.all([p.waitForEvent('filechooser'),p.click('button:text("从文件恢复")')])
 await picker.setFiles({name:'restore.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved[4]))})
 await p.waitForFunction(()=>source?.length===13)
 assert.equal(await p.evaluate(()=>source.every(x=>x.up&&x.r===5)),true)
 console.log('History, readback, retention, permission loss, clear, JSON restore OK')
 }finally{await b.close()}
})()

