import { HomePage } from '@/components/pages/HomePage'
import { get } from '@/lib/content'
import { meta } from '@/lib/seo'
export const metadata = meta('ru', '', get('ru').meta.home)
export default function Page() { return <HomePage lang="ru" /> }
