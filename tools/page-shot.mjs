// node tools/page-shot.mjs outDir "name|url|WxH|scroll(css px, N% or #sel, or full)|waitMs" ...
import {createRequire} from 'module'; const {chromium}=createRequire(import.meta.url)('playwright')
const [out,...jobs]=process.argv.slice(2); const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const run=async j=>{const [n,u,s,sc='0',w='900']=j.split('|');const [width,height]=s.split('x').map(Number)
 const c=await b.newContext({viewport:{width,height},hasTouch:width<800,isMobile:width<800}); const p=await c.newPage()
 p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|GL Driver|parallel_shader|google|gstatic|ERR_TUNNEL/.test(m.text()+m.location().url)&&console.log(n,m.text().slice(0,400))); p.on('pageerror',e=>console.log(n,'ERR',e.message))
 await p.goto('http://localhost:4173'+u,{waitUntil:'load',timeout:60000}); await p.waitForTimeout(400)
 if(sc.startsWith('#')||sc.startsWith('.')) await p.evaluate(s=>{const e=document.querySelector(s);window.scrollTo({top:e.getBoundingClientRect().top+scrollY-(s.startsWith('.')?0:0),behavior:'instant'})},sc)
 else if(sc!=='full') await p.evaluate(s=>window.scrollTo({top:s.includes('%')?0:+s,behavior:'instant'}),sc)
 else {const H=await p.evaluate(()=>document.body.scrollHeight);for(let y=0;y<H;y+=height*.7){await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(90)} await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))}
 await p.waitForTimeout(+w); const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth); if(ov>0) console.log(n,'OVERFLOW',ov)
 await p.screenshot({path:`${out}/${n}.png`,fullPage:sc==='full',timeout:60000}); await c.close()}
const q=[...jobs]; await Promise.all([0,1,2].map(async()=>{while(q.length)await run(q.shift())})); await b.close()
