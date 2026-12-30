import {chromium} from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
const dir='../../work/landmarks/node_modules/@mediapipe/face_mesh/'
const server=http.createServer((req,res)=>{
const s=req.url.slice(1)
if(!s)return res.end('<script src="face_mesh.js"></script>')
if(!/^[a-z0-9._]+$/i.test(s)||!fs.existsSync((s.endsWith('png')?'public/':dir)+s)){res.writeHead(404);return res.end()}
res.setHeader('content-type',s.endsWith('wasm')?'application/wasm':s.endsWith('js')?'application/javascript':s.endsWith('png')?'image/png':'application/octet-stream')
res.end(fs.readFileSync((s.endsWith('png')?'public/':dir)+s))
}).listen(4309,'127.0.0.1')
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage()
p.on('pageerror',console.log);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,100))})
await p.goto('http://127.0.0.1:4309/')
const result=await p.evaluate(async()=>{
const mesh=new FaceMesh({locateFile:f=>location.origin+'/'+f})
mesh.setOptions({staticImageMode:true,maxNumFaces:1,minDetectionConfidence:.22,minTrackingConfidence:.99,refineLandmarks:false})
let current
mesh.onResults(r=>current=r.multiFaceLandmarks?.[0])
const data=[]
for(const [file,x,y,n] of Array.from({length:7},(_,i)=>['hd'+i,4,3,12])){
const img=new Image();img.src=file+'.png';await img.decode()
const c=document.createElement('canvas');c.width=c.height=416;const ct=c.getContext('2d')
for(let j=0;j<n;j++){
ct.drawImage(img,j%x*img.width/x,Math.floor(j/x)*img.height/y,img.width/x,img.height/y,0,0,416,416)
await mesh.reset();current=null
await mesh.send({image:c})
data.push(current?.map(({x,y,z})=>[x,y,z].map(v=>Math.round(v*10000)))??null)
}}
return {data,tri:FACEMESH_TESSELATION}
})
console.log(result.data.map((a,i)=>a?[i,...[1,152,33,263].map(j=>a[j].slice(0,2).map(v=>Math.round(v*.018)).join(':'))].join(' '):'miss '+i).filter(x=>x.startsWith('miss')).join('\n'))
result.data[0]=JSON.parse(fs.readFileSync('faces.json')).data[0];fs.writeFileSync('../../work/hd.json',JSON.stringify(result))
}finally{await b.close();server.close()}

