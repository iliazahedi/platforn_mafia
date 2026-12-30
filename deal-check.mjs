import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {roles} from './engine.ts'
import {parties} from './parliament.ts'
import {tb} from './brewing.ts'
const b=await chromium.launch({channel:'msedge',headless:true})
try{
for(let g=0;g<3;g++){
const p=await b.newPage({offline:true,viewport:{width:375,height:812}})
p.setDefaultTimeout(16000)
p.on('pageerror',console.error)
await p.goto(new URL(g===1?'./index.html':'../Shadow-Table.html',import.meta.url).href)
await p.locator('.cover').nth(g).click()
await p.locator('.reel'+g).waitFor()
await p.locator('.teaser').click()
await p.locator('.replayFilm').click()
await p.waitForFunction(()=>document.querySelector('.reel canvas')?.dataset.identity==='ready')
await p.locator('.reel').click()
const num=[8,5,7][g]
await p.locator('select').first().selectOption(String(num))
for(let j=0;j<num;j++)await p.locator('.grid input').nth(j).fill('Seat '+j)
if(g!==1)await p.locator('[type=password]').fill('123456')
await p.getByText('تشکیل میز',{exact:true}).click()
for(let j=0;j<num;j++){
await p.locator('.private').hover()
await p.mouse.down()
await p.waitForFunction(()=>document.querySelector('.private canvas')?.dataset.identity==='ready')
const role=await p.locator('.flip b').first().innerText()
const rig=Number(await p.locator('.private canvas').getAttribute('data-rig'))
assert.equal(role,[roles[rig>=52?rig-44:rig],parties[rig-81],tb[rig-59]][g])
assert(await p.locator('.flip .portrait').evaluate(e=>e.clientWidth<e.parentElement.clientWidth*.3))
if(!j)await p.locator('.private').screenshot({path:'../../work/deal'+g+'.png'})
await p.mouse.up()
await p.locator('.private canvas').waitFor({state:'detached'})
assert.equal(await p.locator('.flip').count(),0)
await p.getByText('دیدم، گوشی را تحویل می‌دهم',{exact:true}).click()
}
console.log('PASS',g,num);await p.close()
}
}finally{await b.close()}
