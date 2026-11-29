'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

function playGalleryEntrance(element, distance) {
  let cancelled = false;
  let animation;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stop = () => {
    cancelled = true;
    animation?.cancel();
  };

  if (element && !preference.matches) {
    import('motion').then(({ animate }) => {
      if (cancelled || !element.isConnected || preference.matches) return;
      animation = animate(element, {
        opacity: [0.55, 1],
        transform: ['translateY(' + distance + 'px)', 'translateY(0)']
      }, { duration: 0.33, ease: [0.22, 1, 0.36, 1] });
    }).catch(() => {});
    preference.addEventListener('change', stop, { once: true });
  }

  return () => {
    preference.removeEventListener('change', stop);
    stop();
  };
}

const groups = ['Log In', 'Analytics', 'Player Stats', 'Team Stats', 'Stats Program', 'Scouting Report'];
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export function ScreenFigure({ screen, priority = false }) {
  const src = '/screens/' + screen.id + '.webp';

  return (
    <figure className="gallery-figure">
      <a href={src} className="gallery-image-link" aria-label={'Open full-size screenshot of ' + screen.title}>
        <Image
          src={src}
          width={screen.width}
          height={screen.height}
          sizes="(max-width: 760px) 100vw, 50vw"
          alt={screen.title + ' in the CoachX-branded app preview'}
          loading={priority ? 'eager' : 'lazy'}
        />
      </a>
      <figcaption className="gallery-caption">
        <h3>{screen.title}</h3>
        <p>{screen.description}</p>
      </figcaption>
    </figure>
  );
}

export function ScreenGallery({ screens }) {
  const id = useId();
  const tabRefs = useRef([]);
  const activePanel = useRef(null);
  const [active, setActive] = useState(0);
  const available = groups.filter((group) => screens.some((screen) => screen.group === group));

  useEffect(() => playGalleryEntrance(activePanel.current, 9), [active]);

  function handleTabKey(event, index) {
    const last = available.length - 1;
    const next = {
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowRight: index === last ? 0 : index + 1,
      Home: 0,
      End: last
    }[event.key];

    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="screen-gallery">
      <div className="gallery-tabs" role="tablist" aria-label="CoachX App Screens">
        {available.map((group, index) => (
          <button
            key={group}
            type="button"
            role="tab"
            id={id + '-tab-' + index}
            aria-controls={id + '-panel-' + index}
            aria-selected={active === index}
            tabIndex={active === index ? 0 : -1}
            ref={(node) => { tabRefs.current[index] = node; }}
            onClick={() => setActive(index)}
            onKeyDown={(event) => handleTabKey(event, index)}
          >
            {group}
          </button>
        ))}
      </div>
      {available.map((group, index) => (
        <div
          key={group}
          role="tabpanel"
          id={id + '-panel-' + index}
          aria-labelledby={id + '-tab-' + index}
          hidden={active !== index}
          ref={active === index ? activePanel : undefined}
          tabIndex={0}
        >
          {active === index && (
            <>
              {group === 'Stats Program' && (
                <a className="text-link gallery-demo-link" href="/demo.html">Try the Stats Program Demo</a>
              )}
              {group === 'Scouting Report' && (
                <a className="text-link gallery-demo-link" href="/scouting-demo.html">Try the Scouting Report Demo</a>
              )}
              <div className="gallery-grid">
                {screens.filter((screen) => screen.group === group).map((screen) => (
                  <ScreenFigure key={screen.id} screen={screen} />
                ))}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export function PackageCards({ tiers, screens }) {
  const dialogRef = useRef(null);
  const openerRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) return playGalleryEntrance(dialogRef.current, 12);
  }, [open, selected]);
  const selectedTier = tiers[selected];
  const previewScreens = screens.filter((screen) =>
    selectedTier && (selectedTier.id === 'coaching-suite' || screen.packages.includes(selectedTier.id))
  );

  function openExamples(event, index) {
    const dialog = dialogRef.current;
    if (
      typeof dialog?.showModal !== 'function' || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey
    ) return;
    event.preventDefault();
    openerRef.current = event.currentTarget;
    flushSync(() => setSelected(index));
    dialog.showModal();
    setOpen(true);
  }

  return (
    <>
      <div className="tier-grid">
        {tiers.map((tier, index) => {
          const seasonSavings = tier.monthly * 4 - tier.season;
          return (
            <article className="tier-card" key={tier.name}>
              <h2>{tier.name}</h2>
              <div className="tier-billing">
                <p className="tier-price"><strong>{dollars.format(tier.monthly)}</strong> / month</p>
                <p className="tier-price"><strong>{dollars.format(tier.season)}</strong> / season</p>
                <p className="tier-savings">Four months. Save {dollars.format(seasonSavings)} compared with monthly billing.</p>
              </div>
              <ul className="tier-features">
                {tier.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
              {tier.id === 'coaching-suite' && <a className="text-link tier-detail-link" href="#full-program">See the full feature list</a>}
              <a
                className="tier-example"
                href="#examples"
                aria-haspopup="dialog"
                aria-label={'View ' + tier.name + ' examples'}
                onClick={(event) => openExamples(event, index)}
              >
                View Examples
              </a>
            </article>
          );
        })}
      </div>
      <dialog
        className="example-modal"
        data-lenis-prevent=""
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => {
          setOpen(false);
          openerRef.current?.focus();
        }}
      >
        <div className="modal-head">
          <h2 id={titleId}>{selected === null ? 'Package Examples' : tiers[selected].name + ' Examples'}</h2>
          <form method="dialog">
            <button className="modal-close" type="submit">Close</button>
          </form>
        </div>
        <div className="gallery-grid modal-screen-grid">
          {previewScreens.map((screen) => <ScreenFigure key={screen.id} screen={screen} />)}
        </div>
      </dialog>
    </>
  );
}
