// node tests/capturas.mjs <carpeta> [ancho,...] [es|en] : hojas de capturas por tamaño a lo largo del scroll.
import { chromium } from 'playwright-core';
import sharp from 'sharp';
const [dir, only, langs = 'es,en', tramo = '0-99'] = process.argv.slice(2);
const [ini, fin] = tramo.split('-').map(Number);
const sizes = [[1440, 900], [768, 1024], [390, 844]].filter(([w]) => !only || only.split(',').includes(String(w)));
const browser = await chromium.launch({ channel: 'chrome' });
const jobs = [];
for (const [w, h] of sizes) for (const l of langs.split(',')) jobs.push([w, h, l]);
await Promise.all(jobs.map(async ([w, h, l]) => {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://localhost:4321' + (l === 'en' ? '/en/' : '/'));
  await p.waitForTimeout(1800);
  const ys = await p.evaluate(() => {
    const top = (s) => document.querySelector(s).getBoundingClientRect().top + scrollY;
    const H = innerHeight, out = [0], r = top('.results');
    out.push(r, top('.people') - H * .3, top('.pair') - H * .15);
    const s = top('.sunset'); out.push(s, s + H * .6, s + H * 1.2);
    const cs = document.querySelector('.cases'); const cw = [...document.querySelectorAll('.case')];
    let acc = top('.cases'); for (const c of cw) { out.push(acc); acc += c.offsetHeight; }
    out.push(top('.agents'), top('.agents__stage') - H * .15, top('.work'), top('.agencies') + H * .1, top('.agencies') + H * .85, top('.about'), document.body.scrollHeight);
    return out;
  });
  const shots = [];
  for (const y of ys.slice(ini, fin + 1)) {
    await p.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y);
    await p.waitForTimeout(1100);
    shots.push(await p.screenshot({ type: 'jpeg', quality: 88 }));
  }
  const cols = w > 1000 ? 3 : w > 700 ? 6 : 9, tw = Math.round(1950 / cols), th = Math.round((tw * h) / w);
  const tiles = await Promise.all(shots.map((s) => sharp(s).resize(tw - 6, th - 6).toBuffer()));
  const rows = Math.ceil(tiles.length / cols), per = w > 1000 ? 3 : rows;
  for (let k = 0; k * per < rows; k++) {
    const part = tiles.slice(k * per * cols, (k + 1) * per * cols);
    await sharp({ create: { width: 1950, height: th * Math.ceil(part.length / cols), channels: 3, background: '#0a7' } })
      .composite(part.map((input, i) => ({ input, left: (i % cols) * tw, top: Math.floor(i / cols) * th }))).png().toFile(`${dir}/${l}-${w}-${ini}-${k}.png`);
  }
}));
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 3000))]);
process.exit(0);
