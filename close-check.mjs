import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({offline:true,viewport:{width:430,height:905}})
p.setDefaultTimeout(14000)
p.on('pageerror',console.error)
await p.goto(new URL('../Shadow-Table.html',import.meta.url).href)
await p.locator('.screenLaunch').click()
await p.locator('.tabs button').nth(1).click()
const seen=new Set()
for(let i=0;i<84;i++){
await p.getByLabel('انتخاب اجرا').selectOption(String(i))
const c=p.locator('dialog[open] canvas[data-render=ready]')
await c.waitFor()
const j=await c.getAttribute('data-close')
seen.add(j)
if([1,22,46,48,59,80,83].includes(+j))await c.screenshot({path:'../../work/bust'+j+'.png'})
if(i%15===0)console.log(i)
}
assert.equal(seen.size,84);console.log('PASS 84 portraits')
}finally{await b.close()}