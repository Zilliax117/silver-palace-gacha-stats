const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage()
 await p.goto(process.argv.includes('--online')?'https://zilliax117.github.io/silver-palace-gacha-stats/':require('url').pathToFileURL(process.cwd()+'/白银之城抽卡分析.html').href,{timeout:90000})
 const run=await p.evaluate(async()=>{
   await loadRecognitionEngine()
   const panel=document.createElement('canvas'),out=document.createElement('canvas')
   panel.width=1268;panel.height=520
   const ctx=panel.getContext('2d'),worker=makeReader()
   const names3=['尖啸之谜','断尾之谜','馥郁之谜','断尾之谜','硬币之谜']
   const results=[]
   show('<div id="lastRead"></div>')
   for(const [w,h,scale,selected] of [[1920,1080,.64,false],[2560,1440,.64,true],[3840,2160,.64,false],[3440,1440,.73,false],[1280,720,.64,false],[1920,1080,1,false]]){
    ctx.fillStyle='#dcdad6';ctx.fillRect(0,0,1268,520)
    ctx.fillStyle='#706e70';ctx.fillRect(86,119,1096,50)
    ctx.fillStyle='#343333';ctx.fillRect(188,16,998,50)
    ctx.font='bold 21px Microsoft YaHei';ctx.textAlign='center'
    for(let i=0;i<5;i++){
      const y=201+i*48.6
      ctx.fillStyle='#aba9a5';ctx.fillRect(86,y+16,1096,1)
      if(selected){ctx.fillStyle='#bababa';ctx.fillRect(382,y-23,88,30)}
      ctx.fillStyle='#343333'
      ctx.fillText('动机',179,y);ctx.fillText(names3[i],425,y)
      ctx.fillText('限时剧目',724,y);ctx.fillText('2026-12-15 23:21:23',1031,y)
    }
    ctx.fillText('5 / 21',634,486)
    const full=document.createElement('canvas');full.width=w;full.height=h
    const g=full.getContext('2d'),pw=w*scale,ph=pw*520/1268
    g.fillStyle='#252733';g.fillRect(0,0,w,h)
    g.drawImage(panel,(w-pw)/2,(h-ph)/2,pw,ph)
    if(!extractPanel(full,out)){results.push([w,'not located']);continue}
    if(scale===1)window.testScreen=full
    const frame=await createImageBitmap(out)
    const result=await new Promise(resolve=>{worker.onmessage=e=>resolve(e.data);worker.postMessage(frame,[frame])})
    batch.clear()
    try{receive(result)}catch(e){results.push([w,e.message,result.page,result.pool,result.list?.map(x=>x.t[0])]);continue}
    results.push([w,batchRows().map(x=>x.r),batchRows().every((x,i)=>x.n===names3[i]&&!x.up&&x.t==='2026-12-15 23:21:23')])
   }
   worker.terminate()
   batch.clear()
   dialog.close()
   return results
 })
 console.log(JSON.stringify(run))
 for(const [,ranks,correct] of run){assert.deepEqual(ranks,[3,3,3,3,3]);assert(correct)}
 // Exercise live capture, forcing the first page-number read to fail.
 await p.evaluate(()=>{
   const g=testScreen.getContext('2d')
   window.tick=setInterval(()=>g.fillRect(0,0,1,1),140)
   navigator.mediaDevices.getDisplayMedia=async()=>testScreen.captureStream(8)
   const original=receive
   window.attempts=0
   receive=result=>{
     if(++attempts===1)result.page=['',0]
     original(result)
   }
 })
 await p.click('.actions .gold')
 await p.waitForFunction(()=>batch.size===1,null,{timeout:30000})
 assert.deepEqual(await p.evaluate(()=>[attempts,batchRows().map(x=>x.r)]),[2,[3,3,3,3,3]])
 await p.click('#finish')
 await p.evaluate(()=>clearInterval(tick))
 console.log('Live all-three-star retry OK')
 }finally{await b.close()}
})()
