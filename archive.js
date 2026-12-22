// Browser history and optional portable copies. No screenshots are retained.
const archiveScope=location.protocol==='file:'?location.pathname:'site'
const archiveDB=new Promise((resolve,reject)=>{
  const req=indexedDB.open('silver-archives-v1',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('saves')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>resolve(req.result)
})
async function archiveStore(name,value){
  const db=await archiveDB
  const writing=arguments.length===2
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('saves',writing?'readwrite':'readonly')
    const store=tx.objectStore('saves'),k=archiveScope+'|'+name
    const op=writing?(value===null?store.delete(k):store.put(value,k)):store.get(k)
    tx.oncomplete=()=>resolve(op.result)
    tx.onabort=()=>reject(tx.error)
  })
}
let versions=[],folder=null,folderOk=false,backups={},diskNote='',historyError='',diskError=false,writing=false,revision=null
const archiveTime=t=>new Date(t).toLocaleString('zh-CN',{hour12:false})
const historyKey=id=>'history'+(id?':'+id:'')
function portable(list,id){
  return JSON.stringify({format:'silver-palace-local',version:1,exported_at:new Date().toISOString(),uid:id,
    records:list.map(x=>({time:x.t,name:x.n,pool:names[x.p],rarity:x.r,up:!!x.up,upKnown:!!x.upKnown}))},null,2)
}
function downloadArchive(){
  if(source)save('白银之城-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json',portable(source,uid))
}
function normalizeBackups(last){
  if(!last||typeof last!=='object')return {}
  if('time' in last||'rev' in last)return activeId?{[activeId]:last}:{}
  return {...last}
}
function refreshDiskNote(){
  if(!folder){diskNote='';return}
  if(!folderOk){diskError=true;diskNote='已选择 '+folder.name+'。请点「立即备份」重新授权。';return}
  const b=activeId?backups[activeId]:null
  let note='已选择 '+folder.name
  if(b)note+=' · 上次备份 '+archiveTime(b.time)
  if(source&&(!b||b.rev!==revision)){
    diskError=true
    diskNote=note+'。当前账号版本尚未备份，请点击「立即备份」。'
  }else{
    diskError=false
    diskNote=source?note+(b?' · '+accountName(activeAccount())+' 已备份 '+b.count+' 抽':''):note
  }
}
function archiveStatus(){
  const label=$('#vaultLabel')
  if(label){
    label.textContent=historyError||diskError?'备份待处理':writing?'备份中…':folder?'长期备份':'本地数据'
    label.parentElement.classList.toggle('attention',!!historyError||!!diskError)
  }
  const info=$('#diskInfo')
  if(!info)return
  info.textContent=writing?'正在写入，请暂时不要关闭网页。':diskNote||(folder?'已选择 '+folder.name:'尚未选择备份文件夹')
  $('#historyInfo').textContent=historyError||'已保留 '+versions.length+' / 10 个版本。清除浏览器数据会删除这些版本，换电脑前请导出文件。'
  $('#diskActions').innerHTML=folder?
    '<button class="outline" onclick="writeNow()" '+(writing?'disabled':'')+'>立即备份</button><button onclick="disconnectFolder()" '+(writing?'disabled':'')+'>停止自动备份</button>':
    window.showDirectoryPicker?'<button class="gold" onclick="linkFolder()">选择备份文件夹</button>':'<p>此浏览器不支持文件夹备份，请使用新版 Edge 或 Chrome，或手动导出。</p>'
  $('#versionRows').replaceChildren()
  versions.forEach((v,i)=>{
    const row=document.createElement('div')
    row.className='row versionRow'
    const text=document.createElement('span')
    text.textContent=archiveTime(v.time)+' · '+v.rows.length+' 抽'+(v.uid?' · 尾号 '+v.uid.slice(-4):'')
    const btn=document.createElement('button')
    btn.textContent=v.rev===revision?'当前':'恢复'
    btn.disabled=v.rev===revision
    btn.onclick=()=>replaceArchive(v.rows,v.uid)
    row.append(text,btn);$('#versionRows').append(row)
  })
}
function manage(){
  const acc=activeAccount()
  const accText=acc?'当前账号：<b>'+escapeHTML(acc.name)+'</b>（'+(acc.uid?'UID 尾号 '+escapeHTML(acc.uid.slice(-6))+' · ':'')+acc.rows.length+' 抽）':'当前未选择账号，显示示例数据。'
  show('<h2>本地数据与备份</h2><p>'+accText+'。'+(source?'当前已保存 '+source.length+' 抽。':'当前显示示例，示例不会自动备份。')+'数据仅保存在本机。</p>'+
    '<div class="row"><button class="outline" onclick="accountMenu()">切换或管理账号</button><button class="outline" onclick="newAccount()">新建账号</button></div>'+
    '<h3>导出与恢复</h3><div class="row"><button class="outline" onclick="downloadArchive()" '+(source?'':'disabled')+'>导出 JSON</button><button class="outline" onclick="restoreFile()">从文件恢复</button></div>'+
    '<h3>文件夹自动备份</h3><p>选择专用文件夹后，每次导入、恢复或撤销都会另存一份完整 JSON。文件含抽卡明细及已有的 UID，请妥善保管。</p>'+
    '<p id="diskInfo" role="status"></p><div id="diskActions" class="row"></div>'+
    '<h3>浏览器历史版本</h3><p id="historyInfo"></p><div id="versionRows"></div>'+
    '<div class="row danger">'+(source?'<button onclick="clearLocal()">清空当前记录</button>':'')+'<button onclick="purgeHistory()">删除历史版本</button></div><p id="error" role="alert"></p>')
  dialog.classList.add('archive')
  archiveStatus()
}
function replaceArchive(list,id){
  if(!list?.length)return
  const acc=activeAccount()
  if(!confirm('恢复 '+list.length+' 抽'+(id?'（UID 尾号 '+id.slice(-4)+'）':'')+(acc?'到账号「'+acc.name+'」':'')+'？这会替换当前记录，并放弃尚未确认的识别结果。'))return
  const before={source,uid}
  try{persist(list,id)}catch(e){$('#error').textContent=e.message;return}
  batch.clear();marked.clear();undo=before
  notice('已恢复 '+list.length+' 抽',true)
}
function restoreFile(){
  const picker=document.createElement('input')
  picker.type='file';picker.accept='.json'
  picker.onchange=async()=>{
    try{
      const data=present(JSON.parse(await picker.files[0].text()))
      const list=normalizeRecords(data)
      replaceArchive(list.sort((a,b)=>b.t.localeCompare(a.t)),String(data.uid||data.role_id||data.roleId||''))
    }catch(e){if($('#error'))$('#error').textContent='恢复失败，请检查 JSON 文件。原记录未改变。'}
  }
  picker.click()
}
function clearLocal(){
  if(!confirm('清空当前账号的记录并返回示例？浏览器历史版本和文件夹备份仍保留。'))return
  try{persist(null,'')}catch(e){$('#error').textContent=e.message;return}
  batch.clear();marked.clear();undo=null;$('#toast').style.display='none'
}
async function purgeHistory(){
  if(!activeId){if($('#error'))$('#error').textContent='当前没有账号历史版本。';return}
  if(!confirm('永久删除当前账号在浏览器中的历史版本？当前记录和已写出的 JSON 文件将保留。'))return
  await archiveQueue
  try{
    await archiveStore(historyKey(activeId),null)
    versions=[];historyError='';undo=null;$('#toast').style.display='none'
  }catch{historyError='删除失败，请检查浏览器存储权限。'}
  archiveStatus()
}
async function linkFolder(){
  try{
    const chosen=await window.showDirectoryPicker({mode:'readwrite',id:'silverBackup'})
    await archiveQueue
    await archiveStore('folder',chosen)
    await archiveStore('last',null)
    folder=chosen;folderOk=true;backups={};diskError=false
    diskNote='已选择 '+folder.name+'，首次导入后自动备份。'
    if(source)queueWrite(source,uid,revision,activeId)
    archiveStatus()
  }catch(e){
    if(e.name!=='AbortError'){diskNote='无法保存文件夹授权，请改用手动导出。';diskError=true;archiveStatus()}
  }
}
async function disconnectFolder(){
  try{
    await archiveStore('folder',null)
    folder=null;folderOk=false;backups={};diskError=false;diskNote='已停止自动备份，之前的文件仍保留。'
  }catch{diskError=true;diskNote='停止失败，请重试。'}
  archiveStatus()
}
async function writeNow(){
  if(!source){diskNote='尚无个人数据，导入后将自动备份。';archiveStatus();return}
  try{
    if(await folder.requestPermission({mode:'readwrite'})!=='granted'){folderOk=false;throw Error()}
    folderOk=true
    queueWrite(source,uid,revision,activeId)
  }catch{diskError=true;diskNote='未获得写入权限，可重新授权或手动导出。';archiveStatus()}
}
async function writeCopy(list,id,rev,accountId=activeId){
  if(!folder||!list?.length)return
  writing=true;archiveStatus()
  try{
    if(await folder.queryPermission({mode:'readwrite'})!=='granted'){folderOk=false;throw Error()}
    folderOk=true
    const stamp=new Date().toISOString().replace(/[:.]/g,'-')
    const tag=String(id||'').slice(-6).replace(/[\\/:*?"<>|]/g,'')
    const filename='白银之城'+(tag?'-'+tag:'')+'-'+stamp+'-'+newId().slice(0,8)+'.json'
    const file=await folder.getFileHandle(filename,{create:true})
    const stream=await file.createWritable()
    const json=portable(list,id)
    await stream.write(json);await stream.close()
    if(await (await file.getFile()).text()!==json)throw Error()
    const last={rev,time:Date.now(),count:list.length}
    backups={...backups,[accountId]:last}
    await archiveStore('last',backups)
    if(accountId===activeId&&folder){
      diskNote=folder.name+' · '+accountName(accountById(accountId))+' 已备份 '+list.length+' 抽 · '+archiveTime(last.time)
      diskError=false
    }
  }catch{
    diskNote='文件夹备份未完成。请点击「立即备份」重新授权，或导出 JSON。'
    diskError=true
  }finally{writing=false;archiveStatus()}
}
let pendingSaves=0
function guardClosing(event){
  event.preventDefault()
  event.returnValue=true
}
function enqueueSave(action){
  if(++pendingSaves===1)window.addEventListener('beforeunload',guardClosing)
  archiveQueue=archiveQueue.then(action).catch(()=>{
    historyError='备份未完成，请手动导出 JSON。'
    archiveStatus()
  }).finally(()=>{
    if(--pendingSaves===0)window.removeEventListener('beforeunload',guardClosing)
  })
}
function queueWrite(list,id,rev,accountId=activeId){
  enqueueSave(()=>writeCopy(list,id,rev,accountId))
}
function snapshot(list,id,rev,time){
  return {rows:list,uid:id,rev,time}
}
function recordHistory(old,current,accountId=activeId){
  if(!accountId)return
  enqueueSave(async()=>{
    let stored
    if(accountId===activeId)stored=versions
    else{
      try{stored=(await archiveStore(historyKey(accountId)))||[]}catch{stored=[]}
    }
    const next=stored.slice()
    for(const v of [old,current]){
      if(v?.rows?.length&&!next.some(x=>x.rev===v.rev))next.unshift(v)
    }
    try{
      const trimmed=next.slice(0,10)
      await archiveStore(historyKey(accountId),trimmed)
      if(accountId===activeId){versions=trimmed;historyError=''}
    }catch{historyError='浏览器历史保存失败，请导出 JSON。'}
    archiveStatus()
    if(current)await writeCopy(current.rows,current.uid,current.rev,accountId)
  })
}
async function loadHistory(){
  if(!activeId){versions=[];return}
  const id=activeId
  try{
    let history=await archiveStore(historyKey(id))
    if(!history&&accounts[0]?.id===id){
      const legacy=await archiveStore('history')
      if(legacy?.length){
        history=legacy
        await archiveStore(historyKey(id),history)
        await archiveStore('history',null)
      }
    }
    if(id===activeId){versions=history||[];historyError=''}
  }catch{
    if(id===activeId){versions=[];historyError='无法读取历史版本，请使用 JSON 文件备份。'}
  }
}
async function loadArchive(){
  // Earlier versions could clear current rows while keeping recoverable history.
  if(!activeId){
    try{
      const legacy=await archiveStore('history')
      if(legacy?.length&&!activeId&&!localStorage.getItem(accountsKey)){
        const id=newId()
        const store={active:id,accounts:[normalizeAccount({id,name:'旧版历史',auto:true,rows:[]},0)]}
        writeStore(store)
        applyStore(store,id)
        render()
      }
    }catch{historyError='无法读取旧版历史版本，请检查浏览器存储设置。'}
  }
  await loadHistory()
  try{
    const [handle,last]=await Promise.all([archiveStore('folder'),archiveStore('last')])
    folder=handle||null
    backups=normalizeBackups(last)
    folderOk=folder?(await folder.queryPermission({mode:'readwrite'}).catch(()=>'denied'))==='granted':false
  }catch{historyError='无法读取历史版本，请使用 JSON 文件备份。'}
  refreshDiskNote()
  archiveStatus()
}
