import {chromium} from 'playwright'
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({offline:true,viewport:{width:480,height:790}})
p.on('pageerror',console.error)
p.setDefaultTimeout(12000)
await p.goto(new URL('./index.html',import.meta.url).href)
await p.locator('.donLaunch').click()
for(let j=0;j<3;j++){
await p.locator('.donBox button').nth(j+1).click()
if(j===1)await p.locator('.donBox [data-render=ready]').waitFor()
if(j===2)await p.locator('.donBox [data-identity=ready]').waitFor()
await p.waitForTimeout(300)
await p.locator('.donBox').screenshot({path:'../../work/don'+j+'.png'})
}
console.log("PASS")
}finally{await b.close()}