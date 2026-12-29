/**
 * Único archivo que necesitas tocar para tus datos.
 * Deja un valor vacío ('') y ese enlace no aparece en la página.
 */
export const config = {
  /** Con código de país, solo números. */
  whatsapp: '522295487426',
  fiverr: '',
  upwork: '',
  correo: '',
  /** Pon la imagen en /public y escribe aquí su ruta, por ejemplo '/israel.jpg'. */
  foto: '',
  /** Dominio final sin diagonal al final. */
  dominio: 'https://growvibe.space',
};

export const waLink = (mensaje: string) =>
  `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(mensaje)}`;
