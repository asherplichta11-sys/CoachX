import Link from 'next/link';
import { PackageCards, ScreenGallery } from '../../components/gallery';
import content from '../../lib/content.json';
import { screens, stxUrl } from '../../lib/site';

export const metadata = {
  alternates: { canonical: '/packages' },
  title: 'Team Website and Coaching Packages',
  description: 'Compare CoachX Team Site and Coaching Suite plans for high school and AAU basketball. Choose monthly billing or a discounted four-month season pass.'
};

export default function PackagesPage() {
  return (
    <main id="content" tabIndex={-1} className="inner-page">
      <section className="shell section page-intro" aria-labelledby="package-title" data-reveal>
        <h1 id="package-title">CoachX Packages</h1>
        <p>Start with a place for your team’s schedule and roster, or give your staff the tools to track games, review the season, and prepare for opponents. Both plans are priced per team with no setup fee. A season pass covers four months, and you can renew for your next basketball season.</p>
        <a className="text-link" href="#examples">See the App Screens</a>
      </section>
      <section className="shell section" aria-label="Compare Packages" data-reveal>
        <PackageCards tiers={content.tiers} screens={screens} />
      </section>
      <section className="shell section" id="examples" aria-labelledby="example-title" data-reveal>
        <h2 id="example-title" className="section-heading">Screen Gallery</h2>
        <p>CoachX demos use blank stat fields and fictional names.</p>
        <ScreenGallery screens={screens} />
      </section>
      <section className="shell section case-details" id="full-program" aria-labelledby="program-title" data-reveal>
        <div>
          <h2 id="program-title" className="section-heading">The St. Xavier Setup</h2>
          <p>A branded team site and a private workspace for coaches.</p>
          <a className="text-link" href={stxUrl}>Visit St. Xavier Basketball Stats</a>
        </div>
        <dl className="work-details">
          {content.program.map(({ title, description }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="shell section package-cta" aria-labelledby="package-cta-title" data-reveal>
        <h2 id="package-cta-title" className="section-heading">Plan Your Team Site</h2>
        <p>Tell us what your team needs for the upcoming season.</p>
        <Link className="button" data-magnetic href="/#contact">Contact CoachX</Link>
      </section>
    </main>
  );
}
