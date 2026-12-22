const fs=require('fs'),path=require('path'),{zipSync,unzipSync}=require('fflate')
const out='白银之城抽卡分析.html'
const files=['index.html','style.css','city.webp','girl.webp','package.cjs','release.cjs','build-site.cjs','online-test.cjs','package.json','package-lock.json','make-engine.cjs',...Array.from(fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g),m=>m[1]),...fs.readdirSync('.').filter(x=>x.endsWith('-license.txt')),...['accounts','archive','file-history','report','pc','pages','theme','ocr'].map(x=>x+'-test.cjs')]
const zip='白银之城抽卡分析-多账号保底版.zip'
const data={[out]:fs.readFileSync(out),'使用说明.txt':Buffer.from('解压后双击白银之城抽卡分析.html 即可使用。点击标题上方的账号标签可新建或切换账号。空账号显示示例数据。保底进度根据导入记录估算，缺页会影响结果。\r\n更换浏览器、文件位置或电脑前，请在本地数据中逐个账号导出 JSON。请在原浏览器、原文件路径打开新版以读取旧数据。\r\n源码目录中运行 node package.cjs 即可重新构建。运行浏览器测试需先 npm ci 并安装 Edge。')}
for(const f of files)data['源码/'+f]=fs.readFileSync(f)
const bytes=zipSync(data,{level:4})
const extracted=unzipSync(bytes),dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'silver-verify-'))
for(const f of files)fs.writeFileSync(path.join(dir,f),extracted['源码/'+f])
require('child_process').execFileSync(process.execPath,['package.cjs'],{cwd:dir,windowsHide:true})
if(!fs.readFileSync(path.join(dir,out)).equals(extracted[out]))throw Error('build mismatch')
fs.writeFileSync(zip,bytes)
console.log('Verified',zip,fs.statSync(zip).size,files.length)
for(const f of [...files,out])fs.unlinkSync(path.join(dir,f))
fs.rmdirSync(dir)
