import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { Nav } from './components/Nav'
import { Footer } from './components/Footer'
import { CookieConsent } from './components/CookieConsent'
import { AppErrorBoundary } from './components/AppErrorBoundary'
import { ConsentProvider, useConsent } from './hooks/useConsent'
import { useSmoothScroll, scrollToRoute } from './hooks/useSmoothScroll'
import { ScrollTrigger } from './lib/gsap'
import { HomePage } from './pages/HomePage'
import { Privacy } from './pages/Privacy'
import { Cookies } from './pages/Cookies'
import { Credits } from './pages/Credits'
import { ErrorPage } from './pages/ErrorPage'
import { NotFound } from './pages/NotFound'

function ScrollManager() {
  const location = useLocation()

  useEffect(() => {
    // The pre-React text layer is only for the home hero. Keep it in the DOM
    // so it can be reused on the way back, but hide it on other routes.
    const home = location.pathname === '/'
    document.documentElement.classList.toggle('has-static-hero', home)
    // Keep the hidden home heading out of the accessibility tree and the
    // document outline on legal, error and 404 routes.
    const staticHero = document.getElementById('static-hero')
    if (staticHero) staticHero.hidden = !home
    scrollToRoute(location)
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 220)
    return () => window.clearTimeout(timer)
  }, [location])

  return null
}

function ConsentAwareAnalytics() {
  const { hasConsent } = useConsent()
  return hasConsent('analytics') ? <Analytics /> : null
}

export default function App() {
  useSmoothScroll()

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  return (
    <ConsentProvider>
      <BrowserRouter>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <ScrollManager />
        <ConsentAwareAnalytics />
        <AppErrorBoundary>
          <Nav />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/cookies" element={<Cookies />} />
            <Route path="/credits" element={<Credits />} />
            <Route
              path="/error"
              element={
                <ErrorPage
                  code="500"
                  eyebrow="Unexpected error"
                  title="Something interrupted the studio."
                  message="If you reached this page directly, there is nothing broken to fix — it exists as the fallback for runtime errors."
                  showReload
                />
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer />
        </AppErrorBoundary>
        <CookieConsent />
      </BrowserRouter>
    </ConsentProvider>
  )
}
