import './landing.css'
import './home.css'
import { Navbar } from './sections/Navbar'
import { Hero } from './sections/Hero'
import { TryIt } from './sections/TryIt'
import { Statement } from './sections/Statement'
import { KaiSays } from './sections/KaiSays'
import { FinalCta } from './sections/FinalCta'
import { Footer } from './sections/Footer'
import { GooDefs } from './ui/Goo'

export const Landing = () => (
  <div className="landing min-h-screen">
    <GooDefs />
    <Navbar />
    <main>
      <Hero />
      <TryIt />
      <Statement />
      <KaiSays />
      <FinalCta />
    </main>
    <Footer />
  </div>
)
