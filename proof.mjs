import fs from 'node:fs'
import {chromium} from 'playwright'
import {worlds,portraits} from './world.ts'
import {roles,uniqueRoles} from './engine.ts'
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const page=await b.newPage({viewport:{width:1600,height:900},offline:true})
const data=file=>'data:image/png;base64,'+fs.readFileSync(file).toString('base64')
const font=fs.readdirSync('dist/assets').find(x=>x.startsWith('vazirmatn-arabic'))
let html='<meta charset=utf-8><style>@font-face{font-family:V;src:url(data:font/woff2;base64,'+fs.readFileSync('dist/assets/'+font).toString('base64')+')}*{box-sizing:border-box}body{direction:rtl;background:#101016;color:#eee;margin:40px;font:24px V}h2{font-size:32px;margin:40px 0 16px;padding-bottom:10px;border-bottom:1px solid #ffffff30;color:var(--ink)}section{display:grid;grid-template-columns:repeat(7,1fr);gap:14px}article{position:relative;text-align:center;background:#201e26;border-radius:12px;overflow:hidden;padding-bottom:7px}img{width:100%;display:block;margin-bottom:7px}i{position:absolute;top:7px;right:7px;width:62px;height:62px;border-radius:50%;border:2px solid var(--ink)}.p0{background:url('+data('public/cast.png')+') 0 0/400% 400%}.p1{background:url('+data('public/world.png')+') 0 0/600% 600%}.p2{background:url('+data('public/noir.png')+') 0 0/400% 200%}</style><h1>میز سایه  ·  ۵۹ شخصیت</h1>تصویر کوچک پرترهٔ مرجع است و تصویر بزرگ از اجرای سه‌بعدی گرفته شده است.'
const groups=[uniqueRoles.map(r=>[r<6?r:r+44,roles[r]]),worlds[0].roles.map((r,j)=>[portraits[j],r.name]),[...['ساعت‌ساز','فانوس‌دار','ناقوس‌بان','ستاره‌شناس','سایهٔ مه'].map((n,j)=>[j+11,n]),...worlds[1].roles.map((r,j)=>[22+j,r.name])]]
for(const [g,list] of groups.entries()){
html+='<div style="--ink:'+['#ff9383','#ffd292','#88d3d1'][g]+'"><h2>'+['مافیا','شورای محرمانه','برج مه‌آلود'][g]+'</h2><section>'
for(const [i,name] of list){
const k=i<16?i:i<52?i-16:i-52,col=i<16?4:i<52?6:4,rows=i>=52?2:col
html+='<article><img src="'+data('../../work/face'+i+'.png')+'"><i class="p'+(i<16?0:i<52?1:2)+'" style="background-position:'+k%col*100/(col-1)+'% '+Math.floor(k/col)*100/(rows-1)+'%"></i>'+name+'</article>'}
html+='</section></div>'}
await page.setContent(html)
await page.evaluate(()=>document.fonts.ready)
await page.screenshot({path:'../Cast-59.png',fullPage:true})
}finally{await b.close()}
