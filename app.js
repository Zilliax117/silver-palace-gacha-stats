const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],I=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons(),dialog=$('dialog'),box=$('#body'),names=['全部卡池','限时剧目','限时独白','固定剧目','固定独白','首演剧目'],ids=[0,2001,3001,1001,1002,4001],colors=['#93b6ff','#edcb8b','#c4a0fc','#80dbcc'],key='silver-v1',escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let pool=0,slide=0,page=0,rank=0,query='',source,rows,origin,active=0
const demo=[]
;[10,20,0,10,30,20,40,10,0,20,10,30,0,20,10,20,10,40,20,30,60,20,10,40,30,70,40,20,50,30].forEach((n,i)=>{
for(let j=0;j<n;j++){
let k=demo.length,p=k<50?5:k<120?4:k<220?3:k<300?2:1
const hits={38:'汀思黎',100:'镜中你我之谜',137:'库拉蒂',198:'摩戈',277:'灰姑娘之谜',319:'雷可司',399:'灰姑娘',434:'红蔷薇',510:'馨西亚二世',527:'灰姑娘',604:'库拉蒂',640:'灰姑娘',701:'灰姑娘'}
const r=hits[k]?5:k%9===0?4:3
const reward=p===2||p===4?(r===4?'求知欲之谜':'硬币之谜'):(r===4?'法索':'破幕道具')
demo.unshift({p,r,up:[277,399,434,527,640,701].includes(k),upKnown:true,t:new Date(Date.UTC(2026,10,23+i,18,Math.floor(j/10),j%10)).toISOString().slice(0,19).replace('T',' '),n:hits[k]||reward})
}})
function render(){
let data=source||demo
rows=data.filter(x=>!pool||x.p===pool)
const acc=activeAccount()
$('#mode').textContent=source?(acc?acc.name:(uid||'本地数据')):'示例数据'
$('#mode').title=acc?'当前账号：'+acc.name+(acc.uid&&!acc.auto?' · UID 尾号 '+acc.uid.slice(-6):'')+'。点击切换账号':'示例数据 · 点击切换或新建账号'
$('#dates').innerHTML=I('calendar-days')+(data.length?[...new Set([data.at(-1).t.slice(0,10),data[0].t.slice(0,10)])].join(' — ').replaceAll('-','.'):'暂无记录')
$('#tabs').innerHTML=names.slice(0,5).map((n,i)=>'<button aria-pressed="'+(pool===i)+'" class="'+(pool===i?'active':'')+'" onclick="selectPool('+i+')">'+I(['layers','sparkles','swords','user-round','shield','gem'][i])+n+'</button>').join('')
let five=count(5),four=count(4)
$('#stats').innerHTML=['总抽数','五星数量','四星数量','五星平均抽数'].map((n,i)=>'<article tabindex="0" role="button" class="stat" style="--c:'+colors[i]+'" onclick="details('+i+',this)" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.click()}"><div class="medal">'+I(['tickets','star','gem','chart-no-axes-combined'][i])+'</div><div><div class="label">'+n+'</div><strong>'+[rows.length,count(0)?'≥ '+five:five,count(0)?'≥ '+four:four,!count(0)&&five?(rows.length/five).toFixed(1):'—'][i]+' <small>'+['抽','个','个','抽'][i]+'</small></strong></div></article>').join('')
report(data);logs();icons();const tab=$('#tabs .active');$('#tabs').scrollLeft=tab.offsetLeft-($('#tabs').clientWidth-tab.offsetWidth)/2
all('.stat,#pools,#logs').forEach((a,i)=>{a.style.animationDelay=i%4*65+'ms';observer.observe(a)})
}
const observer=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){e.target.classList.add('enter');observer.unobserve(e.target)}}))
function count(r){return rows.filter(x=>x.r===r).length}
function selectPool(i){pool=i;slide=Math.max(0,i-1);page=rank=0;query='';render()}
function logs(){
$('#logs').innerHTML='<div class="row"><h3>'+I('scroll-text')+'抽卡记录</h3><input aria-label="搜索名称" placeholder="搜索名称" oninput="query=this.value;page=0;table()"><select aria-label="筛选星级" onchange="rank=+this.value;page=0;table()">'+[0,5,4,3,-1].map(r=>'<option value="'+r+'" '+(r===rank?'selected':'')+'>'+(r===-1?'未知':r?r+' 星':'全部星级')+'</option>').join('')+'</select></div><div id="table"></div>'
$('#logs input').value=query;table()
}
function entries(list){return list.map(x=>'<div class="entry"><span>'+entryIcon(x)+escapeHTML(x.n)+(x.up?' <small class=upTag>UP</small>':'')+'</span><span style="color:'+(colors[({5:1,4:2,3:0})[x.r]]||'#aeb6ca')+'">'+(x.r?'★'.repeat(x.r):'未知')+'</span><span>'+names[x.p]+'</span><span>'+x.t+'</span></div>').join('')||'<p>暂无匹配记录</p>'}
function table(){
let list=rows.filter(x=>(!rank||rank===(x.r||-1))&&x.n.includes(query))
 $('#table').innerHTML='<div class="entry columnNames"><span>名称</span><span>星级</span><span>卡池</span><span>破幕时间</span></div>'+entries(list.slice(page*10,page*10+10))+'<div class="row"><button '+(!page?'disabled':'')+' onclick="page--;table();document.getElementById(&quot;logs&quot;).scrollIntoView()">上一页</button>共 '+list.length+' 条　'+(page+1)+' / '+Math.max(1,Math.ceil(list.length/10))+'<button '+((page+1)*10>=list.length?'disabled':'')+' onclick="page++;table();document.getElementById(&quot;logs&quot;).scrollIntoView()">下一页</button></div>'
}
function go(id){$('#'+id).scrollIntoView()}
function highlight(){
let i=['home','pools','logs'].filter(id=>$('#'+id).getBoundingClientRect().top<innerHeight*.42).length-1
if(active!==Math.max(0,i)) $('nav b').animate([{scale:'1'},{scale:'1.42 .86',borderRadius:'30px',offset:.32},{scale:'.94 1.08',offset:.75},{scale:'1'}],475);active=Math.max(0,i)
let b=all('nav button')[active]
$('nav b').style.left=b.offsetLeft+'px'
all('[data-go]').forEach(a=>a.classList.toggle('active',a.dataset.go===b.dataset.go))
}
all('[data-go]').forEach(a=>a.onclick=()=>go(a.dataset.go))
onscroll=highlight;onresize=highlight
document.onpointermove=e=>{
let a=e.target.closest('article')
if(a){let r=a.getBoundingClientRect();a.style.setProperty('--x',e.clientX-r.x+'px');a.style.setProperty('--y',e.clientY-r.y+'px')}
all('aside button').forEach(b=>{let r=b.getBoundingClientRect(),f=Math.max(0,1-Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)/87);b.style.transform='translateY('+-10*f+'px) scale('+(1+.45*f)+')'})
}
all('.magnetic').forEach(b=>{b.onpointermove=e=>{let r=b.getBoundingClientRect();b.style.transform='translate('+(e.clientX-r.x-r.width/2)*.19+'px,'+(e.clientY-r.y-r.height/2)*.3+'px)'};b.onpointerleave=()=>b.style.transform=''})
function show(html,from){
origin=from;dialog.className=from?'full':'';box.innerHTML=html;dialog.showModal();dialog.scrollTop=0;icons()
dialog.animate(from?[pose(),{}]:[{opacity:0,transform:'scale(.92)'},{}],{duration:360,easing:'ease-out'})
}
function pose(){let r=origin.getBoundingClientRect();return {transform:'translate('+(r.left+r.width/2-innerWidth/2)+'px,'+(r.top+r.height/2-innerHeight/2)+'px) scale('+r.width/innerWidth+','+r.height/innerHeight+')',opacity:.45}}
async function closeBox(){halt();if(origin)await dialog.animate([{},pose()],250).finished;dialog.close();origin=null}
dialog.oncancel=e=>{e.preventDefault();closeBox()}
dialog.onclick=e=>{if(e.target===dialog&&!origin)closeBox()}
function details(i,a){let list=rows.filter(x=>!i||x.r===[0,5,4,5][i]);show('<h2>'+names[pool]+' · '+a.innerText.replaceAll('\n',' ')+'</h2>'+(i===3?'<p>所选卡池总抽数 ÷ 五星数量，以下为五星记录。</p>':'')+entries(list),a)}
function overview(){show('<h2>页面总览</h2><div class="mini">'+['home','pools','logs'].map((id,i)=>'<button onclick="jump('+i+')">'+I(['chart-pie','layers','scroll-text'][i])+['数据总览','卡池分析','抽卡记录'][i]+'<small>'+[rows.length+' 抽', '5 类卡池',names[pool]][i]+'</small></button>').join('')+'</div>',$('main'))
all('.mini button').forEach((b,i)=>{
let preview=document.createElement('div');preview.className='preview';preview.inert=true
let el=[$('.hero'),$('#carousel'),$('#table')][i].cloneNode(true)
el.removeAttribute('id');el.classList.remove('enter');el.querySelectorAll('button').forEach(n=>n.remove());if(i===1)el.className='deck'
preview.append(el);b.querySelector('i,svg').replaceWith(preview);el.style.transform='scale('+preview.clientWidth/900+')'
})
}
async function jump(i){await closeBox();go(['home','pools','logs'][i])}
function help(){show('<h2>使用帮助</h2><p>出金条按已导入的相邻五星计算，绿色少于 40 抽，黄色 40–74 抽，红色 75 抽及以上。仅在限时池记录确认非 UP 时显示歪。称号按全部记录的平均出金抽数划分，仅供娱乐。≤15 抽为一发入魂，超过 15 至 40 抽为欧气满盈，超过 40 至 55 抽为星光眷顾，超过 55 至 70 抽为幸运常伴，超过 70 抽为幸运初探。</p><p>保底进度按官方 2026-12-19 公布的规则估算：限时剧目 100 抽必得限定五星，限时独白 80 抽必得限定五星，仅抽到 UP 五星才重置，歪到常驻五星不清零，同类型限定池共享进度；固定剧目、固定独白 80 抽必得五星，任意五星重置。按已导入记录从新到旧计算，缺少星级或 UP 标记时显示「待核对」，实际以游戏内说明为准。</p><p>点击标题上方的账号标签或「本地数据」可切换、新建、重命名和删除账号；每个账号独立保存记录、UID 与历史版本。</p><p>点击「共享游戏窗口」，选择白银之城。打开破幕记录，取消文字选中，听到提示音后再翻页。完成后点击「停止并核对」，可修改名称、时间、星级和 UP 标记。</p><p>也可以从游戏复制整页记录后按 Ctrl+V，或通过「其他导入」选择文件。</p><p>星级不全时仅展示已确认的数量下限，平均值暂不计算。五星平均抽数为总抽数除以五星数量，包含尚未出金的抽数。点击统计卡查看明细，点击星级筛选记录。</p><p>数据保存在当前浏览器，清理缓存前请导出备份。插画来自 Silver Palace Lab，页面为非官方工具。</p><button class="gold" onclick="importer()">导入数据</button>')}


