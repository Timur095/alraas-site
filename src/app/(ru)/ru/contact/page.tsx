import { ContactPage } from '@/components/pages/ContactPage'
import { get } from '@/lib/content'
import { meta } from '@/lib/seo'
export const metadata = meta('ru', 'contact/', get('ru').meta.contact)
export default function Page() { return <ContactPage lang="ru" /> }
