import './landing.css'
import { Navbar } from './sections/Navbar'
import { Hero } from './v3/Hero'
import { Story } from './v3/Story'
import { FinalCta } from './v3/FinalCta'
import { Footer } from './sections/Footer'
import { GooDefs } from './ui/Goo'

export const Landing = () => (
  <div className="landing min-h-screen bg-white">
    <GooDefs />
    <Navbar />
    <main>
      <Hero />
      <Story />
      <FinalCta />
    </main>
    <Footer />
  </div>
)
