const faces={'灰姑娘':'cinderella','红蔷薇':'red-rose','馨西亚二世':'cynthia2','库拉蒂':'gratia','摩戈':'morgane','雷可司':'rex','汀思黎':'tinsley','绊生':'bunsen','尔阁':'argos','法索':'firtho','阿芙':'alf','边沁':'bentham','咯噔队长':'captain-kaboom','考狄莱':'cordelia','侦探':'detective','菲斯':'feys','格林':'grimm','古科':'gucia','劳伦':'lorin','蓝舌':'skink','梭闪':'susan'}
const titles=['幸运初探','幸运常伴','星光眷顾','欧气满盈','一发入魂']
let recentOnly=false,trailPool=1
// Official rules (2026-12-19 notice): limited pools reset only on the featured 5★; standard pools reset on any 5★.
const PITY={1:{limit:100,kind:'up',note:'歪常驻不重置'},2:{limit:80,kind:'up',note:'歪常驻不重置'},3:{limit:80,kind:'five',note:'任意五星重置'},4:{limit:80,kind:'five',note:'任意五星重置'}}
function pityInfo(pool,data){
  const cfg=PITY[pool]
  if(!cfg)return null
  const list=data.filter(x=>x.p===pool)
  const base={...cfg,pool,used:0,remaining:cfg.limit}
  if(!list.length)return {...base,state:'empty'}
  let used=0,reason=''
  for(const x of list){
    if(!x.r){reason='rarity';break}
    if(x.r===5){
      if(cfg.kind==='five')break
      if(x.up===true)break
      if(x.upKnown===true){used++;continue}
      reason='up';break
    }
    used++
  }
  if(reason)return {...base,used,state:'unknown',reason}
  if(used>=cfg.limit)return {...base,used,remaining:0,state:'over'}
  return {...base,used,remaining:cfg.limit-used,state:'ok'}
}
function renderPity(){
  const data=source||demo
  $('#pity').innerHTML=[1,2,3,4].map(p=>{
    const info=pityInfo(p,data),active=trailPool===p,pct=info.state==='empty'?0:Math.min(100,info.used/info.limit*100)
    let main,foot,cls='',label
    if(info.state==='empty'){
      main='<small>暂无记录</small>';foot='导入该池记录后计算';label=names[p]+'，暂无记录'
    }else if(info.state==='unknown'){
      main='<b>待核对</b>';foot=info.reason==='rarity'?'有未确认星级的记录':'有未标注 UP / 歪的五星';cls=' warn';label=names[p]+'，保底待核对'
    }else if(info.state==='over'){
      main='<b>保底待核对</b>';foot='记录内已垫 '+info.used+' 抽，已达上限，可能缺页';cls=' warn';label=names[p]+'，保底待核对'
    }else{
      main='<small>'+(info.kind==='up'?'距限定保底还剩':'距五星保底还剩')+'</small><b>'+info.remaining+'</b><small>抽</small>'
      foot='已垫 '+info.used+' 抽 · '+info.note
      if(info.remaining<=10)cls=' soon'
      label=names[p]+'，'+main.replace(/<[^>]+>/g,'')
    }
    return '<button class="pityCard" data-pool="'+p+'" data-state="'+info.state+'" aria-pressed="'+active+'" aria-label="'+label+'" onclick="trailPool='+p+';renderTrail()"><span class="pityHead"><b>'+names[p]+'</b><small>'+info.limit+' 抽保底</small></span><span class="pityMain'+cls+'">'+main+'</span><span class="pityBar'+(info.state==='unknown'?' uncertain':'')+'"><i style="width:'+pct+'%"></i></span><span class="pityFoot">'+foot+'</span></button>'
  }).join('')
}
function iconSource({n,p}){
 if(Object.hasOwn(motiveIcons,n))return motiveIcons[n]
 if(p===2||p===4)return motiveIcons['未明的动机']
 return Object.hasOwn(faces,n)&&portraits[faces[n]]
}
function entryIcon(x){
 const src=iconSource(x)
 return src?'<img class="entryIcon" alt="" loading="lazy" src="'+src+'">':''
}
function face(x){
 const n=x.n,src=iconSource(x)
 return '<span class="face">'+(src?'<img alt="" src="'+src+'">':escapeHTML(n.slice(0,2)))+'</span>'
}
function drawHistory(data,p){
 const list=data.filter(x=>x.p===p),items=[]
 let start=0
 for(let i=0;i<list.length;i++){
   if(list[i].r!==5)continue
   items.push({item:list[start-1],pulls:list.slice(Math.max(0,start-1),i)})
   start=i+1
 }
 items.push({item:list[start-1],pulls:list.slice(Math.max(0,start-1)),oldest:true})
 return items
}
const grades=[
 {max:40,style:'short',name:'欧',range:'1–39 抽'},
 {max:75,style:'medium',name:'中规中矩',range:'40–74 抽'},
 {max:Infinity,style:'long',name:'非',range:'75 抽及以上'}
]
function grade(n){return grades.find(g=>n<g.max)}
function averageMarkup(n){
 if(!n)return '—'
 const value=n.toFixed(1)
 return '<span class="average '+grade(+value).style+'">'+value+'</span>'
}
function report(data){
 const five=data.filter(x=>x.r===5)
 const unknown=data.some(x=>!x.r),avg=!unknown&&five.length?data.length/five.length:0
 const up=five.filter(x=>x.up&&x.p<=2).length
 const best=shortestInterval(data)
 const pities=[1,2,3,4].map(p=>({p,info:pityInfo(p,data)}))
 const over=pities.find(x=>x.info.state==='over')
 const near=pities.filter(x=>x.info.state==='ok').sort((a,b)=>a.info.remaining-b.info.remaining)[0]
 const pityTrait=over?names[over.p]+'保底待核对':near?names[near.p]+'距保底 '+near.info.remaining+' 抽':''
 const title=unknown?'破幕记录待补全':!avg?'静候第一颗五星':titles[avg<=15?4:avg<=40?3:avg<=55?2:avg<=70?1:0]
 $('#luck').textContent=title
 $('#totals').innerHTML='总抽卡数 <b>'+data.length+'</b> 抽<i></i>平均出金 <b>'+averageMarkup(avg)+'</b> 抽'
 $('#traits').innerHTML=['记录覆盖 '+new Set(data.map(x=>x.p)).size+' 个卡池',best?'最快 '+best+' 抽出金':'',pityTrait,up?'已确认 '+up+' 个五星 UP':'',unknown?'有星级待确认':''].filter(Boolean).map(x=>'<span>'+x+'</span>').join('')
 const ratio=!unknown?(five.length/data.length*100).toFixed(2)+'%':'—'
 $('#summaryMetrics').innerHTML=[['五星获取率',ratio],['五星数量',five.length],['四星数量',data.filter(x=>x.r===4).length],['五星 UP 数',up]].map(([label,v],i)=>'<button onclick="summaryInfo('+i+')"><b>'+(unknown&&i>0?'≥ ':'')+v+'</b><small>'+label+'</small></button>').join('')
 renderWall()
 if(!data.some(x=>x.p===trailPool))trailPool=data.find(x=>x.p>=1&&x.p<=4)?.p||1

 renderTrail()
}
function shortestInterval(data){
 let best=Infinity
 for(let p=1;p<=5;p++)for(const g of drawHistory(data,p)){
   if(g.item&&!g.oldest&&!g.pulls.some(x=>!x.r))best=Math.min(best,g.pulls.length)
 }
 return Number.isFinite(best)?best:0
}
function summaryInfo(i){
 const data=source||demo
 const items=data.filter(x=>i===3?x.r===5&&x.up&&x.p<=2:x.r===(i===2?4:5))
 show('<h2>'+['五星获取率','五星记录','四星记录','五星 UP 记录'][i]+'</h2><p>'+['五星获取率为五星数量除以总抽数。称号按个人平均出金抽数生成，仅供娱乐。','汇总全部卡池的已确认五星。','汇总全部卡池的已确认四星。','仅统计限时池里带有 UP 标记的五星。'][i]+'</p>'+entries(items))
}
function wallList(){
 const data=source||demo
 const start=Date.parse(data[0].t.slice(0,10))-29*86400000
 return data.filter(x=>x.r===5&&(!recentOnly||Date.parse(x.t.slice(0,10))>=start))
}
// Match by pool and signature name, never by the proximity of two pulls.
const signaturePairs=[
 ['灰姑娘','石中流火之谜'],
 ['红蔷薇','血洗礼之谜']
]
const summaryPools=[
 {key:'limited',title:'限时池',pools:[1,2]},
 {key:'standard',title:'常驻池',pools:[3,4]},
 {key:'debut',title:'首演池',pools:[5]}
]
let wallDetails=[]
function renderWall(){
 const list=wallList()
 wallDetails=[]
 const chars=list.filter(x=>[1,3,5].includes(x.p)).length
 $('#wallCaption').innerHTML='五星角色 <b>'+chars+'</b>　五星动机 <b>'+(list.length-chars)+'</b>'
 function itemButton(rows){
   const x=rows[0],i=wallDetails.push(rows)-1
   const label=x.n+' · '+names[x.p]+(rows.length>1?' ×'+rows.length:'')
   return '<button title="'+escapeAttr(label)+'" aria-label="'+escapeAttr(label)+'" onclick="wallInfo('+i+')">'+face(x)+(rows.length>1?'<em>'+rows.length+'</em>':'')+'</button>'
 }
function section({key,title,pools}){
   const groups=new Map()
   let count=0
   for(const x of list){
     if(!pools.includes(x.p))continue
     const id=JSON.stringify([x.p,x.n])
     if(!groups.has(id))groups.set(id,[])
     groups.get(id).push(x)
     count++
   }
   if(!count)return ''
   // Preserve the newest item's position, regardless of which half came first.
   const paired=new Map()
   if(key==='limited')for(const [hero,weapon] of signaturePairs){
     const left=groups.get(JSON.stringify([1,hero]))
     const right=groups.get(JSON.stringify([2,weapon]))
     if(!left||!right||![left,right].every(rows=>rows.some(x=>x.up||!x.upKnown)))continue
     const pair=[left,right]
     paired.set(left,pair)
     paired.set(right,pair)
   }
   const shown=new Set(),tiles=[]
   for(const rows of groups.values()){
     const pair=paired.get(rows)
     if(!pair)tiles.push(itemButton(rows))
     else if(!shown.has(pair)){
       tiles.push('<div class="signaturePair">'+pair.map(itemButton).join('')+'</div>')
       shown.add(pair)
     }
   }
   return '<section class="poolGroup" data-group="'+key+'"><h3>'+title+'<small>'+count+' 个五星</small></h3><div class="wallIcons">'+tiles.join('')+'</div></section>'
 }
 $('#wall').innerHTML=list.length?summaryPools.map(section).join(''):'<small>这段时间没有已确认的五星记录</small>'
 all('.viewTabs button').forEach((el,i)=>el.setAttribute('aria-pressed',i===Number(recentOnly)))
}
function wallInfo(i){
 const rows=wallDetails[i]
 if(rows?.length)show('<h2>'+escapeHTML(rows[0].n)+'</h2>'+entries(rows))
}
 function renderTrail(){
 const list=drawHistory(source||demo,trailPool)
 const total=list.reduce((sum,g)=>sum+g.pulls.length,0)
 $('#trailTabs').innerHTML=names.slice(1,5).map((n,i)=>'<button aria-pressed="'+(trailPool===i+1)+'" onclick="trailPool='+(i+1)+';renderTrail()">'+n+'</button>').join('')
 renderPity()
 $('#gradeLegend').innerHTML=grades.map(g=>'<span class="'+g.style+'"><b>'+g.name+'</b> '+g.range+'</span>').join('')
 const barMax=Math.max(100,...list.map(x=>x.pulls.length))
 $('#trail').innerHTML=total?list.map(({item,pulls,oldest},i)=>{
    const n=pulls.length,uncertain=pulls.some(x=>!x.r),stamp=item&&trailPool<=2&&item.upKnown&&!item.up
    const label=uncertain?'待核对':(item?'':'已垫 ')+n+' 抽'
    const cls=uncertain?'uncertain':!item?'ongoing':grade(n).style
    return '<button class="pullRow '+cls+'" aria-label="'+escapeAttr((item?.n||'当前垫抽')+'，'+label+(item&&!uncertain?'，'+grade(n).name:'')+(stamp?'，歪':item?.up?'，UP':''))+'" onclick="intervalInfo('+i+')">'+(item?face(item):'<span class="face pending">···</span>')+'<span class="runner"><span class="track"><span class="meter '+cls+'" style="width:'+100*n/barMax+'%"></span></span><span class="barText">'+label+'</span></span><span class="reward">'+(item?escapeHTML(item.n):'当前垫抽')+'</span><span>'+(stamp?'<span class="stamp">歪</span>':item?.up?'<span class="upTag">UP</span>':'')+'</span></button>'
 }).join(''):'<p class="empty">该卡池暂无记录</p>'
 $('#trailNote').textContent=total?'共 '+total+' 抽 · 由新到旧 · 按已导入记录计算，缺页会影响结果':''
 const tab=$('#trailTabs [aria-pressed=true]')
 $('#trailTabs').scrollLeft=tab.offsetLeft-($('#trailTabs').clientWidth-tab.offsetWidth)/2
}
 function intervalInfo(i){
 const g=drawHistory(source||demo,trailPool)[i]
 const p=pityInfo(trailPool,source||demo)
 const pity=p&&p.state==='ok'?(p.kind==='up'?'当前限定保底按最近一次 UP 起算：已垫 ':'当前五星保底按最近一次五星起算：已垫 ')+p.used+' 抽，距离 '+p.limit+' 抽保底还剩 '+p.remaining+' 抽。':''
 show('<h2>'+escapeHTML(g.item?.n||'当前垫抽')+'</h2><p>'+names[trailPool]+' · 记录内 '+g.pulls.length+' 抽'+(g.oldest?'，从最早已导入的一抽算起':'')+'。按相邻五星划分，与保底进度可能不同。'+pity+'同秒抽取沿用导入顺序。</p>'+entries(g.pulls))
}
