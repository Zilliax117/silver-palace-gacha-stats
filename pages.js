const batch=new Map(),marked=new Map()
function collectPages(v,html){
  const pending=new Map(batch)
  const rich=new Map(),ups=new Set()
  if(html){
    const fragment=document.createElement('template')
    fragment.innerHTML=html
    fragment.content.querySelectorAll('.normal,.purple,.purple-up,.yellow,.yellow-up').forEach(el=>{
      const n=el.textContent.trim()
      const r=el.matches('.yellow,.yellow-up')?5:el.matches('.normal')?3:4
      if(n)rich.set(n,r);if(el.matches('.yellow-up,.purple-up'))ups.add(n)
    })
  }
  const pattern=/类型\s+名称\s+破幕类型\s+破幕时间\s+([\s\S]*?)\s+(\d+)\s*\/\s*(\d+)(?=\s|$)/g
  let latest='',matches=0
  for(const [,body,a,b] of v.matchAll(pattern)){
    matches++
    const number=+a,total=+b,lines=body.trim().split(/[\r\n\t]+/).map(s=>s.trim()).filter(Boolean)
    if(!number||number>total||total>10000||lines.length%4||!lines.length)throw Error('记录不完整，请在游戏中全选后复制')
    const list=[]
    for(let j=0;j<lines.length;j+=4){
      const [kind,n,poolName,t]=lines.slice(j,j+4),p=names.indexOf(poolName)
      const date=new Date(t.replace(' ','T')+'Z')
      if(p<1||!kind||!n||isNaN(date)||date.toISOString().slice(0,19).replace('T',' ')!==t)throw Error('无法识别卡池或时间，请复制完整页面')
      list.push({n,p,t,up:ups.has(n),upKnown:rich.has(n),r:rich.get(n)||0})
    }
    const p=list[0].p,key=p+'-'+number,old=pending.get(key)
    const signature=l=>JSON.stringify(l.map(x=>[x.n,x.p,x.t]))
    if(list.some(x=>x.p!==p)||[...pending.values()].some(x=>x.p===p&&x.total!==total)||old&&signature(old.list)!==signature(list))throw Error('同一页内容或总页数已改变，请先完成上一批导入')
    if(old)list.forEach((x,i)=>{x.r ||= old.list[i].r;x.up ||= old.list[i].up;x.upKnown ||= old.list[i].upKnown})
    pending.set(key,{p,number,total,list})
    latest=names[p]+' · 第 '+number+' 页 · '+list.length+' 抽'+(old?'（已收录）':'')
  }
  if(!matches||matches!==(v.match(/破幕时间/g)||[]).length)throw Error('缺少完整表头或页码，请使用 Ctrl+A 全选游戏记录')
  for(const [k,x] of pending)batch.set(k,x)
  review(latest)
}
function batchRows(){
  const list=[...batch.values()].sort((a,b)=>a.number-b.number).flatMap(x=>x.list)
  const known=new Map([...(source||[]),...list].filter(x=>x.r).map(x=>[x.n,x.r]))
  return list.map(x=>({...x,r:x.r||marked.get(x.n)||known.get(x.n)||0}))
}
function review(latest=''){
  const list=batchRows(),unknown=list.filter(x=>!x.r).length
  let status=''
  for(const p of new Set(list.map(x=>x.p))){
    const group=[...batch.values()].filter(x=>x.p===p),total=group[0].total
    const missing=[]
    for(let i=1;i<=total;i++){
      if(batch.has(p+'-'+i))continue
      let j=i
      while(j<total&&!batch.has(p+'-'+(j+1)))j++
      missing.push(i===j?i:i+'–'+j)
      i=j
    }
    status+='<div class="poolProgress"><b>'+names[p]+'</b><progress aria-label="'+names[p]+'" value="'+group.length+'" max="'+total+'"></progress><span>'+group.length+' / '+total+' 页</span></div><small class="missing">'+(missing.length?'缺第 '+missing.join('、')+' 页':'已收齐')+'</small>'
  }
  show('<h2>核对记录</h2><p>仅导入同一账号的记录。可继续共享或按 Ctrl+V 补页。</p><div style="color:var(--gold)">'+latest+'</div>'+status+'<p id="error"></p><p>共 '+list.length+' 抽'+(unknown?'，其中 '+unknown+' 抽缺少星级。可手动标注或保留未知。':'')+'</p><div id="scans"></div><details id="starDetails"><summary>核对名称与星级</summary><div id="marks"></div></details><div class="row" style="margin-top:18px"><button onclick="clearPages()">清空</button><button onclick="startLive()">继续共享</button><button class="gold" onclick="finishPages()">导入这 '+list.length+' 抽</button></div>')
  dialog.classList.add('reviewing')
  editScans()
  for(const [n,r] of new Map(list.map(x=>[x.n,x.r]))){
    const row=document.createElement('p'),select=document.createElement('select')
    row.className='row';row.textContent=n
    if([...batch.values()].some(g=>g.list.some(x=>x.n===n&&x.r)))row.append(r+' 星')
    else{
      for(const v of [0,5,4,3])select.add(new Option(v?v+' 星':'未知',v,false,r===v))
      select.onchange=()=>{marked.set(n,+select.value);review(latest);$('#starDetails').open=true}
      row.append(select)
    }
    $('#marks').append(row)
  }
}
function clearPages(){batch.clear();marked.clear();dialog.close()}
function finishPages(){
  try{
    for(const x of batchRows()){
      const d=new Date(x.t.replace(' ','T')+'Z')
      if(!x.n||isNaN(d)||d.toISOString().slice(0,19).replace('T',' ')!==x.t)throw Error('请核对名称和时间')
    }
    merge(batchRows(),{});if(!dialog.open)clearPages()}catch(e){fail(e)}
}

