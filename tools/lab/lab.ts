import { Engine } from '../../src/three/engine'
import { SCENES } from '../../src/three/scenes'
const q = new URLSearchParams(location.search), id = q.get('scene')!, c = document.querySelector('canvas')!
if (q.get('icon')) c.dataset.icon = q.get('icon')!
const eng = Engine.get()
const f = await (SCENES as any)[id]()
const v = eng.add(c, f.default, { onReady: () => { setTimeout(() => ((window as any).READY = true), Number(q.get('wait') ?? 1500)) } })
v.setProgress(Number(q.get('p') ?? 0))
;(window as any).view = v
