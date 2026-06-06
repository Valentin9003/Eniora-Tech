import { StrictMode } from 'react'
import { ViteReactSSG } from 'vite-react-ssg/single-page'
import App from './App'
import { I18nProvider } from './i18n/I18nContext'
import './styles/global.css'

// Static-site generation: the page is pre-rendered to HTML at build time
// (great for SEO) and hydrated in the browser.
export const createRoot = ViteReactSSG(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
)
