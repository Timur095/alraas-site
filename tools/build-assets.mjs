// Turns raw sources into web-ready assets: WebP textures, Meshopt GLB, packed globe atlas.
import sharp from 'sharp'; import fs from 'fs'; import {execFileSync} from 'child_process'
import {geoEquirectangular,geoPath} from 'd3-geo'; import {feature} from 'topojson-client'
const R='tools/raw',O='public/3d'; fs.mkdirSync(O,{recursive:true})
const tex=(t,s)=>Promise.all([['Diffuse','d',72],['nor_gl','n',78],['Rough','r',60]].map(([k,x,q])=>
  sharp(`${R}/tex/${t}_${k}.jpg`).resize(s,s).webp({quality:q}).toFile(`${O}/${t}_${x}.webp`)))
await Promise.all([tex('concrete_floor_worn_001',1024),tex('rock_face_03',1024),tex('gravel_floor_02',512),tex('metal_plate',512)])
for(const [m,r] of [['moon_rock_01',.35],['moon_rock_03',.5],['moon_rock_05',.35],['Barrel_01',1],['chemistry_set',.5]])
  execFileSync('npx',['gltf-transform','optimize',`${R}/${m}/${m}.gltf`,`${O}/${m}.glb`,'--compress','meshopt','--texture-compress','webp','--texture-size','512','--simplify-ratio',String(r),'--simplify-error','0.002'],{stdio:'inherit'})
// Globe atlas: five greyscale layers stacked vertically: land, lights, relief, presence fill, presence outline
const W=2048,H=1024,img='node_modules/three-globe/example/img/'
const topo=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'))
const fc=feature(topo,topo.objects.countries)
const land=feature(topo,topo.objects.land)
const PRES=['Kazakhstan','Uzbekistan','Kyrgyzstan','Azerbaijan','Georgia','Turkey','United Kingdom','China','United Arab Emirates','Saudi Arabia','Qatar','Kuwait','Bahrain','Oman','Tanzania']
const sel=fc.features.filter(f=>PRES.includes(f.properties.name)); if(sel.length!==PRES.length) throw Error('missing '+PRES.filter(p=>!sel.some(f=>f.properties.name===p)))
const proj=geoEquirectangular().scale(W/2/Math.PI).translate([W/2,H/2]), path=geoPath(proj)
const svg=(b)=>sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#000"/>${b}</svg>`)).greyscale().png().toBuffer()
// City lights only: subtract the blurred image so that bright deserts do not glow
async function cityLights(){
  const raw=s=>s.greyscale().raw().toBuffer(), src=()=>sharp(img+'earth-night.jpg').resize(W,H)
  const [a,b]=await Promise.all([raw(src()),raw(src().blur(9))]); const d=Buffer.alloc(W*H)
  for(let i=0;i<d.length;i++) d[i]=Math.max(0,Math.min(255,(a[i]-b[i]-10)*3.4))
  return sharp(d,{raw:{width:W,height:H,channels:1}}).png().toBuffer()
}
const layers=await Promise.all([
  svg(`<path d="${path(land)}" fill="#fff"/>`),
  cityLights(),
  sharp(img+'earth-topology.png').resize(W,H).greyscale().normalise().png().toBuffer(),
  svg(sel.map(f=>`<path d="${path(f)}" fill="#fff"/>`).join('')),
  svg(sel.map(f=>`<path d="${path(f)}" fill="none" stroke="#fff" stroke-width="1.6"/>`).join('')),
])
await sharp({create:{width:W,height:H*5,channels:3,background:'#000'}}).composite(layers.map((input,i)=>({input,left:0,top:i*H}))).greyscale().webp({quality:72}).toFile(`${O}/globe-atlas.webp`)
