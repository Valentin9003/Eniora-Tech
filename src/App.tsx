import { CinemaProvider } from './components/cinema/CinemaContext'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Services } from './components/Services'
import { WhyEniora } from './components/WhyEniora'
import { Technologies } from './components/Technologies'
import { Process } from './components/Process'
import { Showcase } from './components/Showcase'
import { FAQ } from './components/FAQ'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { ScrollProgress } from './components/ScrollProgress'
import { Analytics } from '@vercel/analytics/react'

export default function App() {
  return (
    <CinemaProvider>
      <Analytics />
      <ScrollProgress />
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Services />
        <Showcase />
        <Process />
        <Technologies />
        <WhyEniora />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </CinemaProvider>
  )
}
