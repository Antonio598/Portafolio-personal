import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createSun, type Sun, type SunState } from './sun';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = <T extends HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll<T>(s)];

/* ---------- Sol y paso del día ---------- */

const KEYS = ['x', 'y', 'r', 'h', 'multi'] as const;
const parse = (s: string): SunState => {
  const [x, y, r, h, multi = 0] = s.split(' ').map(Number);
  return { x, y, r, h, multi };
};

function startSky() {
  const canvas = document.querySelector<HTMLCanvasElement>('#sky')!;
  let sun: Sun | null = null;

  const scenes = $$('[data-sun]');
  const covers = document.querySelector<HTMLElement>('[data-cover]');
  let stops: { at: number; s: SunState }[] = [];
  let cover = { top: Infinity, bottom: Infinity };
  let vh = innerHeight;
  let y = scrollY;
  let themes: { top: number; theme: string }[] = [];

  const measure = () => {
    const narrow = innerWidth < 800;
    stops = scenes.map((el) => {
      const b = el.getBoundingClientRect();
      const at = el.dataset.sunAt === 'top' ? 0 : b.top + scrollY + b.height / 2 - innerHeight / 2;
      return { at: Math.max(0, at), s: parse((narrow && el.dataset.sunNarrow) || el.dataset.sun!) };
    });
    themes = $$('[data-theme]').map((el) => ({
      top: el.getBoundingClientRect().top + scrollY + Number(el.dataset.themeShift || 0) * innerHeight,
      theme: el.dataset.theme!,
    }));
    vh = innerHeight;
    if (covers) {
      const b = covers.getBoundingClientRect();
      cover = { top: b.top + scrollY, bottom: b.bottom + scrollY };
    }
    sun?.resize();
  };

  const target = (y: number): SunState => {
    let i = stops.findIndex((p) => p.at > y);
    if (i === -1) return stops[stops.length - 1].s;
    if (i === 0) return stops[0].s;
    const a = stops[i - 1];
    const b = stops[i];
    const k = gsap.utils.clamp(0, 1, (y - a.at) / (b.at - a.at || 1));
    const out = { ...a.s };
    for (const key of KEYS) out[key] = a.s[key] + (b.s[key] - a.s[key]) * k;
    return out;
  };

  measure();
  const now = target(scrollY);
  if (!calm && scrollY < 50) now.y -= 0.55;
  let night = 0;
  let theme = '';
  const mouse = { x: 0.5, y: 0.5, stir: 0 };
  let stir = 0;
  let dirty = true;

  addEventListener('pointermove', (e) => {
    mouse.x = e.clientX / innerWidth;
    mouse.y = 1 - e.clientY / innerHeight;
    stir = 1;
  }, { passive: true });
  ScrollTrigger.addEventListener('refresh', () => { measure(); dirty = true; });
  // La posición se guarda aquí: leer el DOM en cada cuadro obliga a recalcular la página.
  addEventListener('scroll', () => { y = scrollY; dirty = true; }, { passive: true });
  const boot = () => createSun(canvas).then((s) => {
    if (!s) return;
    sun = s;
    root.classList.add('gl');
    sun.resize();
    dirty = true;
  });
  if (document.readyState === 'complete') boot();
  else addEventListener('load', boot);

  let since = 0;
  gsap.ticker.add((time, delta) => {
    if (document.hidden) return;
    const mid = y + vh * 0.5;
    let next = themes[0].theme;
    for (const t of themes) if (t.top <= mid) next = t.theme;
    if (next !== theme) {
      theme = next;
      root.dataset.sky = theme;
      dirty = true;
    }
    if (!sun) return;
    if (y >= cover.top && y + vh <= cover.bottom) return;
    if (calm && !dirty) return;
    // En pantallas de 120 o 144 Hz basta con dibujar el sol un cuadro sí y otro no.
    since += delta;
    if (since < 12) return;
    const dt = Math.min(since, 100);
    since = 0;
    const to = target(y);
    const k = calm ? 1 : 1 - Math.exp(-dt / 170);
    for (const key of KEYS) now[key] += (to[key] - now[key]) * k;
    night = calm ? +(theme === 'night') : gsap.utils.clamp(0, 1, night + ((theme === 'night' ? 1 : -1) * dt) / 260);
    mouse.stir += (stir - mouse.stir) * 0.06;
    stir *= 0.985;
    sun.draw(now, night, calm ? 2 : time, calm ? { x: 0, y: 0, stir: 0 } : mouse);
    dirty = false;
  });
}

