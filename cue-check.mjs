import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({offline:true,viewport:{width:390,height:844}})
p.setDefaultTimeout(9000)
p.on('pageerror',console.error)
const seen=new Set()
for(const g of [1,2]){
await p.goto(new URL(g===1?'./index.html':'../Shadow-Table.html',import.meta.url).href)
await p.locator('.cover').nth(g).click()
await p.locator('.casting summary').click()
for(const button of await p.locator('.castbuttons button').all()){
await button.click()
const c=p.locator('.casting canvas')
await c.scrollIntoViewIfNeeded()
await p.waitForFunction(()=>document.querySelector('.casting canvas')?.dataset.identity==='ready')
const a=await c.evaluate(el=>({...el.dataset}))
assert.equal(a.render,'3d')
await p.waitForFunction(f=>document.querySelector('.casting canvas')?.dataset.frame!==f,a.frame)
if(g===1){
await p.locator('.casting .face').evaluate(el=>new Promise((yes,no)=>{const i=new Image;i.onload=()=>yes(true);i.onerror=no;i.src=getComputedStyle(el).backgroundImage.slice(5,-2)}))
await p.locator('.casting .performance').screenshot({path:'../../work/cast'+a.cue+'.png'})
}
seen.add(a.cue)
}
console.log('PASS',seen.size)}
assert.equal(seen.size,25)
}finally{await b.close()}

