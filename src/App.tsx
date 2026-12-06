import { CinemaProvider } from './components/cinema/CinemaContext'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Services } from './components/Services'
import { Technologies } from './components/Technologies'
import { Process } from './components/Process'
import { Showcase } from './components/Showcase'
import { FAQ } from './components/FAQ'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { ScrollProgress } from './components/ScrollProgress'
import { AnalyticsConsentProvider } from './components/AnalyticsConsent'

export default function App() {
  return (
    <AnalyticsConsentProvider>
      <CinemaProvider>
        <ScrollProgress />
        <Navbar />
        <main id="main" tabIndex={-1}>
          <Hero />
          <Services />
          <Showcase />
          <Technologies />
          <Process />
          <FAQ />
          <Contact />
        </main>
        <Footer />
      </CinemaProvider>
    </AnalyticsConsentProvider>
  )
}
