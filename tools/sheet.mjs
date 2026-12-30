// Contact sheet: node tools/sheet.mjs out.png cols cellWidth files...
import sharp from 'sharp'
const [out,c,w,...f]=process.argv.slice(2), C=+c, W=+w
const im=await Promise.all(f.map(x=>sharp(x).resize({width:W}).png().toBuffer({resolveWithObject:true})))
const H=Math.max(...im.map(i=>i.info.height)), R=Math.ceil(f.length/C)
await sharp({create:{width:W*C,height:H*R,channels:3,background:'#000'}}).composite(im.map((i,n)=>({input:i.data,left:(n%C)*W,top:Math.floor(n/C)*H}))).png().toFile(out)
