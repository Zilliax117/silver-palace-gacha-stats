let uid='',undo,timer
function restore(){loadAccounts()}
function persist(list,id){
  const now=Date.now(),rev=list?newId():null
  const old=source?snapshot(source,uid,revision,now-1):null
  let store
  try{store=readStore()}catch{throw Error('现有存档不可读，请先检查浏览器存储。')}
  const index=store.accounts.findIndex(x=>x.id===activeId)
  if(activeId&&index<0)throw Error('账号已删除或迁移未完成，请先导出备份并刷新页面。')
  if(index>=0&&(store.accounts[index].rev||null)!==(revision||null))throw Error('存档已在其他窗口更改，请刷新后重试。')
  let acc=index>=0?store.accounts[index]:null
  if(!acc){
    if(!list)return
    acc={id:newId(),name:autoName(String(id||''),store.accounts.length+1),auto:true,uid:'',rows:[],rev:null,updatedAt:now}
    store.accounts.push(acc)
  }
  const at=store.accounts.findIndex(x=>x.id===acc.id)+1
  if(list){
    acc.rows=list;acc.uid=String(id||'');acc.rev=rev;acc.updatedAt=now
    if(acc.auto)acc.name=autoName(acc.uid,at)
  }else{
    acc.rows=[];acc.uid='';acc.rev=null;acc.updatedAt=now
    if(acc.auto)acc.name=autoName('',at)
  }
  store.active=acc.id
  try{writeStore(store)}catch{throw Error('当前存档未写入，请检查浏览器存储空间。原数据保留。')}
  accounts=store.accounts;activeId=acc.id
  revision=rev;uid=list?String(id||''):'';source=list||undefined
  recordHistory(old,list?snapshot(list,uid,rev,now):null,acc.id)
  dialog.close();selectPool(0);go('home')
}
function notice(msg,canUndo=false){
  clearTimeout(timer)
  const toast=$('#toast')
  toast.textContent=msg
  if(canUndo){
    const btn=document.createElement('button')
    btn.textContent='撤销'
    btn.onclick=()=>{try{if(undo)persist(undo.source,undo.uid);undo=null;notice('已恢复导入前的数据')}catch(e){notice(e.message)}}
    toast.append(btn)
  }
  toast.style.display='flex'
  timer=setTimeout(()=>toast.style.display='none',8000)
}
function importer(){
  if(batch.size)return review()
  show('<h2>导入破幕记录</h2><p>在这里按 <kbd>Ctrl</kbd> + <kbd>V</kbd> 粘贴游戏里全选复制的破幕记录（含页码）或同步码，或直接拖入记录文件。重复导入只补充新增记录。</p><button id="drop" onclick="choose()">'+I('file-up')+'选择 JSON、CSV 或 Excel 文件</button><textarea aria-label="破幕记录或同步码" rows="3" placeholder="粘贴游戏记录、SPT1 同步码、JSON 或带表头的表格"></textarea><p id="error" role="alert"></p><div class="row"><button onclick="template()">下载表格模板</button><button class="gold" onclick="parseText(box.querySelector(&quot;textarea&quot;).value)">导入记录</button></div>')
  $('#body textarea').focus()
}
function choose(){ $('#file').value='';$('#file').click() }
function fail(e){
  if(!dialog.open||!$('#error'))importer()
  $('#error').textContent='未导入 · '+(e instanceof SyntaxError?'JSON 格式不完整，请重新复制':e.message)
}
function present(data){
  if(data.accounts){
    if(!Array.isArray(data.accounts)||data.accounts.length!==1)throw Error('请选择单个账号的备份')
    data=data.accounts[0]
  }
  if(data.pools&&!Array.isArray(data.pools)){
    data.pools=Object.entries(data.pools).map(([id,g])=>({...g,pool_id:g.pool_id??g.poolId??id,records:g.records&&!Array.isArray(g.records)?[g.records]:g.records||[]}))
  }
  return data
}
async function decodeCode(v){
  try{
    const bytes=Uint8Array.from(atob(v.slice(5).replace(/\s/g,'').replace(/-/g,'+').replace(/_/g,'/')),s=>s.charCodeAt(0))
    const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
    const chunks=[]
    let size=0
    while(true){
      const {value,done}=await reader.read()
      if(done)break
      if((size+=value.length)>16000000){reader.cancel();throw Error()}
      chunks.push(value)
    }
    return JSON.parse(await new Blob(chunks).text())
  }catch{throw Error('同步码不完整或格式不符，请重新复制完整的 SPT1 同步码')}
}
async function parseText(v,html){
  try{
    v=v.trim()
    if(!v)throw Error('请先粘贴同步码或选择文件')
    if(/破幕时间/.test(v)&&!v.startsWith('{')&&!v.startsWith('['))return collectPages(v,html)
    if(/^SPT1:/i.test(v))apply(await decodeCode(v))
    else if(/^[\[{]/.test(v))apply(JSON.parse(v))
    else if(/^(https?:|.*(?:token|ticket|sign)=)/i.test(v))throw Error('请使用记录文件或同步码，勿粘贴登录链接')
    else sheet(v,'string')
  }catch(e){fail(e)}
}
function merge(result,data){
  let id=String(data.uid??data.role_id??data.roleId??'').trim()
  if(id==='default')id=''
  if(uid&&id&&uid!==id){
    const other=accounts.find(a=>a.uid===id)
    throw Error('该文件属于另一个 UID'+(other?'（账号「'+other.name+'」）':'')+'。为防止混入，请先通过标题上方的账号标签切换到对应账号，或新建账号后再导入')
  }
  const existing=(source||[]).map(x=>({...x}))
  let upgraded=0
  const counts=new Map(),added=[]
  const identity=x=>JSON.stringify([x.p,x.t,x.n])
  for(const x of existing){
    const k=identity(x)
    if(!counts.has(k))counts.set(k,[])
    counts.get(k).push(x)
  }
  for(const x of result){
    const k=identity(x)
    const match=counts.get(k)?.pop()
    if(match){if((!match.r&&x.r)||(!match.up&&x.up)||(!match.upKnown&&x.upKnown)){match.r ||= x.r;match.up ||= x.up;match.upKnown ||= x.upKnown;upgraded++}}
    else added.push(x)
  }
  if(!added.length&&!upgraded){dialog.close();notice('已是最新 · '+result.length+' 条记录均已保存');return}
  if(source&&(!uid||!id)&&!confirm('部分数据缺少 UID。确认属于同一账号，合并新增的 '+added.length+' 抽？'))return
  const next=[...added,...existing].sort((a,b)=>b.t.localeCompare(a.t))
  undo={source,uid}
  persist(next,id||uid)
  notice((upgraded?'补全 '+upgraded+' 抽信息 · ':'')+'新增 '+added.length+' 抽 · 跳过重复 '+(result.length-added.length)+' 抽 · 共 '+next.length+' 抽',true)
}
document.addEventListener('paste',e=>{
  if(live)return
  if(e.target.matches?.('input:not([type=file]),[contenteditable=true]'))return
  const file=e.clipboardData.files[0],v=e.clipboardData.getData('text').trim()
  if(!file&&!v)return
  e.preventDefault()
  if(file)readFile(file)
  else parseText(v,e.clipboardData.getData('text/html'))
})
document.addEventListener('dragover',e=>{
  e.preventDefault()
  if(e.dataTransfer.types.includes('Files'))document.body.classList.add('drag')
})
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('drag')})
document.addEventListener('drop',e=>{
  e.preventDefault()
  document.body.classList.remove('drag')
  if(live)return
  if(e.dataTransfer.files.length>1)return fail(Error('请每次拖入一个文件'))
  readFile(e.dataTransfer.files[0])
})
restore();let archiveQueue=loadArchive();render();highlight()


