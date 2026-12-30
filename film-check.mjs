import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({offline:true,viewport:{width:430,height:900}})
p.setDefaultTimeout(9000)
p.on('pageerror',console.error)
await p.goto(new URL('./index.html',import.meta.url).href)
await p.locator('.screenLaunch').click()
const seen=new Set()
for(let i=Number(process.argv[2]||0);i<84;i++){
await p.getByLabel('انتخاب اجرا').selectOption(String(i))
const c=p.locator('dialog canvas')
await c.scrollIntoViewIfNeeded()
await p.waitForFunction(()=>document.querySelector('dialog canvas')?.dataset.identity==='ready')
const a=await c.evaluate(el=>({...el.dataset}))
assert.equal(a.render,'3d')
const j=await p.locator('dialog .performance').getAttribute('data-film')
await p.waitForFunction(f=>document.querySelector('dialog canvas')?.dataset.frame!==f,a.frame)
assert.equal(a.rig,j)
await c.evaluate(el=>el.dispatchEvent(new CustomEvent('screening',{detail:{r:0,at:2420}})))
await p.waitForFunction(()=>document.querySelector('dialog canvas').dataset.frame==='2420')
seen.add(j)
fs.writeFileSync('../../work/new'+j+'.png',Buffer.from(await c.evaluate(el=>el.toDataURL().split(',')[1]),'base64'))

if(i%15===0)console.log(i)
}
assert.equal(seen.size,84-Number(process.argv[2]||0));console.log(seen.size)
}finally{await b.close()}
