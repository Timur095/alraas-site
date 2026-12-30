import type { StageFactory } from '../engine'
/** Every scene is a separate chunk, downloaded only when its section approaches the viewport. */
export const SCENES = {
  hero: () => import('./hero'),
  oil: () => import('./oil'),
  fertilizer: () => import('./fertilizer'),
  ore: () => import('./ore'),
  steel: () => import('./steel'),
  nonferrous: () => import('./nonferrous'),
  chemicals: () => import('./chemicals'),
  globe: () => import('./globe'),
  process: () => import('./process'),
  about: () => import('./about'),
  icons: () => import('./icons'),
} satisfies Record<string, () => Promise<{ default: StageFactory }>>
export type SceneId = keyof typeof SCENES
