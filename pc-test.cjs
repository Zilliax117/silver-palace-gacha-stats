const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'msedge'})
try{
const page=await browser.newPage({viewport:{width:1440,height:960}})
page.on('pageerror',console.error)
await page.goto(require('url').pathToFileURL(process.cwd()+'/白银之城抽卡分析.html').href)
await page.waitForTimeout(950)
await page.screenshot({path:'desktop.png'})
const rec={n:'灰姑娘',d:'2026-12-20 13:45:30',l:4}
const data={role_id:'12345',pools:{2001:{records:[rec,rec]},1001:{records:[{...rec,l:0,n:'道具'}]}}}
const paste=async()=>{const code='SPT1:'+require('zlib').gzipSync(JSON.stringify(data)).toString('base64')
await page.evaluate(s=>{const dt=new DataTransfer();dt.setData('text/plain',s);document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt}))},code)
await page.waitForTimeout(250)}
const len=()=>page.evaluate(()=>source?.length)
await paste();assert.equal(await len(),3)
await paste();assert.equal(await len(),3)
data.pools[2001].records.push(rec)
await paste();assert.equal(await len(),4)
await page.click('#toast button');assert.equal(await len(),3)
await page.reload();assert.equal(await len(),3)
data.role_id='9876';await paste();assert.match(await page.textContent('#error'),/UID/)
await page.keyboard.press('Escape')
await page.evaluate(obj=>{let dt=new DataTransfer();dt.items.add(new File([JSON.stringify({accounts:[obj]})],'backup.json'));document.dispatchEvent(new DragEvent('drop',{dataTransfer:dt}))},{...data,role_id:'12345'})
await page.waitForTimeout(250);assert.equal(await len(),4)
console.log('SPT1, duplicates, undo, storage, UID guard, JSON drop OK')
}finally{await browser.close()}
})()
