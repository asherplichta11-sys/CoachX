'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const motionAllowed = '(prefers-reduced-motion: no-preference)';
const finePointer = '(hover: hover) and (pointer: fine)';

const easeOut = [0.22, 1, 0.36, 1];

function animateEntrance({ animate, inView, stagger }) {
  const animations = [];
  const run = (elements, frames, options) => {
    if (elements.length) animations.push(animate(elements, frames, options));
  };
  const collect = (selector) => Array.from(document.querySelectorAll(selector));

  run(collect('.hero-word'), {
    opacity: [0.28, 1], transform: ['translateY(0.45em)', 'translateY(0)']
  }, { duration: 0.7, delay: stagger(0.065), ease: easeOut });
  run(collect('.hero-copy p, .hero-actions'), {
    opacity: [0.35, 1], transform: ['translateY(12px)', 'translateY(0)']
  }, { duration: 0.48, delay: stagger(0.065, { startDelay: 0.22 }), ease: easeOut });
  run(collect('.hero-device .device-screen'), {
    opacity: [0.7, 1], transform: ['translateY(14px) scale(0.98)', 'translateY(0) scale(1)']
  }, { duration: 0.65, delay: 0.14, ease: easeOut });

  const stopObserving = inView('[data-reveal]', (section) => {
    const children = Array.from(section.querySelectorAll('[data-reveal-item]'));
    run(children.length ? children : [section], {
      opacity: [0.42, 1], transform: ['translateY(16px)', 'translateY(0)']
    }, { duration: 0.58, delay: stagger(0.08), ease: easeOut });
  }, { margin: '0px 0px -8% 0px' });

  return () => {
    stopObserving();
    animations.forEach((animation) => animation.cancel());
  };
}

function animateDetails(gsap) {
  gsap.utils.toArray('[data-counter]').forEach((counter) => {
    const target = Number(counter.dataset.counter);
    if (!Number.isFinite(target) || target < 0) return;
    const original = counter.textContent;
    const value = { number: 0 };
    gsap.to(value, {
      number: target,
      duration: 1.15,
      ease: 'power2.out',
      scrollTrigger: { trigger: counter, start: 'top 91%', once: true },
      onUpdate: () => { counter.textContent = Math.round(value.number).toLocaleString('en-US'); },
      onComplete: () => { counter.textContent = original; }
    });
  });

  gsap.utils.toArray('[data-court-line]').forEach((line) => {
    if (typeof line.getTotalLength !== 'function') return;
    const length = line.getTotalLength();
    gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
    gsap.to(line, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: { trigger: line.ownerSVGElement, start: 'top 92%', end: 'bottom 58%', scrub: 0.45 }
    });
  });
}

function pinTour(ScrollTrigger, lenis, animate) {
  const tour = document.querySelector('[data-tour]');
  const pin = tour?.querySelector('[data-tour-pin]');
  const slides = Array.from(tour?.querySelectorAll('[data-tour-slide]') ?? []);
  const labels = Array.from(tour?.querySelectorAll('[data-tour-label]') ?? []);
  if (!pin || slides.length < 2) return;

  let selected = -1;
  let transition;
  const activate = (index) => {
    if (selected === index) return;
    const previous = selected;
    selected = index;
    transition?.cancel();
    slides.forEach((slide, position) => {
      const active = position === index;
      slide.dataset.active = String(active);
      slide.inert = !active;
    });
    labels.forEach((label, position) => {
      label.dataset.active = String(position === index);
      if (label.matches('button')) label.setAttribute('aria-pressed', String(position === index));
    });
    if (previous !== -1) {
      const from = index > previous ? 16 : -16;
      transition = animate(slides[index], {
        opacity: [0.6, 1], transform: ['translateX(' + from + 'px) scale(0.99)', 'translateX(0) scale(1)']
      }, { duration: 0.38, ease: easeOut });
    }
  };
  activate(0);
  tour.classList.add('is-pinned');

  const trigger = ScrollTrigger.create({
    trigger: tour,
    pin,
    start: 'top top',
    end: () => '+=' + Math.round(window.innerHeight * 0.68 * slides.length),
    invalidateOnRefresh: true,
    onUpdate: ({ progress }) => activate(Math.min(slides.length - 1, Math.floor(progress * slides.length)))
  });
  const controllers = new AbortController();
  labels.forEach((label, index) => {
    if (!label.matches('button')) return;
    label.addEventListener('click', () => {
      const position = trigger.start + (trigger.end - trigger.start) * ((index + 0.35) / slides.length);
      if (lenis) lenis.scrollTo(position);
      else window.scrollTo({ top: position, behavior: 'smooth' });
    }, { signal: controllers.signal });
  });

  return () => {
    controllers.abort();
    transition?.cancel();
    trigger.kill();
    tour.classList.remove('is-pinned');
    slides.forEach((slide) => {
      delete slide.dataset.active;
      slide.inert = false;
    });
    labels.forEach((label) => {
      delete label.dataset.active;
      label.removeAttribute('aria-pressed');
    });
  };
}

