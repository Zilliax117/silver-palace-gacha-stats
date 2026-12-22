const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const p=await b.newPage({viewport:{width:320,height:800}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('dialog',d=>d.accept())
  await p.goto(require('url').pathToFileURL(process.cwd()+'/白银之城抽卡分析.html').href)
  await p.evaluate(async()=>{
   await archiveQueue
   const check=(ok,label)=>{if(!ok)throw Error(label)}
   for(const pool of [1,2,3,4]){
    const limit=pool===1?100:80
    const rows=Array.from({length:limit},()=>({p:pool,r:3}))
    const info=(...list)=>pityInfo(pool,list)
    const miss={p:pool,r:5,upKnown:true,up:false},hit={...miss,up:true}
    check(info().state==='empty','empty')
    check(info(...rows).state==='over','limit')
    check(info(...rows.slice(1)).remaining===1,'last pull')
    check(info(rows[0],miss,hit).remaining===limit-(pool<3?2:1),'reset')
    check(info(hit,{p:pool,r:0}).used===0,'older unknown')
    check(info({p:pool,r:0},hit).reason==='rarity','unknown rarity')
    check(info({p:pool,r:5}).state===(pool<3?'unknown':'ok'),'unknown UP')
   }
   const rows=[{n:'灰姑娘',p:1,t:'2026-12-20 10:00:00',r:5,up:true}]
   localStorage.setItem(key,JSON.stringify({uid:'111',rows}))
   await archiveStore('history',[snapshot(rows,'111','legacy',Date.now())])
  })
  await p.reload()
  const ids=await p.evaluate(async()=>{
   await archiveQueue
   if(localStorage.getItem(key)||versions[0]?.uid!=='111'||source.length!==1)throw Error('migration')
   const first=activeId
   await newAccount()
   await archiveQueue
   if(source||uid||versions.length)throw Error('new account')
   const second=activeId
   const records=[{name:'灰姑娘',time:'2026-12-21 10:00:00',pool:'限时剧目',rarity:5,upKnown:true,up:false}]
   apply({uid:'1234567222',records})
   if(activeAccount().name!==uid||$('#mode').textContent!==uid)throw Error('full UID')
   if(normalizeAccount({uid,name:'UID · 567222',auto:true},0).name!==uid)throw Error('old short UID')
   await archiveQueue
   if(pityInfo(1,source).remaining!==99)throw Error('miss')
   let blocked=false
   try{apply({uid:'111',records})}catch(e){blocked=e.message.includes('UID')}
   if(!blocked)throw Error('different UID')
   accountMenu()
   renameAccount(second)
   $('#accountName').value='副号'
   saveAccountName(second)
   return [first,second]
  })
  await p.reload()
  assert.deepEqual(await p.evaluate(async()=>{await archiveQueue;return [activeAccount().name,uid,versions.map(x=>x.uid)]}),['副号','1234567222',['1234567222']])
  assert.deepEqual(await p.evaluate(async id=>{await switchAccount(id);await archiveQueue;return [uid,versions.map(x=>x.uid),pityInfo(1,source).used]},ids[0]),['111',['111'],0])
  assert.deepEqual(await p.evaluate(async id=>{await removeAccount(id);return [uid,accounts.length,!!await archiveStore(historyKey(id))]},ids[0]),['1234567222',1,false])
  await p.evaluate(async()=>{
   await archiveStore('history',versions)
   localStorage.removeItem(accountsKey)
  })
  await p.reload()
  assert.deepEqual(await p.evaluate(async()=>{await archiveQueue;return [!!source,versions[0]?.uid,!!activeId]}),[false,'1234567222',true])
  await p.evaluate(async()=>{
   localStorage.removeItem(accountsKey)
   let blocked=false
   try{persist(source,uid)}catch{blocked=true}
   if(!blocked||localStorage.getItem(accountsKey))throw Error('deleted account')
   localStorage.setItem(accountsKey,'{')
   await newAccount()
   if(localStorage.getItem(accountsKey)!=='{')throw Error('corrupt store overwritten')
  })
  assert.deepEqual(errors,[])
  console.log('Pity, migration, account isolation, rename, reload, deletion and storage checks OK')
 }finally{await b.close()}
})()
