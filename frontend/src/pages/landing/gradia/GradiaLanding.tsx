import './gradia.css'
import { PageMeta } from '@/components/seo/PageMeta'
import { SEO_ROUTES } from '@/lib/seoConfig'
import { Faq } from './Faq'
import { Footer } from './Footer'
import { Hero } from './Hero'
import { PinnedStory } from './PinnedStory'
import { StickyNav } from './StickyNav'
import { useDark } from './useDark'

export function GradiaLanding() {
  const dark = useDark()
  return (
    <div className={`gm-landing${dark ? ' dark' : ''}`}>
      <PageMeta {...SEO_ROUTES.home} />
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
