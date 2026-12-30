// Renders scenes to images: node tools/shot.mjs <outDir> scene[:progress[:WxH]] ...
import {build} from 'esbuild'; import http from 'http'; import fs from 'fs'; import path from 'path'; import {createRequire} from 'module'
const require=createRequire(import.meta.url); const {chromium}=require('playwright')
const [out,...jobs]=process.argv.slice(2); const tmp=process.env.LAB_TMP||'/tmp/lab'; fs.mkdirSync(out,{recursive:true})
await build({entryPoints:['tools/lab/lab.ts'],bundle:true,format:'esm',splitting:true,outdir:tmp,target:'es2022',logLevel:'error'})
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0]; if(p==='/'){r.setHeader('content-type','text/html');return r.end('<body style="margin:0;background:#050817"><canvas style="width:100vw;height:100vh;display:block"></canvas><script type=module src=/lab.js></script>')}
 const f=p.startsWith('/3d/')?path.join('public',p):path.join(tmp,p); if(!fs.existsSync(f)){r.statusCode=404;return r.end()} r.setHeader('content-type',f.endsWith('.js')?'text/javascript':'application/octet-stream'); fs.createReadStream(f).pipe(r)}).listen(0)
const port=srv.address().port
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const run=async j=>{const [s,p='0',size='1280x720',wait='1500',extra='']=j.split(':');const [width,height]=size.split('x').map(Number)
 const pg=await b.newPage({viewport:{width,height}}); pg.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|GL Driver/.test(m.text())&&console.log(s,m.text().slice(0,600))); pg.on('pageerror',e=>console.log(s,'ERR',e.stack))
 const t=Date.now(); await pg.goto(`http://localhost:${port}/?scene=${s}&p=${p}&wait=${wait}&gfx=${process.env.GFX||'high'}${extra}`)
 await pg.waitForFunction('window.READY',null,{timeout:75000}).catch(()=>console.log(s,'TIMEOUT'))
 const d=await pg.evaluate(()=>document.querySelector('canvas').toDataURL('image/png')); const f=`${out}/${s}${extra.replace(/\W+icon=/,'_')}-${p}${size==='1280x720'?'':'-'+size}.png`; fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64')); console.log(f,Date.now()-t,'ms'); await pg.close()}
const q=[...jobs]; await Promise.all([0,1].map(async()=>{while(q.length)await run(q.shift())})); await b.close(); srv.close()