function initializePointer(gsap) {
  const controls = new AbortController();
  const listen = (target, event, handler) =>
    target.addEventListener(event, handler, { passive: true, signal: controls.signal });
  const device = document.querySelector('.hero-device');
  if (device) {
    gsap.set(device, { transformPerspective: 1100 });
    const horizontal = gsap.quickTo(device, 'rotationY', { duration: 0.45, ease: 'power3.out' });
    const vertical = gsap.quickTo(device, 'rotationX', { duration: 0.45, ease: 'power3.out' });
    listen(device, 'pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const bounds = device.getBoundingClientRect();
      horizontal(((event.clientX - bounds.left) / bounds.width - 0.5) * 10);
      vertical(((event.clientY - bounds.top) / bounds.height - 0.5) * -8);
    });
    listen(device, 'pointerleave', () => { horizontal(0); vertical(0); });
  }

  gsap.utils.toArray('[data-magnetic]').forEach((button) => {
    const x = gsap.quickTo(button, 'x', { duration: 0.38, ease: 'power3.out' });
    const y = gsap.quickTo(button, 'y', { duration: 0.38, ease: 'power3.out' });
    listen(button, 'pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const bounds = button.getBoundingClientRect();
      x((event.clientX - bounds.left - bounds.width / 2) * 0.14);
      y((event.clientY - bounds.top - bounds.height / 2) * 0.22);
    });
    listen(button, 'pointerleave', () => { x(0); y(0); });
  });

  return () => controls.abort();
}

export default function MotionController() {
  const pathname = usePathname();

  useEffect(() => {
    let disposed = false;
    let queries;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis'), import('motion')])
      .then(([{ gsap }, { ScrollTrigger }, { default: Lenis }, motion]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        queries = gsap.matchMedia();
        let lenis;
        queries.add(motionAllowed, () => {
          lenis = new Lenis({ autoRaf: false, anchors: true, smoothWheel: true });
          lenis.on('scroll', ScrollTrigger.update);
          const tick = (seconds) => lenis.raf(seconds * 1000);
          gsap.ticker.add(tick);
          const stopEntrance = animateEntrance(motion);
          animateDetails(gsap);
          const counters = gsap.utils.toArray('[data-counter]').map((counter) => [counter, counter.textContent]);
          return () => {
            stopEntrance();
            gsap.ticker.remove(tick);
            lenis.destroy();
            lenis = undefined;
            counters.forEach(([counter, value]) => { counter.textContent = value; });
          };
        });
        queries.add(motionAllowed + ' and (min-width: 921px) and (min-height: 740px)', () => pinTour(ScrollTrigger, lenis, motion.animate));
        queries.add(motionAllowed + ' and ' + finePointer, () => initializePointer(gsap));
      })
      .catch(() => { queries?.revert(); });
    return () => {
      disposed = true;
      queries?.revert();
    };
  }, [pathname]);

  return null;
}
