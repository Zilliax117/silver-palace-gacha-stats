function recognitionWorker(){
  const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
  ort.env.wasm.numThreads=1
  ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':URL.createObjectURL(new Blob([decode(wasm)],{type:'application/wasm'}))}
  const ready=ort.InferenceSession.create(decode(model),{executionProviders:['wasm']})
  const cv=new OffscreenCanvas(1268,520),ctx=cv.getContext('2d',{willReadFrequently:true})
  // Match both chevrons independently of the name color.
  function inspect(y){
    const pixels=ctx.getImageData(285,y,280,39).data
    const gold=(x,j)=>{
      const i=(j*280+x)*4,a=pixels[i],b=pixels[i+1],c=pixels[i+2]
      return a>150&&b>107&&a-b>9&&b-c>42
    }
    let best=0,end=280,orange=0,purple=0,dark=0,selected=0
    for(let x=158;x<270;x++)for(let j=7;j<=14;j++){
      if(!gold(x,j+1))continue
      let score=0
      for(let side of [-1,1])for(let offset of [0,8])for(let k=1;k<8;k++){
        if(gold(x+side*Math.round(k*.79),j+offset+k))score++
        if(k>=4&&gold(x+side*Math.round(k*.79),j+offset+k-4))score--
      }
      if(score>best){best=score;end=x-10}
    }
    const up=best>=18
    // Only sample the left half of centered lettering, away from the UP badge.
    for(let x=3;x<139;x++)for(let j=4;j<35;j++){
      const i=(j*280+x)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2]
      if(r>g+24&&g>b+14&&r-b>62)orange++
      if(b>g+26&&r>g+9&&b>r-15)purple++
      if(Math.max(r,g,b)<117)dark++
      if((j<8||j>31)&&r>153&&r<199&&Math.abs(r-b)<12)selected++
    }
    const rank=orange>14&&orange>purple*2?5:purple>14&&purple>orange*2?4:dark>25&&selected<22&&orange+purple<6?3:0
    return {up,rank,width:up?end:280}
  }
  async function read(x,y,w,h,name=false,contrast=false){
    const {data}=ctx.getImageData(x,y,w,h)
    let l=w,r=0,u=h,b=0
    const mask=new Uint8ClampedArray(w*h)
    for(let i=0;i<w*h;i++){
      let a=data[i*4],g=data[i*4+1],z=data[i*4+2],v=Math.min(a,g,z)
      if(name&&Math.max(a,g,z)-v>50)v=Math.max(0,v-55)
      if(contrast)v=Math.max(0,Math.min(255,(v-55)*1.5))
      if(v<131){
        mask[i]=Math.min(255,(148-v)*2.5)
        if(v<112){l=Math.min(l,i%w);r=Math.max(r,i%w);u=Math.min(u,i/w|0);b=Math.max(b,i/w|0)}
      }
    }
    if(r-l<3||b-u<4)return ['',0]
    const H=b-u+1,W=r-l+1,scale=34/H,width=Math.max(48,Math.round(W*scale)+14),N=width*48
    const input=new Float32Array(N*3)
    for(let j=0;j<N;j++){
      let fx=(j%width-7)/scale+l,fy=((j/width|0)-7)/scale+u,i=Math.floor(fx),k=Math.floor(fy),a=fx-i,c=fy-k,o=k*w+i
      let val=i>=0&&k>=0&&i<w-1&&k<h-1?((1-c)*(mask[o]*(1-a)+mask[o+1]*a)+c*(mask[o+w]*(1-a)+mask[o+w+1]*a)):0
      input[j]=input[j+N]=input[j+2*N]=1-val/127.5
    }
    const session=await ready
    const out=(await session.run({[session.inputNames[0]]:new ort.Tensor('float32',input,[1,3,48,width])}))[session.outputNames[0]]
    let text='',prev=-1,score=1
    for(let i=0;i<out.data.length;i+=out.dims[2]){
      let best=0
      for(let j=1;j<out.dims[2];j++)if(out.data[i+j]>out.data[i+best])best=j
      if(best&&prev!==best){text+=dict[best];score=Math.min(score,out.data[i+best])}
      prev=best
    }
    return [text,score]
  }
  onmessage=async({data})=>{
    try{
      const frame=data.frame||data,contrast=!!data.retry
      ctx.drawImage(frame,0,0);frame.close()
      const page=await read(545,453,178,48,false,contrast),list=[]
      let pool=await read(612,174,225,39,false,contrast)
      const validPool=text=>/^(限时剧目|限时独白|固定剧目|固定独白|首演剧目)$/.test(text.replace(/\s/g,''))
      for(let i=1;i<5&&!validPool(pool[0]);i++){
        const candidate=await read(612,Math.round(174+i*48.6),225,39,false,contrast)
        if(validPool(candidate[0]))pool=candidate
      }
      for(let i=0;i<5;i++){
        let y=Math.round(174+i*48.6)
        const {up,rank,width}=inspect(y)
        const n=await read(285,y,width,39,true,contrast)
        if(!n[0])continue
        list.push({n,up,rank,t:await read(891,y,275,39,false,contrast)})
      }
      postMessage({page,pool,list})
    }catch(e){postMessage({error:e.message})}
  }
}
function makeReader(){
 const url=URL.createObjectURL(new Blob([runtime,'\n(',recognitionWorker.toString(),')()'],{type:'text/javascript'}))
 const w=new Worker(url)
 URL.revokeObjectURL(url)
 return w
}
function extractPanel(video,canvas){
 const w=video.videoWidth||video.naturalWidth||video.width,h=video.videoHeight||video.naturalHeight||video.height
 if(!w||!h)return false
 const small=document.createElement('canvas')
 small.width=800;small.height=Math.round(800*h/w)
 const g=small.getContext('2d')
 g.drawImage(video,0,0,800,small.height)
 const d=g.getImageData(0,0,800,small.height).data
 const light=(x,y)=>{const i=4*(x+y*800);return d[i]>175&&d[i+1]>175&&d[i+2]>170&&Math.abs(d[i]-d[i+2])<26}
 // Sample the blank margins outside the table. Text strokes can split the
 // centre scanline, so validate the vertical extent before choosing a row.
 const mid=Math.floor(small.height*.53)
 function span(col){
   let top=mid,bottom=mid
   while(top>0&&light(col,top-1))top--
   while(bottom<small.height-1&&light(col,bottom+1))bottom++
   return [top,bottom]
 }
 let bounds
 for(let y=Math.floor(small.height*.47);y<small.height*.65;y++){
   let a=400,b=400
   while(a>0&&!light(a,y))a--
   while(b<799&&!light(b,y))b++
   while(a>0&&light(a-1,y))a--
   while(b<799&&light(b+1,y))b++
   if(b-a<=255)continue
   const [top,bottom]=span(a+Math.round((b-a)*.035))
   const ratio=(b-a+1)/(bottom-top+1)
   if(ratio<2.32||ratio>2.56)continue
   if(a<=4||b>=795){
     // An edge-to-edge panel needs the expected dark table header.
     const header=top+Math.round((bottom-top)*.27)
     if([.1,.25,.55,.75,.9].some(f=>light(a+Math.round((b-a)*f),header)))continue
   }
   bounds=[a,b,top,bottom]
   break
 }
 if(!bounds)return false
 const [x,r,top,bottom]=bounds
 if(canvas.width!==1268)canvas.width=1268
 if(canvas.height!==520)canvas.height=520
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(video,x*w/800,top*h/small.height,(r-x+1)*w/800,(bottom-top+1)*h/small.height,0,0,1268,520)
 return true
}
