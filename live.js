let live
function halt(){
 const s=live
 if(!s)return
 live=null
 s.stream?.getTracks().forEach(t=>t.stop())
 clearInterval(s.clock)
 s.worker?.terminate();s.audio?.close()
 s.video.srcObject=null
}
function endLive(){
 halt()
 if(batch.size)review()
 else dialog.close()
}
dialog.addEventListener('close',()=>{if(!dialog.open)halt()})
function statusLive(msg){
 if($('#scanStatus'))$('#scanStatus').textContent=msg
}
function showProgress(){
 const out=$('#scanCount')
 if(!out)return
 out.textContent=batch.size+' 页 · '+batchRows().length+' 抽'
 $('#progressList').innerHTML=names.slice(1).map((n,i)=>{
   let g=[...batch.values()].filter(x=>x.p===i+1)
   return g.length?'<div class="poolProgress"><span>'+n+'</span><progress aria-label="'+n+'" value="'+g.length+'" max="'+g[0].total+'"></progress><span>'+g.length+' / '+g[0].total+' 页</span></div>':''
 }).filter(Boolean).join('')
}
// Exact matches only. Selected text can lose its original rarity colour.
const threeStarMotives=new Set('硬币之谜 醇厚之谜 异类之谜 狂速之谜 守护之谜 挽歌之谜 铅弹之谜 刃风之谜 糊涂之谜 馥郁之谜 螯肢之谜 尖啸之谜 重金之谜 炮声之谜 秘教之谜 断尾之谜 功勋之谜 宝匣之谜'.split(' '))
function receive(result){
 if(result.error)throw Error('识别组件加载失败，请使用新版 Edge 或 Chrome')
 const m=result.page[0].replace(/\s/g,'').match(/^(\d+)[/／](\d+)$/)
 const p=names.indexOf(result.pool[0].replace(/\s/g,''))
 if(!m||p<1||+m[1]<1||+m[2]<+m[1]||+m[2]>2000||result.page[1]<.55)throw Error('页码或卡池不清晰，请停留在完整的记录页')
 const number=+m[1],total=+m[2],id=p+'-'+number
 const list=result.list.map(({n,t,rank,up})=>{
   const a=t[0].replace(/\D/g,'')
   if(a.length!==14||!n[0].trim())throw Error('有文字未读清，请放大游戏窗口后重试')
   const time=a.replace(/(....)(..)(..)(..)(..)(..)/,'$1-$2-$3 $4:$5:$6')
   const d=new Date(time.replace(' ','T')+'Z')
   if(isNaN(d)||d.toISOString().slice(0,19).replace('T',' ')!==time||+a.slice(0,4)<2025||+a.slice(0,4)>new Date().getFullYear()+1)throw Error('时间识别异常，请保持画面清晰')
   const name=n[0].trim(),clean=name.replace(/\s/g,'')
   const knownThree=!up&&threeStarMotives.has(clean)&&n[1]>=.75
   return {p,n:knownThree?clean:name,t:time,r:rank||(knownThree?3:0),up:!!up,upKnown:true}
 })
 if(!list.length||number<total&&list.length!==5)throw Error('未读全当前页，请等待画面稳定')
 if([...batch.values()].some(g=>g.p===p&&g.total!==total))throw Error('页数发生变化，请先核对本批记录')
 if(batch.has(id)){
   const prev=batch.get(id)
   if(prev.list.map(x=>x.n+x.t).join()!==list.map(x=>x.n+x.t).join())throw Error('同一页出现不同内容，请在核对时检查或移除重扫')
 }else {
   batch.set(id,{number,total,p,list,scan:true})
   const a=live?.audio
   if(a&&$('#bell')?.checked){
     const tone=a.createOscillator(),volume=a.createGain()
     tone.frequency.value=740
     volume.gain.setValueAtTime(.06,a.currentTime)
     volume.gain.exponentialRampToValueAtTime(.001,a.currentTime+.18)
     tone.connect(volume).connect(a.destination)
     tone.start();tone.stop(a.currentTime+.2)
   }
 }
 showProgress()
 statusLive('已收录 '+names[p]+' 第 '+number+' / '+total+' 页，可以翻页')
 $('#lastRead').replaceChildren(...list.map(x=>{
   const item=document.createElement('span')
   item.dataset.rank=x.r
   item.textContent=x.n+(x.r?' '+x.r+'★':'')+(x.up?' UP':'')
   return item
 }))
}
function signature(c){
 const d=c.getContext('2d').getImageData(0,0,1268,520).data
 let hash=1
 for(const [x,y,w,h] of [[585,454,100,42],[655,179,152,23],[340,177,160,230],[922,179,213,230]]){
  for(let i=y;i<y+h;i+=2)for(let j=x;j<x+w;j+=2)
    hash=(Math.imul(hash,31)+(d[4*(i*1268+j)]<128?1:0))|0
 }
 return hash
}
let engineLoad
function loadRecognitionEngine(){
 if(typeof runtime==='string')return Promise.resolve()
 if(!engineLoad)engineLoad=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='engine.js'
  script.onload=()=>typeof runtime==='string'?resolve():reject(Error('识别组件不可用'))
  script.onerror=()=>reject(Error('下载识别组件失败'))
  document.head.append(script)
 }).catch(error=>{engineLoad=null;throw error})
 return engineLoad
}
async function startLive(){
 if(live)return
 if(!navigator.mediaDevices?.getDisplayMedia)return show('<h2>浏览器不支持共享</h2><p>请用新版 Edge 或 Chrome 打开本地 HTML，或通过 HTTPS 访问。</p>')
 const s=live={video:document.createElement('video'),queue:[],pending:new Set()}
 s.video.muted=true
 try{
  const request=navigator.mediaDevices.getDisplayMedia({video:{displaySurface:'window',frameRate:{ideal:8}},audio:false})
  show('<h2>实时识别</h2><p id="scanStatus" role="status">请选择白银之城游戏窗口</p><canvas id="panel" width="1268" height="520"></canvas><div class="row"><b id="scanCount"></b><button id="retry">重新识别当前页</button></div><div id="progressList"></div><div id="lastRead"></div><p>取消文字选中，听到提示音再翻页。请勿最小化浏览器，画面仅在本机处理。</p><div class="row"><label><input type="checkbox" id="bell" checked> 收录提示音</label><button id="finish" class="gold" onclick="finishScan()">停止并核对</button></div>')
  dialog.classList.add('scanning')
  try{s.audio=new AudioContext();s.audio.resume().catch(()=>{})}catch{}
  showProgress()
  const stream=await request
  if(s!==live){stream.getTracks().forEach(t=>t.stop());return}
  s.stream=stream
  stream.getVideoTracks()[0].contentHint='detail'
  stream.getVideoTracks()[0].onended=finishScan
  s.video.srcObject=stream
  await s.video.play()
  if(s!==live)return
  if(typeof runtime!=='string'){
   statusLive('正在加载本地识别组件，首次下载约 29 MB…')
   try{await loadRecognitionEngine()}catch{
    if(s!==live)return
    halt()
    show('<h2>识别组件加载失败</h2><p>请检查网络后重试，也可以直接粘贴记录或导入文件。</p><div class="row"><button onclick="importer()">其他导入</button><button class="gold" onclick="dialog.close();startLive()">重新共享</button></div>')
    return
   }
   if(s!==live)return
  }
  s.worker=makeReader()
  const c=$('#panel')
  statusLive('正在定位破幕记录，请不要遮挡窗口')
  const next=()=>{
    if(s.busy||s!==live)return
    if(!s.queue.length){if(s.finishing)endLive();return}
    const job=s.queue.shift()
    s.busy=job
    s.worker.postMessage({frame:job.frame,retry:job.retry},[job.frame])
  }
  s.worker.onmessage=e=>{
    if(s!==live)return
    try{receive(e.data)}catch(err){
      const job=s.busy
      if(!job.retry&&!s.finishing&&job.hash===s.sent&&s.prev===job.hash&&!e.data.error){
        s.retryHash=job.hash
        s.sent=null
        statusLive('正在增强文字对比度并重试，请暂时不要翻页')
      }else statusLive(err.message)
    }
    s.pending.delete(s.busy.hash)
    s.busy=null
    next()
  }
  s.worker.onerror=()=>{halt();statusLive('本地识别组件无法运行，请更换浏览器或直接粘贴记录')}
  $('#retry').onclick=()=>{s.sent=null;s.prev=null;s.retryHash=null}
  s.clock=setInterval(async()=>{
    if(s!==live||s.finishing||s.capturing)return
    if(!extractPanel(s.video,c)){
      c.getContext('2d').clearRect(0,0,c.width,c.height)
      s.prev=null
      if(!s.busy)statusLive('未找到表格，请共享完整游戏窗口并打开破幕记录')
      return
    }
    const hash=signature(c)
    if(hash!==s.prev){s.prev=hash;return}
    if(hash===s.sent||s.pending.has(hash)||s.queue.length>=30)return
    const retry=hash===s.retryHash
    s.retryHash=null
    s.sent=hash;s.pending.add(hash);s.capturing=true
    try{
      const frame=await createImageBitmap(c)
      if(s!==live){frame.close();return}
      s.queue.push({frame,hash,retry})
      statusLive('正在识别…'+(s.queue.length>1?' 待处理 '+s.queue.length+' 页':''))
    }finally{s.capturing=false;next()}
  },230)
 }catch(e){
  if(s!==live)return
  halt()
  show('<h2>未开始共享</h2><p>'+(e.name==='NotAllowedError'?'已取消或未获授权。请在浏览器弹窗中选择游戏窗口。':'请检查系统录屏权限，使用窗口化模式和新版 Edge 或 Chrome。')+'</p><button class="gold" onclick="dialog.close();startLive()">重新选择窗口</button>')
 }
}
function finishScan(){
 const s=live
 if(!s)return endLive()
 s.finishing=true
 clearInterval(s.clock)
 s.stream?.getTracks().forEach(t=>t.stop())
 if(!s.busy&&!s.capturing)endLive()
 else statusLive('共享已停止，正在处理剩余画面…')
}
function editScans(){
 const root=$('#scans')
 if(!root)return
 for(const [id,g] of batch){
  if(!g.scan)continue
  const block=document.createElement('details')
  const head=document.createElement('summary')
  head.textContent=names[g.p]+' · 第 '+g.number+' 页　'+g.list.map(x=>x.n).join('、')
  block.append(head)
  for(const x of g.list){
    const div=document.createElement('div')
    div.className='row editrow'
    for(const key of ['n','t']){
      const input=document.createElement('input')
      input.value=x[key];input.setAttribute('aria-label',key==='n'?'物品名称':'破幕时间')
      input.oninput=()=>x[key]=input.value.trim()
      div.append(input)
    }
    const rarity=document.createElement('select')
    rarity.setAttribute('aria-label','星级')
    for(const r of [0,5,4,3])rarity.add(new Option(r?r+'★':'未知',r,false,r===x.r))
    rarity.dataset.rank=x.r;rarity.onchange=()=>{x.r=+rarity.value;rarity.dataset.rank=x.r}
    const up=document.createElement('button')
    up.textContent=x.up?'UP':'—'
    up.title='切换当期 UP 标记';up.setAttribute('aria-pressed',!!x.up)
    up.onclick=()=>{x.up=!x.up;x.upKnown=true;up.setAttribute('aria-pressed',x.up);up.textContent=x.up?'UP':'—'}
    div.append(rarity,up)
    block.append(div)
  }
  const remove=document.createElement('button')
  remove.textContent='移除此页'
  remove.onclick=()=>{batch.delete(id);if(batch.size)review();else dialog.close()}
  block.append(remove);root.append(block)
 }
}
