import { Link } from 'react-router-dom'
import { BRAND } from '../config/brand'
import { useConsent } from '../hooks/useConsent'
import { BrandMark } from './ui/BrandMark'
import { SocialIcon } from './ui/SocialIcon'

const SOCIALS = [
  {
    label: 'GitHub',
    icon: 'github',
    href: 'https://github.com/Matheshs777',
    accent: '#ffffff',
  },
  {
    label: 'LinkedIn',
    icon: 'linkedin',
    href: 'https://www.linkedin.com/in/mathesh-s-598ab7367',
    accent: '#0a66c2',
  },
  {
    label: 'Instagram',
    icon: 'instagram',
    href: 'https://www.instagram.com/mathesh_x_7/',
    accent: '#e1306c',
  },
  {
    label: 'Email',
    icon: 'email',
    href: `mailto:${BRAND.contact.email}`,
    accent: '#ea4335',
  },
  {
    label: 'WhatsApp',
    icon: 'whatsapp',
    href: 'https://wa.me/916369669003',
    accent: '#25d366',
  },
  {
    label: 'Sketchfab',
    icon: 'sketchfab',
    href: 'https://sketchfab.com/Mathesh_7',
    accent: '#1caad9',
  },
  { label: 'X', icon: 'x', href: 'https://x.com/Mathesh_Mech', accent: '#ffffff' },
]

const EXPLORE = [
  { label: 'Automobile', to: '/#automobile' },
  { label: 'Superbike', to: '/#superbike' },
  { label: 'Engineering', to: '/#engineering' },
]

const DETAILS = [
  { label: 'Philosophy', to: '/#philosophy' },
  { label: 'Gallery', to: '/#gallery' },
  { label: 'Asset credits', to: '/credits' },
  { label: 'Privacy policy', to: '/privacy' },
  { label: 'Cookie policy', to: '/cookies' },
]

export function Footer() {
  const { openSettings } = useConsent()

  return (
    <footer className="footer" id="footer">
      <div className="container footer__top">
        <div className="footer__brand">
          <div className="footer__mark">
            <BrandMark height={34} />
            <p className="footer__wordmark">{BRAND.name}</p>
          </div>
          <p className="footer__tagline">{BRAND.tagline}</p>
          <p className="footer__note">
            Two concept studies, presented as a single design language.
          </p>
        </div>

        <div className="footer__columns">
          <div className="footer__column">
            <h3>Explore</h3>
            {EXPLORE.map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
          </div>

          <div className="footer__column">
            <h3>Studio</h3>
            <p>{BRAND.contact.location}</p>
            <a href={`mailto:${BRAND.contact.email}`}>{BRAND.contact.email}</a>
            <p>By appointment only</p>
          </div>

          <div className="footer__column">
            <h3>Details</h3>
            {DETAILS.map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
            <button type="button" className="footer__link-button" onClick={openSettings}>
              Cookie settings
            </button>
          </div>
        </div>
      </div>

      <div className="container footer__legal">
        <p>
          © 2026 {BRAND.legal}. A fictional marque. Vehicles, specifications and
          availability are illustrative design studies, not a production programme.
          Vehicle models are third-party assets (CC BY 4.0); liveries and sponsor
          logos remain the property of their owners. See the{' '}
          <Link to="/credits">Asset credits</Link>.
        </p>
        <Link className="footer__top-link" to="/#home">
          Back to top <span aria-hidden="true">↑</span>
        </Link>
      </div>

      <div className="container footer__credit">
        <p className="footer__credit-line">
          <span className="footer__credit-label">Designed by</span>
          <a
            className="footer__credit-name"
            href="https://mathesh-mech.vercel.app/"
            target="_blank"
            rel="noreferrer noopener"
          >
            Mathesh
          </a>
        </p>
        <nav className="footer__socials" aria-label="Mathesh on social media">
          {SOCIALS.map(({ label, href, icon, accent }) => (
            <a
              key={label}
              className="footer__social"
              href={href}
              aria-label={label}
              data-label={label}
              style={{ '--brand': accent }}
              target={href.startsWith('mailto:') ? undefined : '_blank'}
              rel={href.startsWith('mailto:') ? undefined : 'noreferrer noopener'}
            >
              <SocialIcon name={icon} />
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}
