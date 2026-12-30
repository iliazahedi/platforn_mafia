import fs from 'node:fs'
import {chromium} from 'playwright'
import {moves} from './motions.ts'
import {tb} from './brewing.ts'
import {parties} from './parliament.ts'
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},offline:true})
const url=file=>'data:image/png;base64,'+fs.readFileSync(file).toString('base64')
const font=fs.readdirSync('dist/assets').find(k=>k.startsWith('vazirmatn-arabic'))
let html='<meta charset=utf-8><style>@font-face{font-family:V;src:url(data:font/woff2;base64,'+fs.readFileSync('dist/assets/'+font).toString('base64')+')}body{background:#121116;color:#efdfc3;font:20px V;direction:rtl;margin:32px}section{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}article{text-align:center;background:#24222b;position:relative;font-size:16px;padding-bottom:7px;border-radius:12px;overflow:hidden}img{width:100%;display:block;margin-bottom:7px}b{position:absolute;top:6px;right:6px;border-radius:50%;border:2px solid #efdfc3;width:64px;height:64px}'+[0,1,2,3,4,5,6].map(i=>'.p'+i+'{background-image:url('+url('public/hd'+i+'.png')+');background-size:'+('400% 300%')+'}').join('')+'b.p0:first-of-type{}article:first-child b.p0{background-image:url('+url('public/don.png')+');background-size:cover}</style><h2>میز سایه · ۸۴ اجرا</h2><p>دایرهٔ کوچک پرترهٔ مرجع است و تصویر بزرگ از اجرای سه‌بعدی گرفته شده است.</p><section>'
for(let i=0;i<84;i++){
const j=i%12,x=4,y=3
html+='<article><img src="'+url('../../work/new'+i+'.png')+'"><b class="p'+Math.floor(i/12)+'" style="background-position:'+j%x*100/(x-1)+'% '+Math.floor(j/x)*100/(y-1)+'%"></b>'+(i<59?moves[i][0]:i<81?tb[i-59]:parties[i-81])+'</article>'
}
fs.writeFileSync('../../work/contact.html',html+'</section>');await p.goto(new URL('../../work/contact.html',import.meta.url).href,{timeout:90000});await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'../Cast-84.png',fullPage:true})
}finally{await b.close()}
