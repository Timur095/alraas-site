// Local preview of ./out with a stand-in for /send.php (logs the fields, sends nothing). ?fail in the message returns 500.
import http from 'http'; import fs from 'fs'; import path from 'path'; import zlib from 'zlib'
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.glb':'model/gltf-binary','.woff2':'font/woff2'}
const port=+(process.argv[2]||4173)
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0])
 if(u==='/send.php'){if(q.method!=='POST'){r.statusCode=405;return r.end()} let b='';q.on('data',d=>b+=d).on('end',()=>{fs.appendFileSync('/tmp/enquiries.log',b+'\n');r.statusCode=b.includes('FAIL')?500:200;r.end('ok')});return}
 let f=path.join('out',u); if(u.endsWith('/')) f+='index.html'; else if(fs.existsSync(f)&&fs.statSync(f).isDirectory()){r.writeHead(301,{location:u+'/'});return r.end()}
 if(!f.startsWith('out')||!fs.existsSync(f)){r.statusCode=404;f='out/404.html'}
 const e=path.extname(f); r.setHeader('content-type',T[e]||'application/octet-stream'); const d=fs.readFileSync(f)
 if(/html|js|css|xml|txt/.test(e)){r.setHeader('content-encoding','gzip');r.end(zlib.gzipSync(d))}else r.end(d)}).listen(port,()=>console.log('http://localhost:'+port))
