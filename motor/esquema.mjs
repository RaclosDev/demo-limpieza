// Qué campos existen, cuál es su hueco en la plantilla y cuáles hacen falta para publicar.
// nivel: 'falta' impide publicar · 'opcional' solo oculta su bloque.
const c = (hueco, nivel = 'opcional', tipo = 'texto') => ({ hueco, nivel, tipo });

export const CAMPOS = {
  marca: { nombre: c('Nombre de la empresa', 'falta'), logo: c('', 'opcional', 'foto') },
  portada: { frase: c('', 'falta', 'lineas'), subtitulo: c('Qué limpiáis y en qué zona', 'falta'), foto: c('Foto de portada, horizontal', 'opcional', 'foto'), encuadre: c('', 'opcional', 'encuadre') },
  contacto: { whatsapp: c('000 000 000', 'opcional', 'telefono'), telefono: c('000 000 000', 'opcional', 'telefono'), correo: c('correo@empresa.es', 'falta', 'correo'), direccion: c(''), mensaje: c('') },
  confianza: c('Algo cierto que dé confianza', 'opcional', 'lista'),
  zonas: c('Zona', 'falta', 'lista'),
  horario: { dias: c('', 'opcional', 'lista'), franjas: [{ nombre: c('Franja', 'falta'), desde: c('0', 'falta', 'hora'), hasta: c('0', 'falta', 'hora'), dias: c('', 'opcional', 'lista') }], festivos: c('', 'opcional', 'lista') },
  servicios: [{ nombre: c('Nombre del servicio', 'falta'), texto: c('Una frase que explique qué incluye.'), foto: c('Foto del servicio', 'opcional', 'foto') }],
  precios: {
    porHora: [{ nombre: c('Tipo', 'falta'), precio: c('00', 'falta', 'numero'), minimo: c('2', 'falta', 'numero'), maximo: c('6', 'falta', 'numero') }],
    frecuencias: c('Frecuencia', 'opcional', 'lista'),
    fijos: [{ nombre: c('Otro servicio', 'falta'), precio: c('00', 'falta', 'numero'), desde: c('', 'opcional', 'si'), nota: c('De qué depende') }],
    condiciones: c('Condición', 'opcional', 'lista'),
  },
  trabajos: [{ lugar: c('Estancia', 'falta'), titulo: c('Título del trabajo', 'falta'), texto: c('Qué se hizo, en una línea'), foto: c('Foto de un trabajo', 'falta', 'foto'), video: c('', 'opcional', 'video') }],
  resenas: [{ nombre: c('Nombre del cliente', 'falta'), estrellas: c('', 'falta', 'estrellas'), texto: c('Aquí va la reseña, copiada tal cual de Google.', 'falta'), fecha: c('Mes y año', 'opcional', 'fecha'), enlace: c('', 'opcional', 'enlace') }],
  google: { ficha: c('', 'opcional', 'enlace'), escribir: c('', 'opcional', 'enlace') },
  equipo: [{ nombre: c('Nombre', 'falta'), puesto: c('Qué hace'), foto: c('Foto', 'opcional', 'foto') }],
  preguntas: [{ pregunta: c('¿Pregunta que os hacen mucho?', 'falta'), respuesta: c('La respuesta, en una o dos frases.', 'falta') }],
  redes: { instagram: c('', 'opcional', 'enlace'), facebook: c('', 'opcional', 'enlace'), tiktok: c('', 'opcional', 'enlace') },
  web: { dominio: c('', 'falta', 'enlace'), saleEnGoogle: c('', 'opcional', 'si') },
  fiscal: { titular: c('Titular', 'falta'), nif: c('NIF', 'falta'), domicilio: c('Domicilio', 'falta'), registro: c('') },
  legal: { alojamiento: c('Empresa de alojamiento', 'falta'), revisado: c('', 'opcional', 'si') },
  pasos: [{ cuando: c('Cuándo'), titulo: c('Paso', 'falta'), texto: c('Qué pasa en este paso.'), foto: c('Foto del paso', 'opcional', 'foto') }],
  textos: {
    boton: c(''), pasos: c('', 'opcional', 'lineas'), pasosNota: c(''), trabajos: c('', 'opcional', 'lineas'), trabajosNota: c(''), precios: c('', 'opcional', 'lineas'), preciosNota: c(''),
    dudas: c('', 'opcional', 'lineas'), dudasNota: c(''), resenas: c('', 'opcional', 'lineas'), resenasFoto: c('', 'opcional', 'foto'), equipo: c('', 'opcional', 'lineas'), zonas: c('', 'opcional', 'lineas'), contacto: c('', 'opcional', 'lineas'), contactoNota: c(''),
  },
};

