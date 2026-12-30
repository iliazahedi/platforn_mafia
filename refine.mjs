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
mesh.setOptions({staticImageMode:true,maxNumFaces:1,minDetectionConfidence:.12,minTrackingConfidence:.99,refineLandmarks:false})
let current
mesh.onResults(r=>current=r.multiFaceLandmarks?.[0])
const data=[]
for(const [file,x,y,n] of [['cast',4,4,16],['world',6,6,36],['noir',4,2,7]]){
const img=new Image();img.src=file+'.png';await img.decode()
const c=document.createElement('canvas');c.width=c.height=416;const ct=c.getContext('2d')
for(let j=0;j<n;j++){const idx=(file==="cast"?0:file==="world"?16:52)+j;if(![20,22,24,29,36,38,43,49,50].includes(idx))continue;for(const [rot,scale] of [[-.35,1],[.25,1],[0,.77],[-.65,1.14],[0,1.2]]){ct.resetTransform();ct.clearRect(0,0,416,416);ct.translate(208,208);ct.rotate(rot);ct.scale(scale,scale);ct.translate(-208,-208);
ct.drawImage(img,j%x*img.width/x,Math.floor(j/x)*img.height/y,img.width/x,img.height/y,0,0,416,416)
await mesh.reset();current=null
await mesh.send({image:c})
if(current){data.push([idx,rot,scale,current.map(({x,y,z})=>[.5+((x-.5)*Math.cos(rot)+(y-.5)*Math.sin(rot))/scale,.5+((y-.5)*Math.cos(rot)-(x-.5)*Math.sin(rot))/scale,z/scale].map(v=>Math.round(10000*v)))])}}
}}
return {data,tri:FACEMESH_TESSELATION}
})
console.log(result.data.map(([i,r,s,a])=>a?[i,r,s,...[1,152,33,263].map(j=>a[j].slice(0,2).map(v=>Math.round(v*.018)).join(':'))].join(' '):'miss '+i).join('\n'))
fs.writeFileSync('../../work/more.json',JSON.stringify(result))
}finally{await b.close();server.close()}

