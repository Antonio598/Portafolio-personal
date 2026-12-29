// Genera las imágenes para compartir a partir de la portada.
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome' });
await Promise.all([['es', '/'], ['en', '/en/']].map(async ([l, u]) => {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('http://localhost:4321' + u);
  await p.addStyleTag({ content: '.nav>:not(.nav__name),.acts,.hero__body p:nth-child(2){display:none!important}' });
  await p.waitForTimeout(3500);
  await p.screenshot({ path: `public/og-${l}.png` });
}));
process.exit(0);
