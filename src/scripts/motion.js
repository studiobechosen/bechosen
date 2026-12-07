import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDesktop = () => window.matchMedia('(min-width: 900px)').matches;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Smooth scroll ---------- */
let lenis;
if (!reduce) {
  lenis = new Lenis({ duration: 1.5, wheelMultiplier: 0.85, touchMultiplier: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
window.__lenis = lenis;

/* anchor links */
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const el = document.querySelector(a.getAttribute('href'));
  if (!el) return;
  e.preventDefault();
  lenis ? lenis.scrollTo(el, { offset: -80 }) : el.scrollIntoView({ behavior: 'smooth' });
}));

/* ---------- Nav: hide on scroll down, show on up ---------- */
const nav = document.querySelector('.nav');
const fab = document.querySelector('.fab');
let lastY = 0;
const onScroll = () => {
  const y = window.scrollY;
  nav?.classList.toggle('is-scrolled', y > 40);
  nav?.classList.toggle('is-hidden', y > 300 && y > lastY && !document.documentElement.classList.contains('menu-open'));
  fab?.classList.toggle('is-on', y > window.innerHeight * 0.7);
  lastY = y;
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Menu ---------- */
const burger = document.querySelector('.nav__burger');
burger?.addEventListener('click', () => {
  const open = document.documentElement.classList.toggle('menu-open');
  burger.setAttribute('aria-expanded', String(open));
  open ? lenis?.stop() : lenis?.start();
  if (open) gsap.fromTo('.menu a.big', { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.7, ease: 'expo.out', delay: 0.15 });
});
$$('.menu a').forEach((a) => a.addEventListener('click', () => { document.documentElement.classList.remove('menu-open'); lenis?.start(); }));

/* ---------- Split words ---------- */
function split(el) {
  if (el.dataset.splitDone) return $$('.w > span', el);
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.textContent = part;
          w.appendChild(i); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('w') && n.tagName !== 'BR') {
        walk(n);
      }
    });
  };
  walk(el);
  el.dataset.splitDone = '1';
  return $$('.w > span', el);
}

