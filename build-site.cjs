const fs=require('node:fs'),path=require('node:path')
const dir=process.argv[2]
if(!dir||fs.existsSync(dir))throw Error('请指定一个尚不存在的发布目录')
const html=fs.readFileSync('index.html','utf8')
const scripts=Array.from(html.matchAll(/<script src="([\w.-]+\.js)"><\/script>/g),m=>m[1])
if(!scripts.includes('engine.js'))throw Error('未找到识别组件')
fs.mkdirSync(dir)
for(const f of [...scripts,'style.css','city.webp',...fs.readdirSync('.').filter(n=>n.endsWith('-license.txt'))]){
 fs.copyFileSync(f,path.join(dir,f))
}
fs.writeFileSync(path.join(dir,'index.html'),html.replace('<script src="engine.js"></script>',''))
fs.writeFileSync(path.join(dir,'.nojekyll'),'')
