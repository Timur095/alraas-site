// Converts rendered frames (tools/shot.mjs) into the poster images used before 3D loads
import sharp from 'sharp'; import fs from 'fs'
const d=process.argv[2]
for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.png'))){let n=f.replace(/-0(\.\d+)?(-\d+x\d+)?\.png$/,''); if(/hero.*780x/.test(f)) n='hero-tall'; n=n.replace('icons_','icon-'); await sharp(`${d}/${f}`).webp({quality:n.startsWith('icon')?82:74}).toFile(`public/3d/poster/${n}.webp`)}
await sharp(`${d}/hero-0-1600x900.png`).resize(1200,630).composite([{input:await sharp('public/img/logo-light.webp').resize(420).toBuffer(),left:50,top:200}]).jpeg({quality:84}).toFile('public/img/og.jpg')
