# Portafolio de Israel Maya / GrowVibe

- `npm run dev`: verla mientras la editas, en http://localhost:4321
- `npm run build`: genera la carpeta `dist/`, que se sube tal cual a cualquier hosting
- `npm run preview` y luego `npm run verificar`: comprobar que todo funciona

**Tus datos** (WhatsApp, Fiverr, Upwork, correo, foto, dominio): `src/config.ts`. Lo que dejes vacío no aparece.

**Sol:** cada escena le reserva su lugar con `<Sky />` (la caja `.slot`), así nunca queda detrás del texto.

**Textos:** `src/content/es.ts` y `src/content/en.ts`. Una barra `|` en un título indica dónde se parte en móvil.

**Imagen para compartir:** si cambias la portada, corre `node tests/og.mjs` con `npm run preview` abierto y vuelve a generar el sitio. El dominio (`https://growvibe.space`) está en `src/config.ts`; WhatsApp y redes lo necesitan para mostrarla.

**Páginas legales:** `src/content/legal.ts`.

**Logo:** carpeta `marca/`, en SVG y PNG para fondo claro, fondo oscuro y una tinta. En la página se usa desde `src/components/Logo.astro`.

**Publicar en EasyPanel:** usa el `Dockerfile` de este repositorio. El contenedor responde en los puertos 80 y 3000 y no necesita variables de entorno.
