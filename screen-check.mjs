import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({offline:true,viewport:{width:390,height:844}})
p.setDefaultTimeout(7500)
p.on('pageerror',console.error)
await p.goto(new URL('./index.html',import.meta.url).href)
await p.locator('.screenLaunch').click()
await p.waitForFunction(()=>document.querySelector('dialog canvas')?.dataset.identity==='ready')
const range=p.locator('[type=range]')
await range.fill('1370')
await p.waitForTimeout(300)
assert.equal(await p.locator('dialog canvas').getAttribute('data-frame'),'1370')
await p.getByText('آهسته',{exact:true}).click()
await p.waitForTimeout(400)
assert.notEqual(await p.locator('dialog canvas').getAttribute('data-frame'),'1370')
await p.getByLabel('محبوب').click()
await p.getByLabel('مجموعه').selectOption('4')
assert.equal(await p.locator('dialog select').last().locator('option').count(),1)
await p.keyboard.press('Escape')
await p.locator('dialog canvas').waitFor({state:'detached'})
console.log('PASS cinema')
}finally{await b.close()}
