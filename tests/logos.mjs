// Convierte copias de los logos de clientes en siluetas de una tinta. No modifica los originales.
import sharp from 'sharp';
const W = 'C:/Users/israe/OneDrive/Desktop/Work/';
const out = 'public/clientes/';
const mask = async (src, name, invert) => {
  const { data, info } = await sharp(W + src).ensureAlpha().trim().resize({ height: 160, withoutEnlargement: true }).raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const l = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
    // Los tonos claros dentro del logo se vuelven translúcidos para conservar el dibujo.
    data[i + 3] = Math.round(data[i + 3] * (invert ? 1 : Math.max(0, 1 - Math.max(0, l - 0.3) * 1.25)));
    data[i] = data[i + 1] = data[i + 2] = 255;
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile(out + name + '.png');
  console.log(name, info.width, info.height);
};
await Promise.all([
  mask('Sociedad proyecto 51/2day-codigo/frontend/static/logo-2day-word.png', '2day', true),
  mask('Proyecto 51/apps/frontend/public/marca/arc-navy.png', 'arc'),
  mask('pagina web proyecto 51 abogados/public/brand/veritum-logo-880.png', 'veritum'),
  mask('pagina web vacular clinic/assets/logo.png', 'vascular'),
  sharp(W + 'Mario NOFAP/Capturas/app-store/6.1-6.3-pulgadas_1179x2556/1-calendario-logros.png').resize({ width: 560 }).webp({ quality: 82 }).toFile(out + 'reset-alfa.webp'),
]);
await sharp({ create: { width: 1400, height: 200, channels: 4, background: '#000' } }).composite(await Promise.all(['2day', 'arc', 'veritum', 'vascular'].map(async (n, i) => ({ input: await sharp(out + n + '.png').resize({ width: 300, height: 100, fit: 'inside' }).toBuffer(), left: 20 + i * 345, top: 40 })))).png().toFile(process.argv[2]);
