// Multi-account switcher. Records stay in localStorage (one atomic store); history is per account in IndexedDB.
const accountsKey='silver-accounts-v1'
let accounts=[],activeId=''
const newId=()=>crypto.randomUUID?crypto.randomUUID():'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)
const autoName=(uid,n)=>uid?uid:'账号 '+n
const escapeAttr=v=>escapeHTML(v).replaceAll('"','&quot;')
function normalizeAccount(a,i){
  if(!a||typeof a!=='object')return null
  const id=typeof a.id==='string'&&a.id?a.id:newId()
  const uid=String(a.uid||'')
  const rows=Array.isArray(a.rows)?a.rows:[]
  const name=uid&&a.auto!==false?uid:typeof a.name==='string'&&a.name.trim()?a.name.trim().slice(0,24):autoName(uid,i+1)
  return {id,name,auto:a.auto!==false,uid,rows,rev:a.rev||null,updatedAt:+a.updatedAt||0}
}
function readStore(){
  const raw=localStorage.getItem(accountsKey)
  if(!raw)return {active:'',accounts:[]}
  const data=JSON.parse(raw)
  if(!Array.isArray(data?.accounts)||data.accounts.some(a=>!a||!Array.isArray(a.rows)||!/^[-\w]+$/.test(a.id||'')))throw Error('账号存档格式异常')
  const list=Array.isArray(data?.accounts)?data.accounts.map(normalizeAccount).filter(Boolean):[]
  return {active:typeof data?.active==='string'?data.active:'',accounts:list}
}
function writeStore(store){localStorage.setItem(accountsKey,JSON.stringify({active:store.active,accounts:store.accounts}))}
function activeAccount(){return accounts.find(a=>a.id===activeId)}
function accountById(id){return accounts.find(a=>a.id===id)}
function accountName(acc){return acc?acc.name:'账号'}
function applyStore(store,id){
  accounts=store.accounts
  activeId=id&&accounts.some(a=>a.id===id)?id:''
  const acc=activeAccount()
  source=acc&&acc.rows.length?acc.rows:undefined
  uid=acc?.uid||''
  revision=acc?.rev??null
}
function loadAccounts(){
  let store={active:'',accounts:[]}
  try{store=readStore()}catch{notice('浏览器无法读取账号存档，请检查存储设置');return}
  try{
    const raw=localStorage.getItem(key)
    if(raw){
      let legacy
      try{legacy=JSON.parse(raw)}catch{notice('浏览器无法读取本地存档，请检查存储设置')}
      if(legacy!==undefined){
        const rows=Array.isArray(legacy)?legacy:Array.isArray(legacy?.rows)?legacy.rows:[]
        const id=Array.isArray(legacy)?'':String(legacy?.uid||'')
        const rev=Array.isArray(legacy)?'legacy':legacy?.rev||'legacy'
        if(rows.length||id){
          const same=store.accounts.some(a=>a.uid===id&&a.rev===rev&&a.rows.length===rows.length&&JSON.stringify(a.rows)===JSON.stringify(rows))
          if(!same){
            const acc={id:newId(),name:autoName(id,store.accounts.length+1),auto:true,uid:id,rows,rev,updatedAt:Date.now()}
            store.accounts.push(acc)
            if(!store.active)store.active=acc.id
          }
        }
        if(!store.accounts.some(a=>a.id===store.active))store.active=store.accounts[0]?.id||''
        try{writeStore(store);localStorage.removeItem(key)}catch{notice('旧存档已读取，但迁移保存失败，请检查浏览器存储空间')}
      }
    }
  }catch{}
  if(!store.accounts.some(a=>a.id===store.active))store.active=store.accounts[0]?.id||''
  applyStore(store,store.active)
}
function accountMenu(){
  const rows=accounts.length?accounts.map(a=>{
    const current=a.id===activeId
    return '<div class="accountRow'+(current?' active':'')+'"><div class="accountInfo"><b>'+escapeHTML(a.name)+'</b><small>'+(a.uid&&!a.auto?'UID 尾号 '+escapeHTML(a.uid.slice(-6))+' · ':'')+a.rows.length+' 抽'+(current?' · 当前':'')+'</small></div><div class="accountActions">'+(current?'':'<button onclick="switchAccount(\''+a.id+'\')">切换</button>')+'<button onclick="renameAccount(\''+a.id+'\')">改名</button><button onclick="removeAccount(\''+a.id+'\')">删除</button></div></div>'
  }).join(''):'<p class="empty">还没有账号。导入记录后会自动创建，也可以先新建账号再导入。</p>'
  show('<h2>切换账号</h2><p>每个账号独立保存抽卡记录、UID 和历史版本，切换时不会混合数据。</p><div id="accountRows">'+rows+'</div><div class="row" style="margin-top:18px"><button class="gold" onclick="newAccount()">新建账号</button>'+(activeAccount()?'<button class="outline" onclick="manage()">备份与本地数据</button>':'')+'</div>')
}
async function switchAccount(id){
  if(id===activeId){dialog.close();return}
  await archiveQueue
  let store
  try{store=readStore()}catch{notice('浏览器无法读取账号存档');return}
  if(!store.accounts.some(a=>a.id===id)){notice('账号不存在，可能已在其他窗口删除');return}
  store.active=id
  try{writeStore(store)}catch{notice('账号切换失败，请检查浏览器存储空间');return}
  applyStore(store,id)
  undo=null;batch.clear();marked.clear()
  versions=[];historyError=''
  dialog.close()
  $('#toast').style.display='none'
  archiveQueue=loadHistory()
  refreshDiskNote();archiveStatus()
  selectPool(0)
  notice('已切换到「'+accountName(activeAccount())+'」')
}
async function newAccount(){
  await archiveQueue
  let store
  try{store=readStore()}catch{notice('浏览器无法读取账号存档，已取消新建');return}
  const acc={id:newId(),name:autoName('',store.accounts.length+1),auto:true,uid:'',rows:[],rev:null,updatedAt:Date.now()}
  store.accounts.push(acc);store.active=acc.id
  try{writeStore(store)}catch{notice('新建账号失败，请检查浏览器存储空间');return}
  applyStore(store,acc.id)
  undo=null;batch.clear();marked.clear()
  versions=[];historyError=''
  dialog.close()
  archiveQueue=loadHistory()
  refreshDiskNote()
  selectPool(0)
  importer()
}
function renameAccount(id){
  const acc=accountById(id)
  if(!acc)return
  show('<h2>重命名账号</h2><p>名称仅保存在当前浏览器。</p><label class="nameField">账号名称<input id="accountName" maxlength="24" value="'+escapeAttr(acc.name)+'"></label><p id="error" role="alert"></p><div class="row"><button onclick="accountMenu()">取消</button><button class="gold" onclick="saveAccountName(\''+id+'\')">保存</button></div>')
  const input=$('#accountName')
  input.focus();input.select()
  input.onkeydown=e=>{if(e.key==='Enter')saveAccountName(id)}
}
function saveAccountName(id){
  const input=$('#accountName'),v=input.value.trim().slice(0,24)
  if(!v){$('#error').textContent='请输入账号名称';return}
  let store
  try{store=readStore()}catch{$('#error').textContent='账号存档不可读';return}
  const acc=store.accounts.find(a=>a.id===id)
  if(!acc){$('#error').textContent='账号不存在，请刷新页面';return}
  acc.name=v;acc.auto=false
  try{writeStore(store)}catch{$('#error').textContent='保存失败，请检查浏览器存储空间';return}
  accounts=store.accounts
  if(id===activeId)render()
  accountMenu()
}
async function removeAccount(id){
  const acc=accountById(id)
  if(!acc)return
  if(!confirm('删除账号「'+acc.name+'」？该账号的浏览器历史版本也会删除，已写出的 JSON 备份文件不受影响。'))return
  await archiveQueue
  let store
  try{store=readStore()}catch{notice('浏览器无法读取账号存档');return}
  const i=store.accounts.findIndex(a=>a.id===id)
  if(i<0){accountMenu();return}
  const wasActive=activeId===id
  store.accounts.splice(i,1)
  if(wasActive)store.active=store.accounts[0]?.id||''
  try{writeStore(store)}catch{notice('删除失败，请检查浏览器存储空间');return}
  if(wasActive){
    applyStore(store,store.active)
    undo=null;batch.clear();marked.clear()
    versions=[];historyError=''
  }else accounts=store.accounts
  if(backups[id]){delete backups[id];archiveStore('last',backups).catch(()=>{})}
  archiveQueue=(async()=>{await archiveStore(historyKey(id),null);if(wasActive)await loadHistory()})()
  await archiveQueue
  refreshDiskNote()
  if(wasActive)selectPool(0)
  archiveStatus()
  accountMenu()
  notice('已删除账号')
}
