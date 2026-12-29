// Mide el ancho de cada letra del título (Anybody 800, ancho 125) y genera src/content/anchos.json.
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage();
await p.goto('http://localhost:4321/');
await p.evaluate(() => document.fonts.ready);
const w = await p.evaluate(() => {
  const s = document.createElement('span');
  s.style.cssText = 'position:absolute;white-space:pre;font:800 100px "Anybody Variable";font-stretch:125%';
  document.body.append(s);
  const o = {};
  for (const c of ' abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZáéíóúüñÁÉÍÓÚÑ0123456789.,’\'¿?¡!&-+') { s.textContent = c.repeat(10); o[c] = +(s.getBoundingClientRect().width / 1000).toFixed(3); }
  return o;
});
writeFileSync('src/content/anchos.json', JSON.stringify(w));
console.log(w.M, w.a, w.i, w[' ']);
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 4000))]);
process.exit(0);
