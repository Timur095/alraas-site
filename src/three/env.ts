import * as THREE from 'three'

/** Procedural studio: blue and violet soft boxes that give metals the brand reflections. No HDR download. */
export function brandEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene()
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(50, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 p; void main(){ float h=p.y; vec3 c=mix(vec3(.035,.055,.16),vec3(.012,.018,.06),smoothstep(0.,.9,h)); c=mix(c,vec3(.012,.012,.03),smoothstep(0.,-.4,h)); c+=vec3(.10,.10,.34)*exp(-abs(h)*7.); gl_FragColor=vec4(c,1.); }`,
    }),
  )
  s.add(dome)
  const box = (c: string, i: number, w: number, h: number, p: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }))
    m.position.set(...p); m.lookAt(0, 0, 0); s.add(m)
  }
  box('#ffffff', 9, 14, 5, [4, 18, 6])
  box('#dfe6ff', 6, 3, 16, [-16, 7, 10])
  box('#315bff', 11, 9, 14, [-19, 5, -9])
  box('#7438f5', 12, 9, 14, [19, 5, -8])
  box('#a99bff', 5, 20, 2, [0, 6, -20])
  box('#ffb27a', 2.6, 5, 4, [15, 3, 14])
  const g = new THREE.PMREMGenerator(renderer)
  const t = g.fromScene(s, 0.02).texture
  g.dispose()
  s.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material)?.dispose?.() })
  return t
}
