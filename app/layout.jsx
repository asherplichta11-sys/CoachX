import 'lenis/dist/lenis.css';
import './globals.css';
import MotionController from '../components/motion';
import { siteOrigin } from '../lib/site';

const description = 'CoachX builds basketball websites and coaching tools for high school and AAU programs. See schedules, live game stats, analytics, and scouting in one place.';

export const metadata = {
  ...(siteOrigin ? { metadataBase: new URL(siteOrigin) } : {}),
  title: { default: 'CoachX | Basketball Websites and Coaching Tools', template: '%s | CoachX' },
  description,
  icons: { icon: '/coachx-icon.png' },
  openGraph: { siteName: 'CoachX', type: 'website', description }
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,850&amp;family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet" />
      </head>
      <body>
        <a className="skip-link" href="#content">Skip to content</a>
        <header className="site-header">
          <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <a className="site-brand" href="/" aria-label="CoachX home"><img src="/coachx-wordmark.jpg" width="340" height="71" alt="CoachX" /></a>
            <nav className="main-nav" aria-label="Main navigation">
              <a href="/work">Our Work</a><a href="/packages">Packages</a><a href="/demo.html">Demo</a><a href="/#plan">Plan Your Site</a>
            </nav>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="shell flex flex-wrap items-center justify-between gap-4">
            <a className="site-brand" href="/" aria-label="CoachX home"><img src="/coachx-wordmark.jpg" width="340" height="71" alt="CoachX" loading="lazy" /></a>
            <nav className="main-nav" aria-label="Footer navigation">
              <a href="/work">Our Work</a><a href="/packages">Packages</a><a href="/#contact">Contact</a>
            </nav>
          </div>
        </footer>
        <MotionController />
      </body>
    </html>
  );
}
