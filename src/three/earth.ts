import * as THREE from 'three'
import { tex } from './materials'

/** lat/lon in degrees to a point on a sphere whose texture seam matches SphereGeometry */
export function geo(lat: number, lon: number, r = 1) {
  const p = ((90 - lat) * Math.PI) / 180, t = ((lon + 180) * Math.PI) / 180
  return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t))
}
export const DUBAI: [number, number] = [25.07, 55.14]

/** Planet: relief, night lights and highlighted regions are all read from one 5-layer greyscale atlas. */
export function earth(base: string, radius: number, o: { highlight?: number; segments?: number; onLoad?: () => void } = {}) {
  const uniforms = {
    uA: { value: tex(base + 'globe-atlas.webp', false, o.onLoad) }, uHi: { value: o.highlight ?? 0 }, uT: { value: 0 }, uL: { value: new THREE.Vector3(-0.5, 0.45, 0.75).normalize() },
    uD: { value: geo(...DUBAI) }, uE: { value: geo(42, 62) }, uCos: { value: 0.72 },
  }
  const tx = uniforms.uA.value; tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false; tx.wrapT = THREE.ClampToEdgeWrapping
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 vUv; varying vec3 vN,vO,vP; void main(){ vUv=uv; vO=normalize(position); vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D uA; uniform float uHi,uT,uCos; uniform vec3 uL,uD,uE; varying vec2 vUv; varying vec3 vN,vO,vP;
    float lay(vec2 u,float i){ return texture2D(uA,vec2(u.x,(4.-i+clamp(u.y,.002,.998))/5.)).r; }
    void main(){
      vec3 V=normalize(cameraPosition-vP), N=normalize(vN);
      float land=smoothstep(.3,.7,lay(vUv,0.)), e=lay(vUv,2.); vec2 d=vec2(1./2048.,1./1024.);
      float sx=lay(vUv+vec2(d.x*1.5,0.),2.)-lay(vUv-vec2(d.x*1.5,0.),2.), sy=lay(vUv+vec2(0.,d.y*1.5),2.)-lay(vUv-vec2(0.,d.y*1.5),2.);
      vec3 T=normalize(cross(vec3(0.,1.,0.),N)+1e-5), B=cross(N,T);
      vec3 n=normalize(N-(T*sx+B*sy)*2.6*land);
      float dif=max(dot(n,uL),0.), wrap=.5+.5*dot(n,uL);
      float eur=smoothstep(.45,.95,dot(vO,uE));
      vec3 sea=mix(vec3(.006,.014,.055),vec3(.016,.045,.19),wrap);
      vec3 H=normalize(uL+V); sea+=vec3(.08,.16,.6)*pow(max(dot(N,H),0.),30.)*.5;
      vec3 lc=mix(vec3(.010,.018,.062),vec3(.060,.088,.24),clamp(e*1.5,0.,1.));
      vec3 ground=lc*(.22+1.35*wrap*wrap+.6*dif)*(1.+eur*1.05)+vec3(.012,.006,.05)*eur*land;
      vec3 c=mix(sea,ground,land);
      float l0=lay(vUv,0.); float coast=smoothstep(.08,.5,l0)*smoothstep(.92,.5,l0); c+=vec3(.10,.24,.95)*coast*(.5+eur*.6);
      float cl=lay(vUv,1.); c+=mix(vec3(1.,.62,.28),vec3(1.,.82,.58),cl)*pow(cl,1.15)*4.2*(.55+eur*.75)*land;
      float hf=lay(vUv,3.), ho=lay(vUv,4.); c+=(vec3(.16,.16,.95)*hf*.42+vec3(.55,.5,1.3)*ho*.95)*uHi;
      float dd=acos(clamp(dot(vO,uD),-1.,1.)); float r=fract(uT*.22); c+=vec3(.6,.55,1.5)*smoothstep(.006,.0,abs(dd-r*.22))*(1.-r)*.9*land;
      vec2 g=vec2(vUv.x*36.,vUv.y*18.); vec2 q=abs(fract(g-.5)-.5)/fwidth(g); c+=vec3(.10,.16,.5)*(1.-min(min(q.x,q.y),1.))*.16;
      float fr=1.-max(dot(N,V),0.); c+=mix(vec3(.10,.26,1.),vec3(.42,.2,1.),smoothstep(-.4,.8,N.x))*pow(fr,3.2)*.95;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  mat.userData.own = true
  const seg = o.segments ?? 96, group = new THREE.Group()
  const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, seg, seg / 2), mat)
  const am = new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN,vP; void main(){ vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 vN,vP; void main(){ float d=max(-dot(normalize(vN),normalize(cameraPosition-vP)),0.); float a=pow(smoothstep(0.,.62,d),2.4); vec3 c=mix(vec3(.12,.32,1.),vec3(.46,.24,1.),smoothstep(-.5,.7,vN.x)); gl_FragColor=vec4(c*a*.55,a); }`,
  })
  am.userData.own = true
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.17, 64, 32), am)
  group.add(ball)
  return { group, ball, atmo, uniforms, tick: (t: number) => { uniforms.uT.value = t } }
}

/** Arc above the surface with a pulse of light running along it. Decorative: never tied to a delivery route. */
export function arc(a: THREE.Vector3, b: THREE.Vector3, lift: number, width: number, color: string, phase: number) {
  const r = a.length(), mid = a.clone().add(b).normalize().multiplyScalar(r * (1 + lift))
  const c1 = a.clone().lerp(mid, 0.55).normalize().multiplyScalar(r * (1 + lift * 0.86)), c2 = b.clone().lerp(mid, 0.55).normalize().multiplyScalar(r * (1 + lift * 0.86))
  const g = new THREE.TubeGeometry(new THREE.CubicBezierCurve3(a, c1, c2, b), 64, width, 5)
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(color) }, uP: { value: phase } },
    vertexShader: 'varying float u; void main(){ u=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uT,uP; uniform vec3 uC; varying float u; void main(){ float h=fract(uT*.13+uP); float d=h-u; float tail=d>0.?exp(-d*9.):0.; float e=smoothstep(0.,.08,u)*smoothstep(1.,.92,u); gl_FragColor=vec4(uC*(.10+tail*3.2)*e,1.); }`,
  })
  m.userData.own = true
  const mesh = new THREE.Mesh(g, m); return { mesh, tick: (t: number) => { m.uniforms.uT.value = t } }
}