if (!reduce) {
  /* headlines rise in */
  $$('[data-split]').forEach((el) => {
    const words = split(el);
    const hero = el.closest('[data-hero]');
    gsap.from(words, {
      yPercent: 110, rotate: 3, duration: 1.25, ease: 'expo.out', stagger: 0.06,
      delay: hero ? 0.25 : 0,
      scrollTrigger: hero ? undefined : { trigger: el, start: 'top 88%' },
    });
  });

  /* simple reveal */
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 36, opacity: 0, duration: 1.15, ease: 'power3.out',
      delay: parseFloat(el.dataset.reveal) || 0,
      scrollTrigger: el.closest('[data-hero]') ? undefined : { trigger: el, start: 'top 90%' },
    });
  });
  $$('[data-reveal-group]').forEach((g) => {
    gsap.from(g.children, {
      y: 44, opacity: 0, duration: 1.05, ease: 'power3.out', stagger: 0.1,
      scrollTrigger: { trigger: g, start: 'top 85%' },
    });
  });

  /* pop in (characters & 3D objects) */
  $$('[data-pop]').forEach((el) => {
    gsap.from(el, {
      scale: 0.6, y: 60, rotate: -6, opacity: 0, duration: 1.6, ease: 'elastic.out(1, 0.7)',
      delay: parseFloat(el.dataset.pop) || 0,
      scrollTrigger: el.closest('[data-hero]') ? undefined : { trigger: el, start: 'top 85%' },
    });
  });

  /* parallax */
  $$('[data-speed]').forEach((el) => {
    gsap.to(el, {
      yPercent: parseFloat(el.dataset.speed) * -100, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  /* pinned word-by-word light up */
  $$('[data-words]').forEach((sec) => {
    const text = sec.querySelector('[data-words-text]');
    const words = split(text);
    gsap.set(words, { opacity: 0.14 });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + (isDesktop() ? 1900 : 1400), scrub: 1.2, pin: true, anticipatePin: 1 },
    });
    tl.to(words, { opacity: 1, stagger: 0.1, ease: 'none', duration: 0.3 });
    const extra = sec.querySelectorAll('[data-words-after]');
    if (extra.length) tl.from(extra, { y: 60, opacity: 0, scale: 0.8, stagger: 0.15, duration: 0.6, ease: 'back.out(2)' }, '>-0.2');
  });

  /* "the turn": icon tiles fly into the phone, the phone turns into a website */
  $$('[data-converge]').forEach((sec) => {
    const items = [...sec.querySelectorAll('[data-converge-item]')];
    const target = sec.querySelector('[data-converge-target]');
    const empty = sec.querySelector('[data-converge-empty]');
    const site = sec.querySelectorAll('[data-converge-site] > *');
    const delta = (it) => {
      const a = it.getBoundingClientRect(), b = target.getBoundingClientRect();
      return { x: (b.left + b.width / 2) - (a.left + a.width / 2), y: (b.top + b.height / 2) - (a.top + a.height / 2) };
    };
    const tl = gsap.timeline({
      scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + (isDesktop() ? 1800 : 1500), scrub: 1.2, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
    });
    tl.from(items, { scale: 0.7, opacity: 0, rotate: (i) => [-10, 10, 8, -8][i % 4], stagger: 0.08, duration: 0.5, ease: 'back.out(2)' });
    tl.to({}, { duration: 0.25 });
    items.forEach((it, i) => {
      tl.to(it, {
        x: () => delta(it).x, y: () => delta(it).y, scale: 0.28, rotate: 0, ease: 'power2.inOut', duration: 1,
      }, 0.75 + i * 0.1);
      tl.to(it, { opacity: 0, duration: 0.2 }, 0.75 + i * 0.1 + 0.85);
    });
    tl.to(target, { scale: 1.06, duration: 0.25, ease: 'power2.out' }, '>-0.1')
      .to(target, { scale: 1, duration: 0.35, ease: 'power2.inOut' })
      .to(empty, { opacity: 0, duration: 0.35 }, '<-0.2')
      .from(site, { y: 14, opacity: 0, stagger: 0.08, duration: 0.35 }, '<')
      .from(sec.querySelectorAll('[data-converge-text]'), { y: 30, opacity: 0, stagger: 0.1, duration: 0.4 }, '<0.1')
      .to({}, { duration: 0.4 });
  });

  /* horizontal scroll (desktop pinned, mobile swipe) */
  ScrollTrigger.matchMedia({
    '(min-width: 900px)': () => {
      $$('[data-hscroll]').forEach((sec) => {
        const track = sec.querySelector('[data-hscroll-track]');
        const dist = () => track.scrollWidth - track.clientWidth;
        gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), scrub: 1.2, pin: true, invalidateOnRefresh: true, anticipatePin: 1 },
        });
      });
    },
  });

  /* card stack */
  $$('[data-stack-card]').forEach((card, i, all) => {
    if (i === all.length - 1) return;
    gsap.to(card, {
      scale: 0.94, ease: 'none',
      scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top 20%', scrub: true },
    });
  });

  /* timeline: pinned; line fills, Spark walks, steps light up */
  $$('[data-tlsec]').forEach((sec) => {
    const tlEl = sec.querySelector('[data-tl]');
    const fill = tlEl.querySelector('.tl__fill');
    const walker = tlEl.querySelector('.tl__walker');
    const rail = tlEl.querySelector('.tl__rail');
    const steps = [...tlEl.querySelectorAll('.tl__step')];
    steps.forEach((s) => s.classList.add('is-dim'));
    const horiz = () => isDesktop();
    const dist = () => (horiz() ? rail.offsetWidth : rail.offsetHeight) - 10;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec, start: 'top top', end: () => '+=' + (isDesktop() ? 1700 : 1500), scrub: 1.5, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (self) => steps.forEach((s, i) => s.classList.toggle('is-dim', self.progress < (i + 0.15) / steps.length)),
      },
    });
    tl.fromTo(fill, { scaleX: () => (horiz() ? 0 : 1), scaleY: () => (horiz() ? 1 : 0) }, { scaleX: 1, scaleY: 1, ease: 'none', duration: 1 }, 0);
    if (walker) tl.fromTo(walker, { x: 0, y: 0 }, { x: () => (horiz() ? dist() : 0), y: () => (horiz() ? 0 : dist()), ease: 'none', duration: 1 }, 0);
  });

  /* stats rise softly with the scroll */
  $$('[data-rise]').forEach((g) => {
    gsap.from(g.children, {
      y: 70, opacity: 0, stagger: 0.12, ease: 'power2.out',
      scrollTrigger: { trigger: g, start: 'top 92%', end: 'top 45%', scrub: 1.4 },
    });
  });

  /* ticks cascade */
  $$('[data-ticks]').forEach((list) => {
    const items = list.querySelectorAll('li');
    gsap.timeline({ scrollTrigger: { trigger: list, start: 'top 78%', end: 'bottom 55%', scrub: 1 } })
      .from(items, { opacity: 0.25, x: -20, stagger: 0.3 })
      .from(list.querySelectorAll('.tick'), { scale: 0, rotate: -40, stagger: 0.3, ease: 'back.out(3)' }, 0.1);
  });

  /* calendar fill */
  $$('[data-calendar]').forEach((cal) => {
    gsap.from(cal.querySelectorAll('.day.is-post'), {
      scale: 0, opacity: 0, stagger: { each: 0.05, from: 'start' }, ease: 'back.out(2)',
      scrollTrigger: { trigger: cal, start: 'top 80%', end: 'bottom 50%', scrub: 1 },
    });
  });

  /* gauge sweep */
  $$('[data-gauge]').forEach((g) => {
    const needle = g.querySelector('.needle');
    const num = g.querySelector('[data-count]');
    gsap.fromTo(needle, { rotate: -90 }, { rotate: 68, ease: 'power2.out', duration: 1.6, scrollTrigger: { trigger: g, start: 'top 75%' } });
  });
}

