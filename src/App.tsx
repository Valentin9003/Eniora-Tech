import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Services } from './components/Services'
import { Audience } from './components/Audience'
import { WhyEniora } from './components/WhyEniora'
import { Technologies } from './components/Technologies'
import { Process } from './components/Process'
import { Showcase } from './components/Showcase'
import { Boundaries } from './components/Boundaries'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { ScrollProgress } from './components/ScrollProgress'

export default function App() {
  return (
    <>
      <div className="ambient" aria-hidden="true" />
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Audience />
        <WhyEniora />
        <Technologies />
        <Process />
        <Showcase />
        <Boundaries />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
