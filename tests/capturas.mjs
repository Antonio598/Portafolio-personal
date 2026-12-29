// node tests/capturas.mjs . http://localhost:4321 <carpeta> <ancho>x<alto>[m] <columnas> [es|en] : hoja de capturas de toda la página.
import { createRequire } from 'node:module';
const [root, base, out, size, cols, lang = 'es'] = process.argv.slice(2); const rq = createRequire(import.meta.url); const { chromium } = rq('playwright-core'), sharp = rq('sharp');
const m = size.endsWith('m'); const [w, h] = size.replace('m', '').split('x').map(Number);
const b = await chromium.launch({ channel: 'chrome' }); const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, deviceScaleFactor: m ? 2 : 1 });
const p = await c.newPage(); await p.goto(base + (lang === 'en' ? '/en/' : '/')); await p.waitForTimeout(2200);
const H = await p.evaluate(() => document.documentElement.scrollHeight), shots = [];
console.log(size, 'alto total', H, 'pantallas', (H / h).toFixed(1));
for (let y = 0; ; y += h * .85) { const v = Math.min(y, H - h); await p.evaluate((t) => scrollTo({ top: t, behavior: 'instant' }), v); await p.waitForTimeout(650); shots.push(await p.screenshot({ type: 'jpeg', quality: 85 })); if (y >= H - h) break; }
const n = +cols, tw = Math.floor(1960 / n), th = Math.round(tw * h / w), rows = Math.max(1, Math.floor(1900 / th));
for (let k = 0; k * n * rows < shots.length; k++) { const part = shots.slice(k * n * rows, (k + 1) * n * rows);
 const comp = await Promise.all(part.map(async (s, i) => ({ input: await sharp(s).resize(tw - 6, th - 6).toBuffer(), left: (i % n) * tw, top: Math.floor(i / n) * th })));
 await sharp({ create: { width: 1960, height: th * Math.ceil(part.length / n), channels: 3, background: '#0a7' } }).composite(comp).png().toFile(`${out}/${lang}-${size}-${k}.png`); }
process.exit(0);
