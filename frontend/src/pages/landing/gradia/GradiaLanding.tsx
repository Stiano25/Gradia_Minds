import './gradia.css'
import { PageMeta } from '@/components/seo/PageMeta'
import { SEO_ROUTES } from '@/lib/seoConfig'
import { buildHomeSchemas } from '@/lib/seoSchema'
import { Faq, FAQ_QUESTIONS } from './Faq'
import { Footer } from './Footer'
import { Hero } from './Hero'
import { PinnedStory } from './PinnedStory'
import { StickyNav } from './StickyNav'
import { useDark } from './useDark'

const HOME_JSON_LD = buildHomeSchemas(FAQ_QUESTIONS)

export function GradiaLanding() {
  const dark = useDark()
  return (
    <div className={`gm-landing${dark ? ' dark' : ''}`}>
      <PageMeta {...SEO_ROUTES.home} jsonLd={HOME_JSON_LD} />
      <main>
        <Hero />
        <PinnedStory />
        <Faq />
      </main>
      <Footer />
      <StickyNav />
    </div>
  )
}
