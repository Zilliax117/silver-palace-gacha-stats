const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage()
 p.on('pageerror',e=>console.error(e.message));p.on('dialog',d=>d.accept())
 await p.goto(require('url').pathToFileURL(process.cwd()+'/白银之城抽卡分析.html').href)
 console.log(await p.evaluate(async()=>{
   await archiveQueue
   apply({uid:'123',records:[{name:'灰姑娘',time:'2026-12-22 10:00:00',pool:'限时剧目',rarity:5,up:true}]})
   await archiveQueue
   return [window.isSecureContext,typeof window.showDirectoryPicker,historyError,versions.length]
 }))
 await p.reload();await p.evaluate(async()=>{await archiveQueue;clearLocal();await archiveQueue})
 await p.reload();await p.evaluate(async()=>{await archiveQueue;manage()})
 await p.click('#versionRows button',{timeout:3000})
 assert.equal(await p.evaluate(()=>source.length),1)
 console.log('file: history restore OK')
 }finally{await b.close()}
})()
