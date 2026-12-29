const es = {
  lang: 'es' as string,
  otherLang: { code: 'en', label: 'English', href: '/en/' },
  home: '/',
  meta: {
    title: 'Israel Antonio Maya Lara, fundador de GrowVibe',
    description:
      'Apps, CRMs, agentes de IA, automatizaciones, Meta Ads, Google Ads y embudos de venta. Más de 50 proyectos terminados y más de 127 clientes en México, España y Panamá.',
  },
  skip: 'Saltar al contenido',
  nav: {
    label: 'Principal',
    menu: 'Menú',
    links: [
      { href: '#casos', label: 'Casos' },
      { href: '#agentes', label: 'Agentes de IA' },
      { href: '#anuncios', label: 'Anuncios' },
      { href: '#agencias', label: 'Para agencias' },
      { href: '#israel', label: 'Sobre mí' },
    ],
    cta: 'WhatsApp',
  },
  waMessage: 'Hola Israel, vi tu portafolio y quiero platicarte de un proyecto.',
  example: 'Ejemplo ilustrativo',
  hero: {
    name: ['Israel', 'Antonio', 'Maya Lara'],
    lead: 'Construyo apps, CRMs y agentes de IA que hacen el trabajo repetitivo de tu negocio. Y le traigo clientes con Meta Ads, Google Ads y embudos.',
    role: 'Fundador de GrowVibe. Más de 50 proyectos terminados y más de 127 clientes.',
    cta: 'Escríbeme por WhatsApp',
    second: 'Ver los casos',
  },
  results: {
    title: ['Lo que cambió', 'en sus |negocios'],
    money: {
      value: 50000,
      prefix: '$',
      suffix: ' MXN',
      text: 'Cerca de 50 mil pesos ahorrados el primer mes en 2day, por menos robo de combustible.',
    },
    people: {
      from: '10 personas',
      to: '1 persona',
      text: 'El trabajo administrativo de 2day lo hacían unas diez personas. Ahora lo lleva una.',
    },
    hours: {
      value: '500 horas',
      text: 'Alrededor de 500 horas de trabajo ahorradas el primer mes en Arc Soluciones. Cada punto es una hora.',
    },
    books: {
      value: '1,000 libros',
      text: 'Más de mil libros vendidos con los anuncios, los videos y la automatización de Modo Guerrero. Cada línea es un libro.',
    },
  },
  sunset: {
    title: ['El día termina.', 'Tus sistemas', 'siguen |trabajando.'],
    text: 'Responden, agendan, cobran y registran mientras tu equipo descansa.',
  },
  cases: {
    title: 'Casos',
    items: {
      fuel: {
        name: '2day',
        kind: 'App web para un transportista en Ciudad de México',
        title: 'Cada litro de diésel queda justificado',
        text: 'Una app para choferes, coordinadores y gerentes. El chofer registra la carga con un QR y una foto del odómetro. El sistema calcula los litros que le corresponden, concilia con las gasolineras y guarda una bitácora que nadie puede alterar. La IA entrega métricas y recomendaciones.',
        result: 'Cerca de $50,000 MXN ahorrados el primer mes.',
      },
      policy: {
        name: 'Arc Soluciones',
        kind: 'App web para una aseguradora de flotillas',
        title: 'Del documento a la póliza, sin capturar a mano',
        text: 'Una app a la medida, con CRM e IA, que automatiza el registro de clientes, las pólizas y la cobranza.',
        result: 'Alrededor de 500 horas de trabajo ahorradas el primer mes.',
      },
      quote: {
        name: 'Atlantic Logistics México',
        kind: 'Seguros de flotas',
        title: 'Todo el despacho en un solo lugar',
        text: 'Captura documentos con IA, arma expedientes y cuadros comparativos, y maneja emisión, cobranza en parcialidades, recordatorios, facturas, endosos y vigencias. Tiene portal de clientes, roles y auditoría.',
        result: 'Un CRM multiusuario que cubre el despacho de principio a fin.',
      },
      clinic: {
        name: 'Vascular Clinic',
        kind: 'Clínica en Panamá',
        title: 'Lois agenda en siete sedes',
        text: 'Lois es un asistente de IA multiagente: agenda, registra pacientes, da seguimiento y avisa a un coordinador humano cuando hace falta.',
        result: 'Creció hasta ser un SaaS para clínicas con agenda, finanzas, teleconsultas y directorio.',
      },
      streak: {
        name: 'Modo Guerrero',
        kind: 'App Reset Alfa, con Mario Rupérez',
        title: 'Una app para no romper la racha',
        text: 'Rachas, calendario, cursos y tienda, con una versión gratuita y una VIP. También hicimos sus motion graphics, sus anuncios y la automatización de ventas.',
        result: 'Más de 1,000 libros vendidos.',
      },
    },
  },
  demos: {
    fuel: {
      km: 'Kilómetros recorridos',
      odometer: 'Odómetro',
      rate: 'Rendimiento del motor',
      allowed: 'Litros autorizados',
      loaded: 'Litros que cargó',
      ok: 'La carga coincide. Se aprueba.',
      bad: 'Cargó litros de más. Se avisa al administrador.',
      unit: 'L',
    },
    policy: {
      doc: 'Documento recibido',
      button: 'Leer el documento',
      again: 'Leer otra vez',
      fields: [
        ['Cliente', 'Transportes Ejemplo'],
        ['Unidades', '12 tractocamiones'],
        ['Vigencia', '12 meses'],
        ['Cobranza', 'Mensual, programada'],
      ],
      done: 'Póliza registrada',
    },
    quote: {
      label: '¿En cuántos pagos?',
      options: [1, 2, 4, 12],
      total: 'Prima del ejemplo',
      each: 'Cada pago',
      reminder: 'Cada pago sale con su recordatorio.',
    },
    clinic: {
      hint: 'Elige una sede',
      site: 'Sede',
      human: 'Coordinador',
      idle: 'Un paciente escribe. Lois busca lugar en las siete sedes.',
      booked: 'Cita agendada en la sede',
      escalated: 'Lois pasa la conversación a una persona.',
    },
    streak: {
      hint: 'Marca los días que cumpliste',
      streak: 'Mejor racha',
      day: 'día',
      days: 'días',
      alt: 'Pantalla del calendario de rachas en la app Reset Alfa',
    },
  },
  agents: {
    title: ['Agentes que', 'contestan |de verdad'],
    text: 'Por chat y por voz. Elige uno y mira cómo atiende.',
    play: 'Repetir conversación',
    client: 'Cliente',
    agent: 'Agente',
    items: [
      {
        id: 'katayak',
        name: 'Katayak Menorca',
        kind: 'Excursiones náuticas, España',
        text: 'Agentes de WhatsApp y de voz con Retell. Validan el contacto, dan precios, ayudan a decidir y pasan a una persona cuando conviene.',
        voice: true,
        chat: [
          ['c', 'Hola, ¿hay excursión el sábado para cuatro?'],
          ['a', 'Sí. ¿Van con niños o son todos adultos?'],
          ['c', 'Dos adultos y dos niños.'],
          ['a', 'Perfecto, te paso la opción más tranquila y su precio. ¿A qué nombre la aparto?'],
        ],
      },
      {
        id: 'buggy',
        name: 'King Buggy Tenerife',
        kind: 'Tours en buggy, España',
        text: 'Adriana atiende, revisa disponibilidad y deja la reserva en Google Calendar.',
        voice: false,
        chat: [
          ['c', 'Quiero un tour mañana por la tarde.'],
          ['a', 'Soy Adriana. ¿Cuántas personas serían?'],
          ['c', 'Dos.'],
          ['a', 'Hay lugar. Ya quedó tu reserva en el calendario.'],
        ],
      },
      {
        id: 'almeria',
        name: 'Inmobiliaria en Almería',
        kind: 'Captación de clientes, España',
        text: 'Pregunta qué busca cada interesado y agenda la visita en Calendar.',
        voice: false,
        chat: [
          ['c', 'Vi un piso en su página.'],
          ['a', '¿Lo buscas para vivir o para invertir?'],
          ['c', 'Para vivir, cerca del centro.'],
          ['a', 'Entendido. ¿Te va bien visitarlo el jueves?'],
        ],
      },
      {
        id: 'guerrero',
        name: 'Modo Guerrero',
        kind: 'Instagram, con ManyChat y n8n',
        text: 'Un setter automático que conversa con los prospectos y los lleva a una llamada de venta.',
        voice: false,
        chat: [
          ['c', 'Me interesa el programa.'],
          ['a', '¿Qué es lo que más te gustaría cambiar?'],
          ['c', 'Quiero ser más constante.'],
          ['a', 'Eso se trabaja. Elige un horario y lo vemos en una llamada.'],
        ],
      },
    ] as {
      id: string;
      name: string;
      kind: string;
      text: string;
      voice: boolean;
      chat: [string, string][];
    }[],
  },
  ads: {
    title: ['Del anuncio', 'a la venta'],
    text: 'Manejo tus campañas de Meta Ads y Google Ads y armo el embudo completo, para que cada contacto que pagas reciba respuesta y seguimiento.',
    cta: 'Quiero más clientes',
    message: 'Hola Israel, quiero conseguir más clientes con anuncios y un embudo.',
    steps: [
      { name: 'Anuncio', text: 'Campañas en Facebook, Instagram y Google. También hago los videos y las imágenes.' },
      { name: 'Página', text: 'Una página enfocada en una sola oferta, donde la persona deja sus datos o te escribe.' },
      { name: 'Seguimiento', text: 'Un agente de IA responde por WhatsApp y el contacto queda guardado en tu CRM.' },
      { name: 'Venta', text: 'Tu equipo atiende a quien ya está interesado. Reviso los resultados y ajusto la campaña.' },
    ],
  },
  work: {
    title: ['Más trabajo', 'en marcha'],
    items: [
      { name: 'One Realty México', kind: 'GoHighLevel', logo: '', text: 'Inmobiliaria con 9 asesores en Puerto Vallarta y Riviera Nayarit. Auditamos y reconstruimos su GoHighLevel: pipelines de comprador, vendedor, transacción y preventa, calificación de leads y seguimiento por WhatsApp y correo.' },
      { name: 'BAXICO', kind: 'Contenido', logo: '', text: 'Equipo HVAC-R. Un plan de 100 videos cortos y la producción de 60, con auditoría técnica, para gerentes de planta e ingenieros de mantenimiento.' },
      { name: 'Veritum', kind: 'Automatización', logo: 'veritum', text: 'Automatización para un despacho de abogados.' },
      { name: 'E&G', kind: 'CRM', logo: '', text: 'CRM con captación automática de leads.' },
      { name: 'Portal con Odoo', kind: 'Sistema a la medida', logo: '', text: 'Portal de clientes integrado con el ERP Odoo.' },
      { name: 'Optima', kind: 'GoHighLevel', logo: '', text: 'Automatización comercial y configuración de GoHighLevel.' },
      { name: 'Mona', kind: 'Anuncios', logo: '', text: 'Tienda de ropa. Contenido, campañas en Facebook e informes de anuncios.' },
      { name: 'Cliente de transporte', kind: 'Marketing', logo: '', text: 'Con nuestro marketing le llegaron flotillas de tractocamiones.' },
      { name: 'Motion graphics', kind: 'Video', logo: '', text: 'Videos animados para el lanzamiento de apps y SaaS. También los vendo en Fiverr.' },
      { name: 'Nexbor y Perea Space', kind: 'Clientes nuevos', logo: '', text: 'Se sumaron en diciembre de 2026.' },
    ],
  },
  agencies: {
    title: ['Tu marca |al frente.', 'Mis sistemas |detrás.'],
    text: 'Varias agencias revenden lo que construyo como si fuera suyo. EabeXcore contrata mis servicios y los ofrece en otro país. Tú cuidas la relación con tu cliente y yo entrego el sistema.',
    cta: 'Hablemos de tu agencia',
    message: 'Hola Israel, tengo una agencia y me interesa revender tus sistemas.',
  },
  about: {
    title: ['Soy Israel'],
    text: 'Fundé GrowVibe para quitarles a los negocios el trabajo que nadie debería hacer a mano. Diseño el sistema, lo construyo y lo dejo funcionando. También hago los videos y los anuncios que traen a los clientes. Y conozco el otro lado: Doreé es mi propia marca de miel artesanal de Veracruz. Le hice su tienda en línea, sus anuncios y la logística entre México y Estados Unidos.',
    photoAlt: 'Retrato de Israel Antonio Maya Lara',
  },
  contact: {
    title: ['Cuéntame qué', 'te quita tiempo'],
    text: 'Escríbeme por WhatsApp con una idea o un problema. Te contesto yo.',
    cta: 'Escríbeme por WhatsApp',
    footer: 'Israel Antonio Maya Lara, GrowVibe',
    top: 'Volver arriba',
  },
};

export type Content = typeof es;
export default es;
