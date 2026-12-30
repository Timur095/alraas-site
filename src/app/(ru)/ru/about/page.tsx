import { AboutPage } from '@/components/pages/AboutPage'
import { get } from '@/lib/content'
import { meta } from '@/lib/seo'
export const metadata = meta('ru', 'about/', get('ru').meta.about)
export default function Page() { return <AboutPage lang="ru" /> }
