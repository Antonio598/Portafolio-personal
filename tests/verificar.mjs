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
  await p.click('summary >> nth=0'); ok(await p.waitForSelector('details[open] .more', { state: 'visible', timeout: 3000 }).then(() => true, () => false), 'fila de trabajo se abre');
  ok(await p.evaluate(() => [...document.querySelectorAll('.word')].every((e) => getComputedStyle(e).opacity === '1')), 'movimiento reducido: todo visible');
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
if (modo !== 'fluidez') await Promise.all(tasks.map((t) => t().catch((e) => ok(false, String(e).slice(0, 300)))));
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