// Cuántos huecos se enseñan en la plantilla cuando una lista está vacía
export const HUECOS = { confianza: 3, zonas: 5, 'horario.franjas': 3, servicios: 4, 'precios.porHora': 3, 'precios.fijos': 2, 'precios.frecuencias': 3, 'precios.condiciones': 2, trabajos: 6, resenas: 4, equipo: 3, preguntas: 4 };

export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const vacio = v => v == null || v === '' || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && v.every(vacio));
export const esCampo = e => e && typeof e.tipo === 'string' && 'hueco' in e;
// Los valores que ya vienen puestos en una ficha en blanco no cuentan como rellenar
const RELLENO = { minimo: 1, maximo: 1, desde: 1 };
export const fichaVacia = (o, ruta) => Object.entries(o).every(([k, v]) => vacio(v) || (ruta.startsWith('precios') && RELLENO[k]));

// Hueco visible de la plantilla: se comporta como texto y quien pinta sabe distinguirlo
export class Hueco { constructor(t) { this.t = t; } toString() { return this.t; } }

const limpia = v => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : v);

/** Devuelve una copia de los datos lista para pintar: sin fichas vacías y, en plantilla, con huecos. */
export function preparar(datos, modo, base) {
  const P = modo === 'plantilla';
  const h = campo => (P && campo.hueco ? new Hueco(campo.hueco) : campo.tipo === 'lista' || campo.tipo === 'lineas' ? [] : '');
  const ir = (esq, val, ruta) => {
    if (esCampo(esq)) {
      if (esq.tipo === 'lista' || esq.tipo === 'lineas') {
        const l = (Array.isArray(val) ? val : vacio(val) ? [] : [val]).filter(x => !vacio(x)).map(limpia);
        if (l.length || !P || !esq.hueco) return l;
        return Array.from({ length: HUECOS[ruta] ?? 1 }, () => new Hueco(esq.hueco));
      }
      return vacio(val) ? h(esq) : limpia(val);
    }
    if (Array.isArray(esq)) {
      let l = (Array.isArray(val) ? val : []).filter(o => o && typeof o === 'object' && !fichaVacia(o, ruta));
      if (!l.length && P) l = Array.from({ length: HUECOS[ruta] ?? 1 }, () => ({}));
      return l.map(o => ir(esq[0], o, ruta));
    }
    return Object.fromEntries(Object.entries(esq).map(([k, e]) => [k, ir(e, val?.[k], ruta ? `${ruta}.${k}` : k)]));
  };
  // Un título en blanco vuelve al de siempre; una nota o una foto en blanco, no sale
  const textos = { ...base.textos, ...datos.textos };
  for (const k in textos) if (vacio(textos[k]) && !/Nota$|Foto$/.test(k)) textos[k] = base.textos[k];
  const D = ir(CAMPOS, { ...datos, textos }, '');
  if (P) {
    if (!D.horario.dias.length) D.horario.dias = DIAS.slice(1, 6);
    // dos pestañas de ejemplo para que se vea que los trabajos se agrupan
    if (D.trabajos.every(t => t.lugar instanceof Hueco)) D.trabajos.forEach((t, i) => { t.lugar = new Hueco(`Estancia ${1 + Math.floor(i / 3)}`); });
  }
  return D;
}
