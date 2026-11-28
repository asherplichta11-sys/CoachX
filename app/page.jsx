import Brief from '../components/brief';
import Marquee from '../components/marquee';
import { inquiryBooking, inquiryEmail, walkthrough } from '../lib/site';

const services = [
  ['Team Websites', 'Give players and families one place to find schedules, results, rosters, and player stats.'],
  ['Game-Day Tools', 'Run the clock, manage lineups, and enter plays on the bench. Review box scores and season trends after the game.'],
  ['Scouting And Prep', 'Keep opponent notes, build printable scouting reports, and compare results against your team goals.']
];
const statCounts = [[14, 'Players'], [26, 'Games'], [28, 'Scouting Notebooks'], [7, 'Coach Tools'], [21, 'Stat Categories']];
const headline = ['More', 'Time', 'To', 'Coach.'];

export const metadata = { alternates: { canonical: '/' } };

export default function Home() {
  return (
    <main id="content" tabIndex={-1}>
      <section className="shell hero-grid">
        <div className="hero-copy">
          <h1>{headline.map((word, index) => (
            <span key={word}><span className="hero-word">{word}</span>{index < headline.length - 1 ? ' ' : ''}</span>
          ))}</h1>
          <p>Basketball websites and coaching tools for high school and AAU programs.</p>
          <div className="hero-actions">
            <a className="button" data-magnetic href="/demo.html">Try The Demo</a>
            <a className="text-link" href="/work">See Our Work</a>
          </div>
        </div>
        <figure className="hero-device">
          <picture className="device-screen">
            <source media="(max-width: 720px)" srcSet="/screens/coaches-panel-small.webp" />
            <img src="/screens/coaches-panel.webp" width="1440" height="697" fetchPriority="high"
              alt="The St. Xavier Coaches Panel with links to analytics, scouting, stats entry, and roster tools" />
          </picture>
          <figcaption>St. Xavier Basketball Coaches Panel</figcaption>
        </figure>
      </section>
      <Marquee />
      <section className="shell section" data-reveal>
        <div className="section-heading" data-reveal-item>
          <h2>What We Build</h2>
          <p>CoachX is a basketball web studio. We build team sites and coaching tools that give staffs more time to work with their players.</p>
        </div>
        <dl className="service-list">
          {services.map(([name, description]) => <div className="service-row" data-reveal-item key={name}>
            <dt>{name}</dt><dd>{description}</dd>
          </div>)}
        </dl>
      </section>
      <section className="tour" data-tour>
        <div className="tour-pin" data-tour-pin>
          <div className="shell">
            <div className="section-heading" data-reveal><h2>From Tipoff To Film Review</h2></div>
            <div className="tour-grid">
              <div className="tour-steps" aria-label="St. Xavier app screens">
                {walkthrough.map((screen) => <button type="button" data-tour-label key={screen.id} aria-controls={'tour-' + screen.id}>
                  {screen.title}
                </button>)}
              </div>
              <div className="tour-visual">
                {walkthrough.map((screen) => <figure className="tour-slide" data-tour-slide id={'tour-' + screen.id} key={screen.id}>
                  <a href={'/screens/' + screen.id + '.webp'}>
                    <img src={'/screens/' + screen.id + '.webp'} width={screen.width} height={screen.height} loading="lazy" alt={screen.title + ' in the St. Xavier app'} />
                  </a>
                  <figcaption><strong>{screen.title}</strong><span>{screen.description}</span></figcaption>
                </figure>)}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="shell section case-band" data-reveal>
        <div className="section-heading" data-reveal-item>
          <h2>St. Xavier Basketball</h2>
          <p>One site for the varsity schedule, team stats, and a private workspace where coaches record games and prepare for opponents.</p>
          <a className="text-link" href="/work">Read The Case Study</a>
        </div>
        <dl className="stats-rail" aria-label="St. Xavier program at the time shown" data-reveal-item>
          {statCounts.map(([number, label]) => <div key={label}><dt><span aria-hidden="true" data-counter={number}>{number}</span><span className="sr-only">{number}</span></dt><dd>{label}</dd></div>)}
        </dl>
        <svg className="court" viewBox="0 0 940 500" fill="none" aria-hidden="true">
          <path data-court-line d="M25 25H915V475H25Z M470 25V475 M25 160H190V340H25 M915 160H750V340H915 M25 66C160 66 265 140 265 250S160 434 25 434 M915 66C780 66 675 140 675 250S780 434 915 434" />
          <circle data-court-line cx="470" cy="250" r="58" />
        </svg>
      </section>
      <section className="shell section plan-grid" id="plan" data-reveal>
        <div className="section-heading" data-reveal-item>
          <h2>Plan Your Site</h2>
          <p>Pick the features your staff needs and download a brief to share with your team.</p>
          <a className="text-link" href="/packages">Compare Packages</a>
        </div>
        <div data-reveal-item><Brief /></div>
      </section>
      <section className="shell section contact-block" id="contact" data-reveal>
        <div className="section-heading" data-reveal-item>
          <h2>Talk Basketball</h2>
          <p>Tell us about your program and what you’d like your team site to do.</p>
        </div>
        {inquiryBooking ? <a className="button" data-magnetic data-reveal-item href={inquiryBooking}>Book A Call</a>
          : inquiryEmail ? <a className="button" data-magnetic data-reveal-item href={'mailto:' + inquiryEmail}>Email CoachX</a>
          : <div className="contact-fallback" data-reveal-item>
              <a className="button" data-magnetic href="https://github.com/asherplichta11-sys/CoachX/issues/new?title=CoachX%20project%20inquiry">Start A GitHub Inquiry</a>
              <p>GitHub inquiries are public.</p>
            </div>}
      </section>
    </main>
  );
}
