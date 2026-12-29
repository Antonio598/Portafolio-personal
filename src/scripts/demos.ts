import gsap from 'gsap';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const q = <T extends Element = HTMLElement>(s: string, el: ParentNode) => el.querySelector<T>(s)!;
const qa = <T extends Element = HTMLElement>(s: string, el: ParentNode) => [...el.querySelectorAll<T>(s)];
const demo = (name: string) => document.querySelector<HTMLElement>(`[data-demo="${name}"]`);

/** Ejecuta fn la primera vez que el elemento se ve. */
function onSeen(el: Element, fn: () => void) {
  const io = new IntersectionObserver((e) => {
    if (e[0].isIntersecting) { io.disconnect(); fn(); }
  }, { threshold: 0.4 });
  io.observe(el);
}

/* 2day: litros autorizados */
function fuel() {
  const el = demo('fuel');
  if (!el) return;
  const RATE = 2.5;
  const BASE = 184200;
  const km = q<HTMLInputElement>('[name=km]', el);
  const load = q<HTMLInputElement>('[name=load]', el);
  const render = () => {
    const allowed = Math.round(+km.value / RATE);
    const over = +load.value > allowed * 1.03;
    q('[data-odo]', el).textContent = String(BASE + +km.value).padStart(7, '0');
    q('[data-km]', el).textContent = `${km.value} km`;
    q('[data-allowed]', el).textContent = `${allowed} L`;
    q('[data-load]', el).textContent = `${load.value} L`;
    el.style.setProperty('--allowed', String(allowed / 400));
    el.style.setProperty('--load', String(+load.value / 400));
    el.classList.toggle('over', over);
    q('[data-status]', el).textContent = (over ? el.dataset.bad : el.dataset.ok) ?? '';
  };
  km.addEventListener('input', render);
  load.addEventListener('input', render);
  render();
  if (calm) return;
  let touched = false;
  el.addEventListener('pointerdown', () => { touched = true; });
  el.addEventListener('keydown', () => { touched = true; });
  onSeen(el, () => {
    const o = { km: 100, load: 40 };
    const set = () => {
      if (touched) return;
      km.value = String(Math.round(o.km / 10) * 10);
      load.value = String(Math.round(o.load / 5) * 5);
      render();
    };
    gsap.timeline({ onUpdate: set })
      .to(o, { km: 600, load: 240, duration: 1.6, ease: 'power2.out' })
      .to(o, { load: 310, duration: 0.9, ease: 'power2.inOut' }, '+=0.8');
  });
}

/* Arc: documento a póliza */
function policy() {
  const el = demo('policy');
  if (!el) return;
  const btn = q<HTMLButtonElement>('button', el);
  const run = () => {
    const vals = qa('[data-val]', el);
    const tl = gsap.timeline({ onComplete: () => { btn.textContent = el.dataset.again ?? ''; } });
    tl.set(vals, { '--fill': 0 })
      .set(q('[data-done]', el), { autoAlpha: 0 })
      .fromTo(q('.scan', el), { top: '0%', opacity: 1 }, { top: '100%', duration: 1.8, ease: 'none' })
      .to(vals, { '--fill': 1, duration: 0.5, stagger: 0.4, ease: 'power2.out' }, 0.25)
      .to(q('.scan', el), { opacity: 0, duration: 0.2 })
      .to(q('[data-done]', el), { autoAlpha: 1, duration: 0.3 }, '<');
    if (calm) tl.progress(1);
  };
  btn.addEventListener('click', run);
  if (!calm) onSeen(el, run);
}

/* Atlantic: parcialidades */
function quote() {
  const el = demo('quote');
  if (!el) return;
  const TOTAL = 120000;
  const bar = q('.pay', el);
  const render = (n: number) => {
    bar.replaceChildren(...Array.from({ length: n }, () => document.createElement('i')));
    q('[data-each]', el).textContent = `$${(TOTAL / n).toLocaleString('en-US')} MXN`;
    if (!calm) gsap.from(bar.children, { scaleY: 0, transformOrigin: 'bottom', duration: 0.5, stagger: 0.04, ease: 'power3.out' });
  };
  for (const r of qa<HTMLInputElement>('input', el)) r.addEventListener('change', () => render(+r.value));
  render(4);
}

