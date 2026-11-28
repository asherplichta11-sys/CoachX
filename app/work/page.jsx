import Image from 'next/image';
import Link from 'next/link';
import { ScreenFigure } from '../../components/gallery';
import content from '../../lib/content.json';
import { screens, stxUrl } from '../../lib/site';

export const metadata = {
  alternates: { canonical: '/work' },
  title: 'St. Xavier Basketball Case Study',
  description: 'See the St. Xavier basketball website and private coaching workspace, with live game entry, scouting reports, and season analytics.'
};

const caseScreen = screens.find((screen) => screen.id === 'coaches-panel');
const caseScreens = ['live-game', 'scouting-report', 'analytics', 'coaches-panel']
  .map((id) => screens.find((screen) => screen.id === id));

export default function WorkPage() {
  return (
    <main id="content" tabIndex={-1} className="inner-page">
      <section className="shell section case-intro" aria-labelledby="work-title">
        <div className="case-copy" data-reveal>
          <h1 id="work-title">St. Xavier Basketball</h1>
          <p>We built a team website for players and families, plus a private workspace where coaches record games, review season stats, and prepare for opponents.</p>
          <a className="button" data-magnetic href={stxUrl}>Visit St. Xavier Basketball Stats</a>
        </div>
        <figure className="case-media" data-reveal>
          <Image
            src={'/screens/' + caseScreen.id + '.webp'}
            width={caseScreen.width}
            height={caseScreen.height}
            sizes="(max-width: 760px) 100vw, 58vw"
            alt="CoachX-branded coaching portal showing seven coaching tools"
            loading="eager"
          />
          <figcaption className="figure-caption">The coaches’ panel in CoachX branding.</figcaption>
        </figure>
      </section>
      <section className="shell section case-details" aria-labelledby="work-details-title" data-reveal>
        <h2 id="work-details-title" className="section-heading">From the Season Schedule to Game Night</h2>
        <dl className="work-details">
          {content.work.map(({ title, description }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="shell section" aria-labelledby="work-screens-title" data-reveal>
        <h2 id="work-screens-title" className="section-heading">Inside the App</h2>
        <p>St. Xavier app screens shown in CoachX branding, with player names obscured.</p>
        <div className="gallery-grid">
          {caseScreens.map((screen) => <ScreenFigure key={screen.id} screen={screen} />)}
        </div>
      </section>
      <section className="shell section package-cta" aria-labelledby="work-cta-title" data-reveal>
        <h2 id="work-cta-title" className="section-heading">Build This for Your Program</h2>
        <Link className="button" data-magnetic href="/packages#full-program">Explore the Full Program Package</Link>
        <Link className="text-link" href="/#plan">Plan Your Team Site</Link>
      </section>
    </main>
  );
}