/* count up (runs even with reduced motion, instantly) */
$$('[data-count]').forEach((el) => {
  const end = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  if (reduce) { el.textContent = prefix + end + suffix; return; }
  const o = { v: 0 };
  el.textContent = prefix + '0' + suffix;
  gsap.to(o, {
    v: end, duration: 1.8, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 88%' },
    onUpdate: () => { el.textContent = prefix + Math.round(o.v) + suffix; },
  });
});

/* ---------- Spark watches the pointer (hero) ---------- */
$$('[data-watch]').forEach((el) => {
  if (reduce) return;
  const qx = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3' });
  const qy = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3' });
  const qr = gsap.quickTo(el, 'rotate', { duration: 0.8, ease: 'power3' });
  gsap.set(el, { transformPerspective: 800 });
  window.addEventListener('pointermove', (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    qx(x * 22); qy(-y * 16); qr(x * 6);
  });
  el.addEventListener('click', () => gsap.fromTo(el, { scale: 0.92 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1.2, 0.4)' }));
});

/* ---------- Magnetic buttons ---------- */
if (!reduce && window.matchMedia('(hover: hover)').matches) {
  $$('.btn, [data-magnet]').forEach((b) => {
    const qx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
    const qy = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      qx((e.clientX - r.left - r.width / 2) * 0.25);
      qy((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener('pointerleave', () => { qx(0); qy(0); });
  });
  /* tilt cards */
  $$('[data-tilt]').forEach((c) => {
    gsap.set(c, { transformPerspective: 900 });
    const rx = gsap.quickTo(c, 'rotationX', { duration: 0.6 });
    const ry = gsap.quickTo(c, 'rotationY', { duration: 0.6 });
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
    });
    c.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}

window.addEventListener('load', () => ScrollTrigger.refresh());