function save(name,data){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}

function template(){save('抽卡模板.csv','\ufeff时间,名称,卡池,星级\r\n2026-12-18 12:30:00,灰姑娘,限时剧目,5')}
async function readFile(f){if(!f)return;try{if(!/\.(xlsx?|json|csv|txt)$/i.test(f.name))throw Error("仅支持记录文件，请勿拖入程序或图片");if(/\.xlsx?$/i.test(f.name))sheet(await f.arrayBuffer(),'array');else parseText(await f.text())}catch(e){fail(e)}}
function sheet(data,type){let wb=XLSX.read(data,{type,raw:true,cellDates:true});apply(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{raw:true}))}
function apply(data){data=present(data);merge(normalizeRecords(data),data)}
function normalizeRecords(data){
data=present(data);let result=[]
for(let group of (data.pools||[data])){
let list=Array.isArray(group)?group:group.records||group.list||group.data?.list
if(!Array.isArray(list))throw Error('无法识别记录列表')
for(let x of list){
for(let k of Object.keys(x))if(x[k] instanceof Date){let d=x[k];x[k]=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19).replace('T',' ')}
let n=String(x.n??x.name??x.item_name??x.名称??x.物品名称??'').trim(),raw=String(x.pool??x.pool_id??group.pool_id??x.pool_type_name??x.卡池??x.卡池类型??'').trim().replaceAll('時','时').replaceAll('劇','剧').replaceAll('獨','独'),p=ids.indexOf(+raw)
if(p<=0)p=names.indexOf(raw);if(p<=0)p=names.indexOf(String(x.p||group.pool_name||group.poolName||'').replaceAll('時','时').replaceAll('劇','剧').replaceAll('獨','独'))
let r=Number(String(x.rarity??x.rank_type??x.星级??x.稀有度??[3,4,4,5,5][x.l??x.level]).replace(/[星★]/g,'')),m=String(x.d??x.time??x.date??x.时间??x.抽卡时间).trim().match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d{1,2}):(\d\d)(?::(\d\d))?)?$/)
let t=m&&m.slice(1).map(v=>(v||'0').padStart(2,'0')).join('-').replace(/-(\d\d)-(\d\d)-(\d\d)$/,' $1:$2:$3'),dt=new Date(t?.replace(' ','T')+'Z')
if(!n||p<1||!(x.rarity===0||[3,4,5].includes(r))||!t||isNaN(dt)||dt.toISOString().slice(0,19).replace('T',' ')!==t)throw Error('请检查第 '+(result.length+1)+' 条的时间、卡池、名称和星级')
result.push({t,n,p,r,upKnown:x.upKnown===true||x.level!=null||x.l!=null,up:x.up===true||[2,4].includes(Number(x.l??x.level))})
}}
if(!result.length)throw Error('未找到记录，请检查表头和内容')
return result
}



