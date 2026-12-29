// Comprobaciones de funcionamiento. Requiere `npm run build` y `npm run preview` en marcha.
import { chromium } from 'playwright-core';
const base = 'http://localhost:4321';
const modo = process.argv[2]; // vacío = todo, 'funciones' o 'fluidez'
const browser = await chromium.launch({ channel: 'chrome' });
let fail = 0;
const ok = (c, m) => { if (!c) fail++; console.log(c ? 'ok   ' : 'FALLA', m); };
const open = async (path, opt = {}) => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...opt });
  p.errs = [];
  p.on('console', (m) => m.type() === 'error' && p.errs.push(m.text()));
  p.on('pageerror', (e) => p.errs.push(String(e)));
  p.on('response', (r) => r.status() >= 400 && p.errs.push(r.status() + ' ' + r.url()));
  await p.goto(base + path);
  await p.waitForTimeout(800);
  return p;
};
const recorre = async (p) => {
  const H = await p.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < H; y += 700) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(70); }
};
const tasks = [];
for (const path of ['/', '/en/']) for (const width of [320, 390, 768, 1440]) tasks.push(async () => {
  const p = await open(path, { viewport: { width, height: 844 } });
  await recorre(p);
  const over = await p.evaluate(() => {
    const w = document.documentElement.clientWidth;
    return [...document.querySelectorAll('main *')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && !e.closest('svg,.vh,.scan') && !e.matches('.sr,.vh,.scan') && getComputedStyle(e).clipPath !== 'inset(50%)' && (b.right > w + 2 || b.left < -2); }).slice(0, 4).map((e) => e.className + ':' + e.textContent.slice(0, 20));
  });
  ok(!over.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `sin desborde ${path} ${width} ${over}`);
  ok(!p.errs.length, `sin errores ${path} ${width} ${p.errs}`);
  await p.close();
});
tasks.push(async () => {
  const p = await open('/');
  const hrefs = await p.$$eval('a[href*="wa.me"]', (a) => a.map((x) => x.href));
  ok(hrefs.length >= 4 && hrefs.every((h) => h.startsWith('https://wa.me/522295487426?text=')), `WhatsApp en ${hrefs.length} enlaces`);
  await p.click('.nav__lang'); await p.waitForURL('**/en/');
  ok(await p.getAttribute('html', 'lang') === 'en', 'cambio a inglés');
  await p.click('.nav__lang'); await p.waitForURL(base + '/');
  ok(await p.getAttribute('html', 'lang') === 'es', 'regreso a español');
  await p.keyboard.press('Tab');
  ok(await p.evaluate(() => document.activeElement.className) === 'skip', 'teclado: primero saltar al contenido');
  await p.click('a[href="#agencias"]'); 
  ok(await p.waitForFunction(() => Math.abs(document.querySelector('#agencias').getBoundingClientRect().top) < 120, null, { timeout: 12000 }).then(() => true, () => false), 'el menú lleva a su sección');
  await p.close();
});
tasks.push(async () => {
  const p = await open('/', { reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const set = (n, v) => p.locator(`[name=${n}]`).evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  await set('km', '500'); await set('load', '200');
  ok(await p.textContent('[data-allowed]') === '200 L' && !(await p.locator('.fuel.over').count()), 'litros: 500 km autoriza 200 L y aprueba');
  await set('load', '260');
  ok(await p.locator('.fuel.over').count() === 1, 'litros: 260 L avisa');
  await p.click('.policy button'); ok(await p.locator('[data-done]').isVisible(), 'póliza registrada');
  await p.locator('input[value="12"]').check({ force: true });
  ok((await p.textContent('[data-each]')).includes('10,000') && await p.locator('.pay i').count() === 12, 'doce pagos');
  await p.click('.clinic button[data-i="3"]'); ok((await p.textContent('.clinic [data-status]')).includes('3'), 'sede 3');
  await p.click('.clinic button[data-i="h"]'); ok((await p.textContent('.clinic [data-status]')).includes('persona'), 'escalado a persona');
  await p.click('.cal button:nth-child(8)'); ok((await p.textContent('[data-streak]')).startsWith('8'), 'racha de 8');
  await p.focus('#tab-katayak'); await p.keyboard.press('ArrowDown');
  ok(await p.isVisible('#panel-buggy') && !(await p.isVisible('#panel-katayak')), 'pestañas con flechas');
  await p.click('.work summary >> nth=0'); ok(await p.waitForSelector('details[open] .more', { state: 'visible', timeout: 3000 }).then(() => true, () => false), 'fila de trabajo se abre');
  ok(await p.evaluate(() => [...document.querySelectorAll('.title, .about__text, .hero__body > *')].every((e) => { const s = getComputedStyle(e); return s.opacity === '1' && s.visibility === 'visible'; })), 'movimiento reducido: todo visible');
  await p.close();
});
// Composición: el sol en su espacio, títulos que caben y botón principal a la vista sin bajar.
for (const [width, height] of [[1920, 950], [1536, 730], [1366, 650], [1280, 720], [1120, 720], [1024, 768], [768, 1024], [430, 800], [390, 700], [360, 640], [320, 568]]) tasks.push(async () => {
  const p = await open('/', { viewport: { width, height } });
  await p.waitForTimeout(1500);
  const mal = await p.evaluate(() => {
    const out = [], caja = (e) => e.getBoundingClientRect(), cruza = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    for (const h of document.querySelectorAll('.sky-host')) {
      const s = caja(h.querySelector('.slot'));
      for (const e of h.querySelectorAll('.line, p, .btn, .second')) if (cruza(s, caja(e))) out.push('sol sobre ' + e.textContent.trim().slice(0, 20));
      if (s.bottom > caja(h).bottom + 2) out.push('sol fuera de ' + (h.id || h.className));
    }
    if (caja(document.querySelector('.hero .btn')).bottom > innerHeight) out.push('botón fuera de la primera pantalla');
    for (const e of document.querySelectorAll('.nav a, .btn')) if (caja(e).width && caja(e).height > 64 && !e.querySelector('.gv')) out.push('se parte: ' + e.textContent.trim());
    if (caja(document.querySelector('.hero__name')).top < caja(document.querySelector('.nav')).bottom) out.push('nombre bajo el menú');
    for (const c of document.querySelectorAll('.case')) if (getComputedStyle(c).position === 'sticky' && c.querySelector('.case__in').scrollHeight > innerHeight + 1) out.push('caso cortado: ' + c.querySelector('.name').textContent + ' ' + c.querySelector('.case__in').scrollHeight);
    return out;
  });
  ok(!mal.length, `composición ${width}x${height} ${mal.join(', ')}`);
  await p.close();
});
tasks.push(async () => {
  const p = await open('/', { viewport: { width: 390, height: 780 } });
  await p.click('.menu summary'); ok(await p.isVisible('.menu a[href="#agentes"]'), 'menú móvil abre');
  await p.click('.menu a[href="#agentes"]');
  ok(await p.waitForFunction(() => !document.querySelector('.menu').open && Math.abs(document.querySelector('#agentes').getBoundingClientRect().top) < 120, null, { timeout: 12000 }).then(() => true, () => false), 'menú móvil lleva a su sección y se cierra');
  await p.close();
});
for (const path of ['/privacy', '/terms', '/cookies', '/legal']) tasks.push(async () => {
  const p = await open(path, { viewport: { width: 320, height: 700 } });
  ok(await p.isVisible('h1') && !p.errs.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `página legal ${path} ${p.errs}`);
  await p.close();
});
tasks.push(async () => {
  const p = await open('/', { javaScriptEnabled: false });
  ok(await p.isVisible('.about__text') && await p.isVisible('.case'), 'legible sin JavaScript');
  await p.close();
});
// Seis pestañas a la vez: con todas juntas el navegador de prueba se satura.
if (modo !== 'fluidez') await Promise.all(Array.from({ length: 6 }, async () => { for (let t; (t = tasks.shift()); ) await t().catch((e) => ok(false, String(e).slice(0, 300))); }));
// Fluidez, sola para no medir la carga de las demás pruebas.
if (modo !== 'funciones') {
const mide = (p) => p.evaluate(async () => {
  const d = []; let last = performance.now(); const H = document.body.scrollHeight, t0 = last;
  await new Promise((r) => { const step = (n) => { d.push(n - last); last = n; const k = (n - t0) / 9000; scrollTo(0, k * H); k < 1 ? requestAnimationFrame(step) : r(); }; requestAnimationFrame(step); });
  d.sort((a, b) => a - b); return { med: d[d.length >> 1], p95: d[Math.floor(d.length * .95)], n: d.length };
});
// Página vacía del mismo tamaño: lo que este navegador de prueba da en el mejor caso.
const vacia = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await vacia.setContent('<body style="height:18000px;background:linear-gradient(#fff,#000)">');
const ref = await mide(vacia);
console.log(`      referencia: mediana ${ref.med.toFixed(1)} ms, p95 ${ref.p95.toFixed(1)} ms`);
await vacia.close();
const f = await mide(await open('/'));
ok(f.p95 < 34, `fluidez: mediana ${f.med.toFixed(1)} ms, p95 ${f.p95.toFixed(1)} ms`);
}
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 3000))]);
console.log(fail ? `${fail} fallas` : 'Todo bien');
process.exit(fail ? 1 : 0);
