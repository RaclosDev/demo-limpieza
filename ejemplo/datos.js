// DATOS INVENTADOS para enseñar cómo queda la web. No son de ningún negocio.
// Esto solo se usa en modo 'ejemplo'. Los datos de verdad van en ../datos.js
import base from '../motor/base.mjs';
export default {
  ...base,
  modo: 'ejemplo',
  marca: { nombre: 'Tu empresa', logo: '' },
  portada: { frase: ['Tú vuelves a casa.', 'Ya está limpia.'], subtitulo: 'Limpieza de casas, oficinas y portales en tu zona.', foto: 'portada-comedor.jpg', encuadre: '63% 50%' },
  contacto: { whatsapp: '600 000 000', telefono: '600 000 000', correo: 'hola@ejemplo.es', direccion: '', mensaje: 'Hola, os escribo desde la web.' },
  confianza: ['Precio cerrado antes de empezar', 'Traemos los productos', 'Sin permanencia'],
  zonas: ['Centro', 'Ensanche', 'Barrio Norte', 'La Estación', 'Las Huertas', 'Pueblo de al lado'],
  horario: { dias: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'], franjas: [['Primera hora', '7', '9'], ['Mañana', '9', '13'], ['Mediodía', '13', '16'], ['Tarde', '16', '20']].map(([nombre, desde, hasta]) => ({ nombre, desde, hasta, dias: [] })), festivos: [] },
  servicios: [
    { nombre: 'Casas', texto: 'Cada semana, cada quince días o una limpieza a fondo.', foto: 'cocina-fregadero.jpg' },
    { nombre: 'Oficinas', texto: 'Antes de abrir o después de cerrar, sin molestar.', foto: 'oficina-zona-comun.jpg' },
    { nombre: 'Portales', texto: 'Escaleras, rellanos, ascensor y garaje.', foto: 'portal.jpg' },
    { nombre: 'Fin de obra', texto: 'Polvo, pintura y restos fuera. Lista para entrar.', foto: 'salon-obra.jpg' },
  ],
  precios: {
    porHora: [{ nombre: 'Casa', precio: '15', minimo: '2', maximo: '6' }, { nombre: 'Oficina', precio: '17', minimo: '2', maximo: '6' }, { nombre: 'Portal', precio: '16', minimo: '2', maximo: '6' }],
    frecuencias: ['Una vez', 'Semanal', 'Quincenal'],
    fijos: [{ nombre: 'Limpieza de fin de obra', precio: '180', desde: true, nota: 'Según metros y estado' }, { nombre: 'Cristales de un piso', precio: '45', desde: true, nota: 'Por dentro y por fuera' }],
    condiciones: ['IVA incluido', 'Productos incluidos'],
  },
  trabajos: [
    ['Cocinas', 'Cocina a fondo', 'Campana, azulejos y encimera', 'cocina-a-fondo'], ['Cocinas', 'Fregadero y grifería', 'Sin cal ni marcas de agua', 'cocina-fregadero'], ['Cocinas', 'Cocina familiar', 'Armarios por dentro y por fuera', 'cocina-familiar'], ['Cocinas', 'Cocina con office', 'Encimera, muebles y suelo', 'paso-cocina'], ['Cocinas', 'Encimera de piedra', 'Con producto específico', 'cocina-piedra'],
    ['Baños', 'Baño con mampara', 'Cristal, juntas y mueble', 'bano-mampara'], ['Baños', 'Baño con ventana', 'Azulejo, lavabo y espejo', 'bano-ventana'], ['Baños', 'Ducha de mármol', 'Con producto específico', 'bano-marmol'],
    ['Salones', 'Salón con ventanales', 'Cristales, persianas y sofás', 'salon-ventanales'], ['Salones', 'Rincón de lectura', 'Tapicería y suelo', 'salon-lectura'], ['Salones', 'Salón con plantas', 'Polvo, cristales y alfombra', 'salon-plantas'],
    ['Oficinas', 'Zona común', 'Suelo, mesas y cristaleras', 'oficina-zona-comun'], ['Oficinas', 'Oficina abierta', 'Puestos, suelos y papeleras', 'oficina-abierta'], ['Oficinas', 'Sala de espera', 'Sillas, plantas y suelo', 'oficina-espera'],
  ].map(([lugar, titulo, texto, foto]) => ({ lugar, titulo, texto, foto: foto + '.jpg', video: '' })),
  resenas: [
    ['Laura M.', '5', 'Llegas a casa y huele a limpio. La cocina no la veía así desde que nos mudamos.', '2026-11'],
    ['Javier R.', '5', 'Puntuales y muy cuidadosas con las cosas. Les dejé las llaves desde el segundo día.', '2026-10'],
    ['Marta G.', '5', 'Acabamos la reforma con polvo hasta en los cajones. En un día se podía vivir.', '2026-10'],
    ['Carlos P.', '4', 'Vienen antes de abrir y cuando llegamos está todo listo. Ni nos enteramos.', '2026-09'],
    ['Ana S.', '5', 'El portal ha cambiado por completo. Los vecinos lo comentan.', '2026-07'],
  ].map(([nombre, estrellas, texto, fecha]) => ({ nombre, estrellas, texto, fecha, enlace: '' })),
  google: { ficha: 'https://www.google.com/maps', escribir: 'https://www.google.com/maps' },
  equipo: [],
  preguntas: [
    { pregunta: '¿Tengo que estar en casa?', respuesta: 'Solo la primera vez, para enseñárnosla. Después, como prefieras.' },
    { pregunta: '¿Traéis los productos?', respuesta: 'Sí, todo. Si usas alguno en especial, déjalo a mano y usamos el tuyo.' },
    { pregunta: '¿Y si algo no queda bien?', respuesta: 'Nos escribes y volvemos a repasarlo.' },
    { pregunta: '¿Cómo se paga?', respuesta: 'Por Bizum, transferencia o en efectivo, como te venga mejor.' },
    { pregunta: '¿Limpiáis si hay mascotas?', respuesta: 'Claro. Cuéntanos cómo es y si le gustan las visitas.' },
  ],
  web: { dominio: 'https://raclosdev.github.io/demo-limpieza', saleEnGoogle: false },
  fiscal: { titular: 'Nombre y apellidos o razón social', nif: '00000000X', domicilio: 'Domicilio de ejemplo', registro: '' },
  legal: { alojamiento: 'Empresa de alojamiento de ejemplo', revisado: false },
  pasos: [
    { cuando: 'Antes', titulo: 'Nos cuentas', texto: 'Qué espacio es, cada cuánto y qué te preocupa más. Por WhatsApp vale.', foto: 'paso-cocina.jpg' },
    { cuando: 'Ese día', titulo: 'Limpiamos', texto: 'De arriba abajo y por habitaciones, para no dejarnos nada.', foto: 'paso-sofa.jpg' },
    { cuando: 'Al terminar', titulo: 'Lo revisas', texto: 'Damos una vuelta juntos. Si algo no está, se repasa.', foto: 'paso-dormitorio.jpg' },
  ],
  textos: { ...base.textos, resenasFoto: 'resenas-rincon.jpg' },
};
