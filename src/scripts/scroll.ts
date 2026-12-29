import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createSun, type Sun } from './sun';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = <T extends HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll<T>(s)];

/* ---------- Sol y paso del día ---------- */

/**
 * Un solo lienzo que se muda a la escena visible. Al vivir dentro de ella se desplaza
 * junto con el texto, y el sol ocupa el espacio que la sección le reservó (.slot).
 */
function startSky() {
  const canvas = document.createElement('canvas');
  canvas.id = 'sky';
  canvas.setAttribute('aria-hidden', 'true');
  let sun: Sun | null = null;
  let vh = innerHeight;
  let y = scrollY;
  let themes: { top: number; theme: string }[] = [];
  let scenes: ReturnType<typeof read>[] = [];
  let live: (typeof scenes)[number] | undefined;

  const read = (slot: HTMLElement) => {
    const host = slot.closest<HTMLElement>('.sky-host')!;
    const track = (slot.closest<HTMLElement>('[data-track]') ?? host).getBoundingClientRect();
    const a = host.getBoundingClientRect();
    const b = slot.getBoundingClientRect();
    const row = 'row' in slot.dataset;
    return {
      host, row, mode: slot.dataset.skySlot,
      from: Number(slot.dataset.from), to: Number(slot.dataset.to),
      top: track.top + scrollY, height: track.height,
      // En fila caben cuatro soles; solo, el sol y su reflejo llenan el espacio.
      x: b.left - a.left + (row ? b.width * 0.87 : b.width / 2),
      h: a.bottom - b.top - b.height * 0.5,
      r: row ? Math.min(b.width * 0.112, b.height * 0.4) : Math.min(b.width * 0.46, b.height * 0.4),
    };
  };
  const measure = () => {
    vh = innerHeight;
    scenes = $$('[data-sky-slot]').map(read);
    live = live && scenes.find((s) => s.host === live!.host);
    themes = $$('[data-theme]').map((el) => ({
      top: el.getBoundingClientRect().top + scrollY + Number(el.dataset.themeShift || 0) * innerHeight,
      theme: el.dataset.theme!,
    }));
    sun?.resize();
  };

  const { clamp } = gsap.utils;
  const target = (s: (typeof scenes)[number]) => {
    const p = clamp(0, 1, s.mode === 'leave' ? (y - s.top) / s.height : s.mode === 'stick' ? (y - s.top) / (s.height - vh) : (y + vh - s.top) / vh);
    return { up: s.from + (s.to - s.from) * p, multi: s.row ? (calm ? 1 : clamp(0, 1, p * 2.2 - 1.1)) : 0 };
  };

  let up = 0;
  let multi = 0;
  let night = 0;
  let theme = '';
  let dirty = true;
  const mouse = { x: 0, y: 0, stir: 0 };
  let stir = 0;
  addEventListener('pointermove', (e) => {
    if (!live || e.pointerType === 'touch') return;
    const b = canvas.getBoundingClientRect();
    mouse.x = e.clientX - b.left;
    mouse.y = b.bottom - e.clientY;
    stir = 1;
  }, { passive: true });
  ScrollTrigger.addEventListener('refresh', () => { measure(); dirty = true; });
  addEventListener('scroll', () => { y = scrollY; dirty = true; }, { passive: true });
  measure();
  const boot = () => createSun(canvas).then((s) => {
    if (!s) return;
    sun = s;
    root.classList.add('gl');
    dirty = true;
  });
  if (document.readyState === 'complete') boot();
  else addEventListener('load', boot);

  let first = true;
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
    // La escena que más se ve. Fuera de ellas no se dibuja nada.
    let best = 0;
    let now: typeof live;
    for (const s of scenes) {
      const seen = Math.min(y + vh, s.top + s.height) - Math.max(y, s.top);
      if (seen > best) { best = seen; now = s; }
    }
    if (!now) return;
    if (now !== live) {
      const moved = now.host !== live?.host;
      live = now;
      if (moved) {
        now.host.prepend(canvas);
        sun.resize();
        const t = target(now);
        up = first && !calm && y < 50 ? -1.3 : t.up;
        multi = t.multi;
        night = +(theme === 'night');
        first = false;
      }
      dirty = true;
    }
    if (calm && !dirty) return;
    // En pantallas de 120 o 144 Hz basta con dibujar el sol un cuadro sí y otro no.
    since += delta;
    if (since < 12) return;
    const dt = Math.min(since, 100);
    since = 0;
    const to = target(now);
    const k = calm ? 1 : 1 - Math.exp(-dt / 200);
    up += (to.up - up) * k;
    multi += (to.multi - multi) * k;
    night = calm ? +(theme === 'night') : clamp(0, 1, night + ((theme === 'night' ? 1 : -1) * dt) / 260);
    mouse.stir += (stir - mouse.stir) * 0.06;
    stir *= 0.985;
    sun.draw({ x: now.x, y: now.h + up * now.r, r: now.r, h: now.h, multi }, night, calm ? 2 : time, calm ? { x: 0, y: 0, stir: 0 } : mouse);
    dirty = false;
  });
}

/* ---------- Navegación ---------- */

function startNav() {
  const nav = document.querySelector<HTMLElement>('.nav')!;
  const menu = nav.querySelector<HTMLDetailsElement>('.menu')!;
  menu.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) { menu.open = false; (document.activeElement as HTMLElement)?.blur(); } });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.open = false; });
  addEventListener('pointerdown', (e) => { if (!nav.contains(e.target as Node)) menu.open = false; });
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - last) < 6) return;
    nav.classList.toggle('nav--away', y > last && y > 200 && !menu.open && !nav.contains(document.activeElement));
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

  // Los demás títulos se abren una sola vez, con todos sus renglones al mismo tiempo.
  for (const h of $$('h2.title')) {
    gsap.from($$('.line', h), { '--w': 85, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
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
      scrollTrigger: { trigger: money, start: 'top 100%', end: 'top 72%', scrub: 0.3 },
    });
  }
  const crowd = $$('.crowd svg');
  if (crowd.length) {
    gsap.timeline({ scrollTrigger: { trigger: '.crowd', start: 'top 88%', end: 'top 55%', scrub: 0.3 } })
      .to(crowd.slice(1).reverse(), { yPercent: 40, opacity: 0.12, stagger: 0.12, duration: 0.4 });
  }
  for (const el of $$('[data-units]')) {
    gsap.fromTo(el, { '--p': 0 }, {
      '--p': 1,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 62%', scrub: 0.3 },
    });
  }

  // Embudo: los puntos caen por orden hasta llegar al sol.
  if (document.querySelector('[data-funnel]')) {
    gsap.from('[data-funnel] .dots i', { y: -26, autoAlpha: 0, duration: 0.5, stagger: 0.07, ease: 'power2.out', scrollTrigger: { trigger: '[data-funnel]', start: 'top 75%', once: true } });
  }

  // Cada caso cubre al anterior
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (min-height: 680px)', () => {
    const cases = $$('.case');
    cases.slice(0, -1).forEach((c, i) => {
      gsap.to(c.querySelector('.case__in'), {
        scale: 0.94,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: cases[i + 1], start: 'top bottom', end: 'top top', scrub: true },
      });
    });
  });
}

startNav();
startSky();
if (!calm) document.fonts.ready.then(startMotion);
document.fonts.ready.then(() => ScrollTrigger.refresh());
new ResizeObserver(() => ScrollTrigger.refresh()).observe(document.querySelector('main')!);
