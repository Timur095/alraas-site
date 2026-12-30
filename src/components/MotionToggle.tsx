'use client'
import { useEffect, useState } from 'react'
import { motionOff, setMotionOff } from '@/three/support'
export function MotionToggle({ stop, play }: { stop: string; play: string }) {
  const [off, set] = useState(false)
  useEffect(() => { const f = () => set(motionOff()); f(); addEventListener('motionchange', f); return () => removeEventListener('motionchange', f) }, [])
  return <button type="button" className="motion" onClick={() => setMotionOff(!off)}><i className={off ? 'play' : 'pause'} aria-hidden />{off ? play : stop}</button>
}
