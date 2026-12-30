import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import type { Tier } from './engine'

const NOISE = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float wave(vec2 p,float t){ mat2 m=mat2(.8,.6,-.6,.8); float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vn(p*vec2(.75,1.25)+vec2(t*.5,-t*.32)*(1.+float(i)*.35)); p=m*p*2.03+7.3; a*=.52; } return s; }`

/** Night water: planar reflection broken by moving ripples, with light lanes running across the surface. */
export function water(o: { size: number; ripple: number; tier: Tier; lanes?: number; grid?: number; fade: number; color?: string }) {
  const uniforms: Record<string, THREE.IUniform> = {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    uT: { value: 0 }, uRipple: { value: o.ripple }, uLanes: { value: o.lanes ?? 1 }, uGrid: { value: o.grid ?? 14 }, uFade: { value: o.fade }, uBase: { value: new THREE.Color(o.color ?? '#050b22') },
  }
  const shader = {
    name: 'NightWater', uniforms,
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; void main(){ vUv=textureMatrix*vec4(position,1.); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uT,uRipple,uLanes,uGrid,uFade; uniform vec3 uBase; varying vec4 vUv; varying vec3 vW; ${NOISE}
    float lane(float x,float w){ float d=abs(fract(x-.5)-.5); float fw=fwidth(x); return smoothstep(w+fw*1.4,w,d)*clamp(1.-fw*2.2,0.,1.); }
    void main(){
      vec2 p=vW.xz*uRipple; float e=.09;
      float n=wave(p,uT); vec2 g=vec2(wave(p+vec2(e,0.),uT)-n,wave(p+vec2(0.,e),uT)-n)/e;
      vec3 V=normalize(cameraPosition-vW); float dist=length(cameraPosition-vW);
      float calm=1./(1.+dist*.035); vec4 uv=vUv; uv.xy+=g*vec2(.018,.06)*uv.w*(.35+calm);
      vec3 refl=texture2DProj(tDiffuse,uv).rgb;
      vec3 N=normalize(vec3(-g.x*.16,1.,-g.y*.16));
      float fr=.06+.94*pow(1.-max(dot(N,V),0.),4.);
      vec3 c=uBase*(.45+n*.7)+min(refl,vec3(2.2))*fr*.8;
      vec2 q=vW.xz/uGrid; float cell=h21(floor(vec2(q.x,q.y*3.)));
      float lx=lane(q.y*3.,.012), lz=lane(q.x,.006);
      float ax=fract(q.x*.23+h21(vec2(floor(q.y*3.+.5),7.))*9.-uT*.07), az=fract(q.y*.35+h21(vec2(floor(q.x+.5),3.))*9.+uT*.05); float runX=pow(ax,7.)*smoothstep(1.,.93,ax), runZ=pow(az,7.)*smoothstep(1.,.93,az);
      float f=exp(-dist/uFade);
      vec3 blue=vec3(.12,.34,1.),vio=vec3(.42,.2,1.);
      c+=(blue*lx*(.10+2.4*runX)+vio*lz*(.10+2.2*runZ))*uLanes*f*(.8+g.x*.35);
      c+=mix(blue,vec3(1.),.5)*lx*lz*uLanes*f*2.;
      c=mix(vec3(.0035,.006,.022),c,exp(-dist/uFade*.55));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }
  const geo = new THREE.PlaneGeometry(o.size, o.size)
  let mesh: THREE.Mesh
  if (o.tier > 0) {
    const s = o.tier === 2 ? 1024 : 512
    mesh = new Reflector(geo, { textureWidth: s, textureHeight: s, shader, multisample: 0, clipBias: 0.001 })
  } else {
    mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...uniforms, tDiffuse: { value: new THREE.DataTexture(new Uint8Array([5, 9, 34, 255]), 1, 1) }, textureMatrix: { value: new THREE.Matrix4() } }, vertexShader: shader.vertexShader, fragmentShader: shader.fragmentShader }));
    ((mesh.material as THREE.ShaderMaterial).uniforms.tDiffuse.value as THREE.DataTexture).needsUpdate = true
  }
  (mesh.material as THREE.Material).userData.own = true
  mesh.rotation.x = -Math.PI / 2
  const m = mesh.material as THREE.ShaderMaterial
  return { mesh, tick: (t: number) => { m.uniforms.uT.value = t }, set: (k: string, v: number) => { m.uniforms[k].value = v } }
}
