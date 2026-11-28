'use client';

import { createElement, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const motionAllowed = '(prefers-reduced-motion: no-preference)';
const finePointer = '(hover: hover) and (pointer: fine)';

function revealSections(gsap) {
  gsap.utils.toArray('[data-reveal]').forEach((section) => {
    const children = section.querySelectorAll('[data-reveal-item]');
    gsap.from(children.length ? [...children] : section, {
      opacity: 0,
      y: 20,
      duration: 0.6,
      stagger: 0.085,
      ease: 'power2.out',
      scrollTrigger: { trigger: section, start: 'top 88%', once: true }
    });
  });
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

function pinTour(gsap, ScrollTrigger, lenis) {
  const tour = document.querySelector('[data-tour]');
  const pin = tour?.querySelector('[data-tour-pin]');
  const slides = Array.from(tour?.querySelectorAll('[data-tour-slide]') ?? []);
  const labels = Array.from(tour?.querySelectorAll('[data-tour-label]') ?? []);
  if (!pin || slides.length < 2) return;

  let selected = -1;
  const activate = (index) => {
    if (selected === index) return;
    selected = index;
    slides.forEach((slide, position) => {
      const active = position === index;
      slide.dataset.active = String(active);
      slide.inert = !active;
    });
    labels.forEach((label, position) => {
      label.dataset.active = String(position === index);
      if (label.matches('button')) label.setAttribute('aria-pressed', String(position === index));
    });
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

function initializePointer(gsap, cursor) {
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

  if (cursor) {
    const x = gsap.quickTo(cursor, 'x', { duration: 0.21, ease: 'power3.out' });
    const y = gsap.quickTo(cursor, 'y', { duration: 0.21, ease: 'power3.out' });
    const scale = gsap.quickTo(cursor, 'scale', { duration: 0.23, ease: 'power3.out' });
    gsap.set(cursor, { xPercent: -50, yPercent: -50 });
    let visible = false;
    listen(document, 'pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      if (!visible) {
        gsap.set(cursor, { x: event.clientX, y: event.clientY, opacity: 1 });
        visible = true;
      }
      x(event.clientX);
      y(event.clientY);
      scale(event.target instanceof Element && event.target.closest('a, button, summary') ? 2.05 : 1);
    });
    const hide = () => {
      gsap.set(cursor, { opacity: 0 });
      visible = false;
    };
    listen(document.documentElement, 'pointerleave', hide);
    listen(window, 'blur', hide);
  }

  return () => controls.abort();
}

export default function MotionController() {
  const cursor = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    let disposed = false;
    let queries;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')])
      .then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        queries = gsap.matchMedia();
        let lenis;
        queries.add(motionAllowed, () => {
          lenis = new Lenis({ autoRaf: false, anchors: true, smoothWheel: true });
          lenis.on('scroll', ScrollTrigger.update);
          const tick = (seconds) => lenis.raf(seconds * 1000);
          gsap.ticker.add(tick);
          gsap.from('.hero-word', { opacity: 0, y: 16, stagger: 0.06, duration: 0.54, ease: 'power2.out' });
          gsap.from('.hero-device', { y: 24, duration: 0.75, delay: 0.1, ease: 'power3.out' });
          revealSections(gsap);
          animateDetails(gsap);
          const counters = gsap.utils.toArray('[data-counter]').map((counter) => [counter, counter.textContent]);
          return () => {
            gsap.ticker.remove(tick);
            lenis.destroy();
            lenis = undefined;
            counters.forEach(([counter, value]) => { counter.textContent = value; });
          };
        });
        queries.add(motionAllowed + ' and (min-width: 921px) and (min-height: 740px)', () => pinTour(gsap, ScrollTrigger, lenis));
        queries.add(motionAllowed + ' and ' + finePointer, () => initializePointer(gsap, cursor.current));
      })
      .catch(() => { queries?.revert(); });
    return () => {
      disposed = true;
      queries?.revert();
    };
  }, [pathname]);

  return createElement('span', {
    ref: cursor,
    'aria-hidden': 'true',
    style: {
      position: 'fixed', left: 0, top: 0, width: 10, height: 10, border: '1px solid #C4471B',
      borderRadius: '50%', pointerEvents: 'none', zIndex: 50, opacity: 0
    }
  });
}
