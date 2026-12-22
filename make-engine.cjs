const fs=require('fs'),dir='node_modules/@gutenye/ocr-models/assets/',ort='node_modules/onnxruntime-web/dist/'
const code=fs.readFileSync(ort+'ort.wasm.min.js','utf8')+'\nconst model="'+fs.readFileSync(dir+'ch_PP-OCRv4_rec_infer.onnx','base64')+'",wasm="'+fs.readFileSync(ort+'ort-wasm-simd.wasm','base64')+'",dict='+JSON.stringify(['',...fs.readFileSync(dir+'ppocr_keys_v1.txt','utf8').trimEnd().split(/\r?\n/),' '])+';\n'
fs.writeFileSync('engine.js','const runtime='+JSON.stringify(code))
