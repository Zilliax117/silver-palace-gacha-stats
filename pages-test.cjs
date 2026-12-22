const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage()
p.on('pageerror',console.error)
await p.goto(require('url').pathToFileURL(process.cwd()+'/白银之城抽卡分析.html').href)
const sample=`可在本页面查询最近6个月的破幕记录，破幕记录查询约有1小时左右延迟，以下时间基于侦探所在服务器时区显示。

类型
名称
破幕类型
破幕时间
角色
灰姑娘
限时剧目
2026-12-16 03:36:31
动机
尖啸之谜
限时剧目
2026-12-16 03:36:31
角色
尔阁
限时剧目
2026-12-15 23:21:23
动机
断尾之谜
限时剧目
2026-12-15 23:21:23
动机
馥郁之谜
限时剧目
2026-12-15 23:21:23

5 / 21`
const paste=(text,rich='')=>p.evaluate(([t,h])=>{let d=new DataTransfer();d.setData('text/plain',t);d.setData('text/html',h);document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d}))},[text,rich])
await paste(sample);await paste(sample)
assert.equal(await p.evaluate(()=>batchRows().length),5)
assert.match(await p.innerText('dialog'),/1–4、6–21/)
await paste(sample,'<div class="yellow-up">灰姑娘</div>')
await paste(sample.replace('5 / 21','4 / 21').replaceAll('2026-12-','2026-12-').replaceAll('23:21:23','23:22:23'))
assert.equal(await p.evaluate(()=>batchRows().length),10)
await p.click('#body .gold')
assert.equal(await p.evaluate(()=>rows.length),10)
assert.equal(await p.evaluate(()=>count(0)),8)
await p.reload();assert.equal(await p.evaluate(()=>rows.length),10)
console.log('Game text paste, missing pages, rich text, same-second duplicates, reload OK')
}finally{await b.close()}
})()