/* ---------- Navegación ---------- */

function startNav() {
  const nav = document.querySelector<HTMLElement>('.nav')!;
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - last) < 6) return;
    nav.classList.toggle('nav--away', y > last && y > 200 && !nav.contains(document.activeElement));
    nav.classList.toggle('nav--solid', y > 200);
    last = y;
  }, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('nav--away'));
}

/* ---------- Movimiento ligado al scroll ---------- */

function startMotion() {
  const lenis = new Lenis({ lerp: 0.11, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // El nombre se estira como una sombra al caer el sol.
  gsap.from('.hero__name .line', { '--w': 50, duration: 1.7, ease: 'expo.out', stagger: 0.12 });
  gsap.from('.hero__body > *', { autoAlpha: 0, duration: 0.8, delay: 0.7, stagger: 0.12 });
  gsap.to('.hero__name', {
    yPercent: -18,
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  for (const h of $$('[data-stretch]')) {
    gsap.fromTo($$('.line', h), { '--w': 50 }, {
      '--w': 125,
      snap: { '--w': 1 },
      ease: 'power1.out',
      stagger: 0.15,
      scrollTrigger: { trigger: h, start: 'top 95%', end: 'top 35%', scrub: 0.6 },
    });
  }

  // Resultados
  const money = document.querySelector<HTMLElement>('[data-count]');
  if (money) {
    const end = Number(money.dataset.count);
    const o = { v: 0 };
    gsap.to(o, {
      v: end,
      ease: 'none',
      onUpdate: () => { money.textContent = Math.round(o.v / 100) * 100 === end ? end.toLocaleString('en-US') : (Math.round(o.v / 100) * 100).toLocaleString('en-US'); },
      scrollTrigger: { trigger: money, start: 'top 90%', end: 'top 45%', scrub: 0.5 },
    });
  }
  const crowd = $$('.crowd svg');
  if (crowd.length) {
    gsap.timeline({ scrollTrigger: { trigger: '.crowd', start: 'top 72%', end: 'top 25%', scrub: 0.5 } })
      .to(crowd.slice(1).reverse(), { yPercent: 40, opacity: 0.12, stagger: 0.12, duration: 0.4 })
      .to('.people__to', { '--w': 125, duration: 0.6 }, '<0.5');
  }
  for (const el of $$('[data-units]')) {
    gsap.fromTo(el, { '--p': 0 }, {
      '--p': 1,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 88%', end: 'top 35%', scrub: 0.4 },
    });
  }

  // Cada caso cubre al anterior
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (min-height: 680px)', () => {
    const cases = $$('.case');
    cases.slice(0, -1).forEach((c, i) => {
      gsap.to(c.querySelector('.case__in'), {
        scale: 0.9,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: { trigger: cases[i + 1], start: 'top bottom', end: 'top top', scrub: true },
      });
    });
  });

  // Filas de trabajo: el nombre se ensancha al pasar por el centro
  for (const n of $$('.row__name')) {
    gsap.fromTo(n, { '--w': 60 }, {
      '--w': 110,
      snap: { '--w': 2 },
      ease: 'none',
      scrollTrigger: { trigger: n, start: 'top 100%', end: 'top 60%', scrub: 0.4 },
    });
  }

  // Sobre mí: el texto se enciende palabra por palabra
  const words = $$('.about__text .word');
  if (words.length) {
    gsap.fromTo(words, { opacity: 0.22 }, {
      opacity: 1,
      stagger: 0.05,
      ease: 'none',
      scrollTrigger: { trigger: '.about__text', start: 'top 80%', end: 'bottom 55%', scrub: 0.4 },
    });
  }
}

startNav();
startSky();
if (!calm) document.fonts.ready.then(startMotion);
document.fonts.ready.then(() => ScrollTrigger.refresh());
new ResizeObserver(() => ScrollTrigger.refresh()).observe(document.querySelector('main')!);
