import { AboutPage } from '@/components/pages/AboutPage'
import { get } from '@/lib/content'
import { meta } from '@/lib/seo'
export const metadata = meta('en', 'about/', get('en').meta.about)
export default function Page() { return <AboutPage lang="en" /> }
