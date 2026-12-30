// Rebuilds the light logo from the original: black letters become light, gold keeps its colour and clean alpha.
import sharp from 'sharp'
const src=process.argv[2]
const {data,info}=await sharp(src).ensureAlpha().raw().toBuffer({resolveWithObject:true})
for(let i=0;i<data.length;i+=4){const [r,g,b]=[data[i],data[i+1],data[i+2]],mx=Math.max(r,g,b),mn=Math.min(r,g,b); const sat=mx?(mx-mn)/mx:0; if(mx<90||(sat<.25&&mx<200)){data[i]=234;data[i+1]=240;data[i+2]=255}else if(mx>8){const k=Math.min(1.18,255/mx);data[i]*=k;data[i+1]*=k;data[i+2]*=k}}
const im=()=>sharp(data,{raw:{width:info.width,height:info.height,channels:4}})
console.log(info.width,info.height)
await im().webp({quality:92}).toFile('public/img/logo-light.webp')
const sx=info.width/712
const crop=(x,y,w,h)=>im().extract({left:Math.round(x*sx),top:Math.round(y*sx),width:Math.round(w*sx),height:Math.round(h*sx)})
await crop(302,22,108,170).webp({quality:92}).toFile('public/img/emblem.webp')
await crop(196,200,324,54).webp({quality:92}).toFile('public/img/wordmark.webp')
