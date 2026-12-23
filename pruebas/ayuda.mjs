import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';

/** Un negocio ficticio completo, con fotos propias, para probar la web definitiva. */
export function negocio(cambios = {}) {
  return {
    modo: 'definitiva', marca: { nombre: 'Rocío Limpiezas', logo: '' },
    portada: { frase: ['Tú vuelves a casa.', 'Ya está limpia.'], subtitulo: 'Limpieza de casas en Villaprueba.', foto: 'a.jpg', encuadre: '50% 50%' },
    contacto: { whatsapp: '612 345 678', telefono: '912 345 678', correo: 'hola@rociolimpiezas.es', direccion: '', mensaje: 'Hola.' },
    zonas: ['Villaprueba', 'Aldeaprueba'],
    horario: { dias: ['lunes', 'miércoles', 'sábado'], franjas: [{ nombre: 'Mañana', desde: '9:30', hasta: '14', dias: [] }, { nombre: 'Tarde', desde: '16', hasta: '20', dias: ['lunes', 'miércoles'] }], festivos: ['15-5'] },
    servicios: [{ nombre: 'Pisos', texto: 'Semanal o suelto.', foto: 'a.jpg' }],
    precios: { porHora: [{ nombre: 'Piso', precio: '14,50', minimo: '2', maximo: '5' }, { nombre: 'Oficina', precio: '18', minimo: '4', maximo: '8' }], frecuencias: [], fijos: [], condiciones: ['IVA incluido'] },
    trabajos: [{ lugar: 'Cocinas', titulo: 'Cocina', texto: '', foto: 'a.jpg', video: '' }],
    resenas: [{ nombre: 'Cliente Real', estrellas: '4', texto: 'Muy bien todo.', fecha: '2026-05', enlace: 'https://maps.app.goo.gl/abc' }],
    google: { ficha: 'https://maps.app.goo.gl/abc', escribir: 'https://g.page/r/abc/review' }, equipo: [],
    preguntas: [{ pregunta: '¿Vais en agosto?', respuesta: 'Sí.' }], redes: { instagram: '', facebook: '', tiktok: '' },
    web: { dominio: 'https://www.rociolimpiezas.es', saleEnGoogle: true },
    fiscal: { titular: 'Rocío Prueba Prueba', nif: '12345678Z', domicilio: 'Calle Falsa 1, Villaprueba', registro: '' },
    legal: { alojamiento: 'Alojamiento Real, S. L.', revisado: true },
    ...cambios,
  };
}
export async function carpetaFotos() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'fotos-'));
  await sharp({ create: { width: 1200, height: 800, channels: 3, background: '#7a9' } }).jpeg().withMetadata({ orientation: 6 }).withExif({ IFD0: { Copyright: 'ubicacion-secreta' } }).toFile(path.join(d, 'a.jpg'));
  return d;
}
export const largo = 'Limpiezas Integrales Hermanas Fernández-Villaverde y Asociadas';
export const EXTREMOS = {
  minimo: { portada: { frase: ['Tú vuelves a casa.', 'Ya está limpia.'], subtitulo: 'Limpieza de casas en Villaprueba.', foto: '', encuadre: '' }, contacto: { whatsapp: '', telefono: '912 345 678', correo: 'a@rocio.es', direccion: '', mensaje: '' }, zonas: ['Villaprueba'], horario: { dias: [], franjas: [], festivos: [] }, servicios: [{ nombre: 'Casas', texto: '', foto: '' }], precios: { porHora: [], fijos: [], condiciones: [] }, trabajos: [], resenas: [], google: {}, preguntas: [], pasos: [] },
  enorme: {
    marca: { nombre: largo, logo: '' }, zonas: Array.from({ length: 24 }, (_, i) => `Municipio de Santa María ${i + 1}`),
    contacto: { whatsapp: '+34 612 345 678', telefono: '+34 912 345 678', correo: 'administracion.presupuestos@limpiezasfernandezvillaverdeyasociadas.es', direccion: 'Avenida de la Constitución de 1978, número 123, bajo izquierda, 28000 Villaprueba de los Infantes', mensaje: 'Hola, os escribo desde la web.' },
    horario: { dias: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], franjas: ['Primera hora', 'Mañana', 'Mediodía', 'Tarde', 'Última hora'].map((nombre, i) => ({ nombre, desde: String(7 + i * 3), hasta: String(10 + i * 3), dias: [] })), festivos: [] },
    servicios: Array.from({ length: 12 }, (_, i) => ({ nombre: ['Comunidades de propietarios', 'Casas', 'Desinfecciones'][i % 3] + ' ' + (i + 1), texto: 'Una descripción bastante más larga de lo normal, con todo lo que incluye y lo que no incluye este servicio.', foto: i % 2 ? '' : 'a.jpg' })),
    precios: { porHora: ['Casa', 'Oficina', 'Portal', 'Comunidad de propietarios', 'Nave'].map((nombre, i) => ({ nombre, precio: String(14.5 + i), minimo: '1', maximo: '12' })), frecuencias: ['Una vez', 'Todos los días laborables', 'Cada semana', 'Cada quince días', 'Una vez al mes'], fijos: Array.from({ length: 9 }, (_, i) => ({ nombre: 'Limpieza de cristales de escaparate ' + (i + 1), precio: '1250,50', desde: true, nota: 'Según metros, altura y estado' })), condiciones: ['IVA incluido', 'Productos incluidos', 'Desplazamiento incluido en toda la zona', 'Mínimo de dos horas'] },
    trabajos: Array.from({ length: 40 }, (_, i) => ({ lugar: ['Cocinas', 'Baños', 'Salones', 'Dormitorios', 'Oficinas', 'Portales y escaleras', 'Garajes', 'Terrazas'][i % 8], titulo: 'Trabajo con un título largo ' + i, texto: 'Campana, azulejos, encimera, muebles por dentro y por fuera y suelo', foto: 'a.jpg', video: '' })),
    resenas: Array.from({ length: 20 }, (_, i) => ({ nombre: 'María del Carmen Rodríguez de la Fuente', estrellas: String(1 + i % 5), texto: i % 3 ? 'Bien.' : 'Una reseña muy larga. '.repeat(40), fecha: '2026-05-03', enlace: 'https://maps.app.goo.gl/abc' })),
    equipo: Array.from({ length: 7 }, (_, i) => ({ nombre: 'Persona con Nombre Largo ' + i, puesto: 'Limpieza de casas', foto: i % 2 ? '' : 'a.jpg' })),
    preguntas: Array.from({ length: 14 }, (_, i) => ({ pregunta: `¿Una pregunta larga de verdad, de las que ocupan dos líneas, número ${i}?`, respuesta: 'Una respuesta larga. '.repeat(8) })),
    redes: { instagram: 'https://www.instagram.com/x', facebook: 'https://www.facebook.com/x', tiktok: 'https://www.tiktok.com/@x' },
  },
};
