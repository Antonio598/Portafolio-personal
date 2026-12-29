/** Páginas legales, con el texto que tenía growvibe.space. Cada una conserva su dirección: /privacy, /terms, /cookies y /legal. */
const contacto = [
  ['Email', 'growvibeprofessional@gmail.com'],
  ['Dirección', 'Rio tecolutla 19A, Boca del rio, Ver'],
];
type Seccion = { h: string; p?: string; datos?: string[][] };
type Legal = { slug: string; es: string; en: string; fecha: string; intro?: string; secciones: Seccion[] };

export const legal: Legal[] = [
  {
    slug: 'privacy', es: 'Política de Privacidad', en: 'Privacy policy', fecha: '6/10/2026',
    intro: 'En Growvibe, nos tomamos muy en serio su privacidad. Esta política describe cómo recopilamos, usamos y protegemos su información personal.',
    secciones: [
      { h: '1. Información que recopilamos', p: 'Recopilamos información que usted nos proporciona directamente, como su nombre, dirección de correo electrónico y número de teléfono cuando completa nuestros formularios.' },
      { h: '2. Uso de la información', p: 'Utilizamos la información recopilada para proporcionar, mantener y mejorar nuestros servicios, así como para comunicarnos con usted.' },
      { h: '3. Contacto', p: 'Si tiene alguna pregunta sobre esta política, puede contactarnos en:', datos: contacto },
    ],
  },
  {
    slug: 'terms', es: 'Términos y Condiciones', en: 'Terms', fecha: '6/10/2026',
    intro: 'Bienvenido a Growvibe. Al acceder a nuestro sitio web, usted acepta estar sujeto a estos términos de servicio.',
    secciones: [
      { h: '1. Uso del Servicio', p: 'Usted se compromete a utilizar nuestro servicio únicamente para fines legales y de acuerdo con estos términos.' },
      { h: '2. Propiedad Intelectual', p: 'Todo el contenido de este sitio web es propiedad de Growvibe y está protegido por las leyes de propiedad intelectual.' },
      { h: '3. Contacto', p: 'Para cualquier duda sobre estos términos, por favor contáctenos:', datos: contacto },
    ],
  },
  {
    slug: 'cookies', es: 'Política de Cookies', en: 'Cookies', fecha: '6/10/2026',
    intro: 'Utilizamos cookies para mejorar su experiencia en nuestro sitio web.',
    secciones: [
      { h: '¿Qué son las cookies?', p: 'Las cookies son pequeños archivos de texto que se almacenan en su dispositivo cuando visita un sitio web.' },
      { h: 'Cómo gestionarlas', p: 'Puede configurar su navegador para rechazar todas las cookies o para indicar cuándo se envía una cookie.' },
      { h: 'Más información', p: 'Si tiene preguntas sobre nuestra política de cookies, puede escribirnos a:', datos: contacto },
    ],
  },
  {
    slug: 'legal', es: 'Aviso Legal', en: 'Legal notice', fecha: '6/10/2026',
    secciones: [
      { h: 'Información de la Empresa', datos: [['Razón Social', 'Growvibe Agency'], ...contacto] },
      { h: 'Responsabilidad', p: 'Growvibe no se hace responsable de los daños derivados del uso de este sitio web.' },
    ],
  },
];
