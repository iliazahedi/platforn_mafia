import {chromium} from 'playwright'
import fs from 'node:fs'
const b=await chromium.launch({channel:'msedge',headless:true})
const p=await b.newPage({viewport:{width:960,height:960}})
const start=Number(process.argv[2]||0)
await p.setContent('<style>body{display:grid;grid-template-columns:repeat(4,240px);margin:0;background:#111}b{position:relative;height:240px;color:white}img{position:absolute;width:100%;inset:0}span{position:absolute;bottom:2px;background:black}</style>'+Array.from({length:16},(_,j)=>start+j).map(n=>fs.existsSync('../../work/face'+n+'.png')?'<b><img src="data:image/png;base64,'+fs.readFileSync('../../work/face'+n+'.png').toString('base64')+'"><span>'+n+'</span></b>':'<b></b>').join(''))
await p.screenshot({path:'../../work/proof'+start+'.png'})
await b.close()