import {chromium} from 'playwright'
const b=await chromium.launch({channel:'msedge',headless:true})
const p=await b.newPage()
for(const [file,x,y] of [['cast',4,4],['world',6,6],['noir',4,2]]){
await p.setViewportSize({width:x*180,height:y*180})
await p.goto(new URL('public/'+file+'.png',import.meta.url).href)
await p.addStyleTag({content:'body{margin:0}img{width:100%!important;height:100%!important}'})
await p.screenshot({path:'../../work/'+file+'.png'})
}
await b.close()
