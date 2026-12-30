import { Shell } from '@/components/Shell'
import '@/app/globals.css'
export { viewport } from '@/lib/viewport'
export default function Layout({ children }: { children: React.ReactNode }) { return <Shell lang="en">{children}</Shell> }
