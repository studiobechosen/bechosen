import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDesktop = () => window.matchMedia('(min-width: 900px)').matches;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Smooth scroll ---------- */
let lenis;
if (!reduce) {
  lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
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
      yPercent: 110, rotate: 4, duration: 1, ease: 'expo.out', stagger: 0.045,
      delay: hero ? 0.25 : 0,
      scrollTrigger: hero ? undefined : { trigger: el, start: 'top 88%' },
    });
  });

  /* simple reveal */
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 40, opacity: 0, duration: 0.9, ease: 'power3.out',
      delay: parseFloat(el.dataset.reveal) || 0,
      scrollTrigger: el.closest('[data-hero]') ? undefined : { trigger: el, start: 'top 90%' },
    });
  });
  $$('[data-reveal-group]').forEach((g) => {
    gsap.from(g.children, {
      y: 50, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08,
      scrollTrigger: { trigger: g, start: 'top 85%' },
    });
  });

  /* pop in (characters & 3D objects) */
  $$('[data-pop]').forEach((el) => {
    gsap.from(el, {
      scale: 0.4, y: 80, rotate: -8, opacity: 0, duration: 1.3, ease: 'elastic.out(1, 0.6)',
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
      scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + (isDesktop() ? 1600 : 1100), scrub: 0.6, pin: true, anticipatePin: 1 },
    });
    tl.to(words, { opacity: 1, stagger: 0.1, ease: 'none', duration: 0.3 });
    const extra = sec.querySelectorAll('[data-words-after]');
    if (extra.length) tl.from(extra, { y: 60, opacity: 0, scale: 0.8, stagger: 0.15, duration: 0.6, ease: 'back.out(2)' }, '>-0.2');
  });

  /* "the turn": icons fly into phone */
  $$('[data-converge]').forEach((sec) => {
    const items = sec.querySelectorAll('[data-converge-item]');
    const target = sec.querySelector('[data-converge-target]');
    const tl = gsap.timeline({
      scrollTrigger: { trigger: sec, start: 'top top', end: '+=1200', scrub: 0.8, pin: true, anticipatePin: 1 },
    });
    items.forEach((it, i) => {
      const dx = [-1, 1, -1, 1][i % 4] * (isDesktop() ? 380 : 140);
      const dy = [-1, -1, 1, 1][i % 4] * (isDesktop() ? 220 : 240);
      tl.fromTo(it, { x: dx, y: dy, scale: 1, rotate: [-14, 12, 10, -12][i % 4] }, { x: 0, y: 0, scale: 0.15, rotate: 0, opacity: 0, ease: 'power2.in', duration: 1 }, i * 0.12);
    });
    if (target) tl.fromTo(target, { scale: 0.85 }, { scale: 1.08, duration: 0.4, ease: 'back.out(3)' }, '>-0.1')
      .to(sec.querySelector('[data-converge-glow]'), { opacity: 1, scale: 1.4, duration: 0.4 }, '<')
      .from(sec.querySelectorAll('[data-converge-text]'), { y: 40, opacity: 0, duration: 0.4 }, '<');
  });

  /* horizontal scroll (desktop pinned, mobile swipe) */
  ScrollTrigger.matchMedia({
    '(min-width: 900px)': () => {
      $$('[data-hscroll]').forEach((sec) => {
        const track = sec.querySelector('[data-hscroll-track]');
        const dist = () => track.scrollWidth - track.clientWidth;
        gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), scrub: 0.6, pin: true, invalidateOnRefresh: true, anticipatePin: 1 },
        });
      });
    },
  });

  /* card stack */
  $$('[data-stack-card]').forEach((card, i, all) => {
    if (i === all.length - 1) return;
    gsap.to(card, {
      scale: 0.92, filter: 'brightness(0.9)', ease: 'none',
      scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top 20%', scrub: true },
    });
  });

  /* path draw with walker */
  $$('[data-path]').forEach((sec) => {
    const path = sec.querySelector('[data-path-line]');
    const walker = sec.querySelector('[data-path-walker]');
    const stops = sec.querySelectorAll('[data-path-stop]');
    if (!path) return;
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 70%', end: 'bottom 60%', scrub: 0.8 } });
    tl.to(path, { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0);
    if (walker) tl.to(walker, { motionPath: { path, align: path, alignOrigin: [0.5, 0.9] }, ease: 'none', duration: 1 }, 0);
    stops.forEach((s, i) => tl.from(s, { scale: 0.6, opacity: 0, duration: 0.15, ease: 'back.out(3)' }, (i + 0.4) / stops.length * 0.95));
  });

  /* ticks cascade */
  $$('[data-ticks]').forEach((list) => {
    const items = list.querySelectorAll('li');
    gsap.timeline({ scrollTrigger: { trigger: list, start: 'top 75%', end: 'bottom 55%', scrub: 0.5 } })
      .from(items, { opacity: 0.25, x: -20, stagger: 0.3 })
      .from(list.querySelectorAll('.tick'), { scale: 0, rotate: -40, stagger: 0.3, ease: 'back.out(3)' }, 0.1);
  });

  /* calendar fill */
  $$('[data-calendar]').forEach((cal) => {
    gsap.from(cal.querySelectorAll('.day.is-post'), {
      scale: 0, opacity: 0, stagger: { each: 0.05, from: 'start' }, ease: 'back.out(2)',
      scrollTrigger: { trigger: cal, start: 'top 80%', end: 'bottom 50%', scrub: 0.6 },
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