/* Vascular: siete sedes */
function clinic() {
  const el = demo('clinic');
  if (!el) return;
  const buttons = qa<HTMLButtonElement>('button', el);
  const status = q('[data-status]', el);
  const go = (b: HTMLButtonElement) => {
    const i = b.dataset.i!;
    for (const x of buttons) x.setAttribute('aria-pressed', String(x === b));
    for (const p of qa<SVGPathElement>('path[data-i]', el)) p.classList.toggle('on', p.dataset.i === i);
    status.textContent = i === 'h' ? el.dataset.escalated ?? '' : `${el.dataset.booked} ${i}.`;
    const path = q<SVGPathElement>(`path[data-i="${i}"]`, el);
    const dot = q<SVGCircleElement>('.pulse', el);
    const len = path.getTotalLength();
    const o = { k: calm ? 1 : 0 };
    const place = () => {
      const p = path.getPointAtLength(o.k * len);
      dot.setAttribute('cx', String(p.x));
      dot.setAttribute('cy', String(p.y));
    };
    gsap.killTweensOf(dot);
    place();
    if (!calm) gsap.to(o, { k: 1, duration: 0.8, ease: 'power2.inOut', onUpdate: place });
  };
  for (const b of buttons) b.addEventListener('click', () => go(b));
  if (!calm) onSeen(el, () => gsap.delayedCall(0.8, () => {
    if (!buttons.some((b) => b.getAttribute('aria-pressed') === 'true')) go(buttons[4]);
  }));
}

/* Modo Guerrero: racha */
function streak() {
  const el = demo('streak');
  if (!el) return;
  const days = qa<HTMLButtonElement>('.cal button', el);
  const out = q('[data-streak]', el);
  const render = () => {
    let best = 0;
    let run = 0;
    for (const d of days) {
      run = d.getAttribute('aria-pressed') === 'true' ? run + 1 : 0;
      best = Math.max(best, run);
    }
    out.textContent = `${best} ${best === 1 ? el.dataset.day : el.dataset.days}`;
  };
  for (const d of days) d.addEventListener('click', () => {
    d.setAttribute('aria-pressed', String(d.getAttribute('aria-pressed') !== 'true'));
    render();
  });
  const first = days.slice(0, 7);
  if (calm) {
    first.forEach((d) => d.setAttribute('aria-pressed', 'true'));
    render();
  } else onSeen(el, () => first.forEach((d, i) => gsap.delayedCall(0.3 + i * 0.13, () => {
    d.setAttribute('aria-pressed', 'true');
    render();
  })));
}

/* Agentes: pestañas y conversación */
function agents() {
  const el = document.querySelector<HTMLElement>('.agents');
  if (!el) return;
  const tabs = qa<HTMLButtonElement>('[role=tab]', el);
  const panels = qa('[role=tabpanel]', el);
  let tl: gsap.core.Timeline | undefined;

  const play = (panel: HTMLElement) => {
    tl?.progress(1).kill();
    if (calm) return;
    const msgs = qa('.msg', panel);
    panel.classList.add('talking');
    tl = gsap.timeline({ onComplete: () => panel.classList.remove('talking') });
    tl.set(msgs, { autoAlpha: 0, y: 14, scale: 0.94 });
    msgs.forEach((m, i) => tl!.to(m, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.6)' }, 0.2 + i * 0.95));
  };
  const select = (i: number, focus = false) => {
    tabs.forEach((t, j) => {
      t.setAttribute('aria-selected', String(i === j));
      t.tabIndex = i === j ? 0 : -1;
      panels[j].hidden = i !== j;
    });
    if (focus) tabs[i].focus();
    play(panels[i]);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      select((i + d + tabs.length) % tabs.length, true);
    });
  });
  for (const p of panels) q('.replay', p).addEventListener('click', () => play(p));
  onSeen(q('.agents__stage', el), () => play(panels.find((p) => !p.hidden)!));
}

fuel();
policy();
quote();
clinic();
streak();
agents();
