import './landing.css'
import { Navbar } from './sections/Navbar'
import { Hero } from './sections/Hero'
import { HowItWorks } from './sections/HowItWorks'
import { WhyGradia } from './sections/WhyGradia'
import { FinalCta } from './sections/FinalCta'
import { Footer } from './sections/Footer'
import { GooDefs } from './ui/Goo'

export const Landing = () => (
  <div className="landing min-h-screen bg-white">
    <GooDefs />
    <Navbar />
    <main>
      <Hero />
      <HowItWorks />
      <WhyGradia />
      <FinalCta />
    </main>
    <Footer />
  </div>
)
