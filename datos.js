// ───────────────────────────────────────────────────────────────
//  TODO LO DEL NEGOCIO SE CAMBIA AQUÍ. No hay que tocar nada más,
//  salvo dejar las fotos en la carpeta «fotos».
//
//  · Escribe siempre entre las comillas: 'así'. Si el texto lleva
//    un apóstrofo, usa comillas dobles: "L'Eixample".
//  · Lo que dejes vacío ('') no sale en la web definitiva.
//  · Para repetir un bloque { … } (un servicio, una reseña…),
//    cópialo entero, con su coma final, y pégalo debajo.
//  · Para ver la web:          npm run ver
//  · Para saber qué falta:     npm run comprobar
// ───────────────────────────────────────────────────────────────
export default {
  // EL INTERRUPTOR
  // 'plantilla'  → se ven los huecos de lo que falta por rellenar
  // 'ejemplo'    → se ve la demostración con datos inventados (no usa este archivo)
  // 'definitiva' → la web de verdad: lo vacío se oculta
  modo: 'plantilla',

  // 1 · LA MARCA
  marca: {
    nombre: '',
    logo: '', // opcional: 'logo.svg' o 'logo.png', en la carpeta fotos, claro sobre fondo oscuro
  },

  // 2 · LA PORTADA
  portada: {
    frase: ['Tú vuelves a casa.', 'Ya está limpia.'], // dos líneas cortas; puedes dejar estas
    subtitulo: '', // qué limpiáis y dónde: 'Limpieza de casas y oficinas en Tal Ciudad.'
    foto: '', // horizontal, 2000 × 1300 o más
    encuadre: '50% 50%', // qué parte se ve en el móvil: '0% 50%' izquierda, '100% 50%' derecha
  },

  // 2b · POR QUÉ FIARSE (opcional, hasta 4). Solo cosas ciertas que podáis demostrar si os lo piden:
  // ['Seguro de responsabilidad civil', 'Siempre la misma persona']
  confianza: [],

  // 3 · CONTACTO
  contacto: {
    whatsapp: '', // solo el número: '612 345 678'
    telefono: '', // para el botón de llamar. Puede ser el mismo número. Con uno de los dos basta
    correo: '',
    direccion: '', // opcional; vacío si no hay local que visitar
    mensaje: 'Hola, os escribo desde la web.', // con lo que empieza cada WhatsApp
  },

  // Barrios, pueblos o ciudades donde trabajáis, el principal primero: ['Ciudad', 'Pueblo de al lado']
  zonas: [],

  // 4 · HORARIO (de aquí salen los días y horas que se pueden pedir)
  horario: {
    dias: [], // ['lunes', 'martes', 'miércoles', 'jueves', 'viernes']
    franjas: [
      // { nombre: 'Mañana', desde: '9:30', hasta: '13', dias: [] },
      // Si una franja es solo de algunos días, dilo en dias: ['sábado']. Vacío vale para todos.
      // Un turno de noche se escribe tal cual: desde '22' hasta '6'
      { nombre: '', desde: '', hasta: '', dias: [] },
    ],
    festivos: [], // los de tu comunidad y tu municipio, día-mes: ['15-5', '9-11']. Los nacionales ya se quitan solos
  },

  // 5 · SERVICIOS
  servicios: [
    { nombre: '', texto: '', foto: '' }, // foto: 1300 × 1500 o más
  ],

  // 6 · PRECIOS (con IVA incluido)
  precios: {
    // Con precio por hora sale la calculadora. minimo y maximo son horas
    porHora: [
      { nombre: '', precio: '', minimo: '2', maximo: '6' }, // { nombre: 'Casa', precio: '16,50', … }
    ],
    // Si hay limpiezas periódicas, pon cuáles: ['Una vez', 'Semanal', 'Quincenal'].
    // No cambia el precio: solo llega escrito en el mensaje. Se marca la primera
    frecuencias: [],
    // Para lo que no va por horas. Con desde: true se lee «Desde 90 €»; con false, «90 €»
    fijos: [
      { nombre: '', precio: '', desde: true, nota: '' },
    ],
    condiciones: [], // frases cortas: ['IVA incluido', 'Productos incluidos']
  },

  // 7 · TRABAJOS TERMINADOS. Los que tengan el mismo «lugar» salen en la misma pestaña
  trabajos: [
    { lugar: '', titulo: '', texto: '', foto: '', video: '' }, // lugar: 'Cocinas'. video es opcional: 'cocina.mp4' (hace falta también la foto)
  ],

  // 8 · RESEÑAS. Copiadas tal cual de Google, sin retocar
  resenas: [
    { nombre: '', estrellas: '', texto: '', fecha: '', enlace: '' }, // estrellas: '5'. fecha: '2026-11'
  ],
  google: {
    ficha: '', // enlace para leer todas las reseñas
    escribir: '', // enlace para dejar una reseña
  },

  // 9 · EL EQUIPO (opcional)
  equipo: [
    { nombre: '', puesto: '', foto: '' }, // foto vertical, 720 × 900 o más
  ],

  // 10 · PREGUNTAS FRECUENTES
  preguntas: [
    { pregunta: '', respuesta: '' },
  ],

  // 11 · REDES (opcional, el enlace completo)
  redes: { instagram: '', facebook: '', tiktok: '' },

  // 12 · DIRECCIÓN DE LA WEB
  web: {
    dominio: '', // 'https://www.midominio.es'
    saleEnGoogle: false, // ponlo en true el día que se publique la definitiva
  },

  // 13 · DATOS LEGALES. Salen en el aviso legal y en la privacidad
  fiscal: {
    titular: '', // nombre y apellidos si es autónoma, o razón social
    nif: '',
    domicilio: '',
    registro: '', // solo si es una sociedad: datos del Registro Mercantil
  },
  legal: {
    alojamiento: '', // empresa donde se aloja la web: 'Cloudflare, Inc.'
    revisado: false, // true cuando alguien haya leído los textos legales y estén bien
  },

  // 14 · CÓMO SE TRABAJA. Textos neutros que valen casi siempre; cámbialos si no es así
  pasos: [
    { cuando: 'Antes', titulo: 'Nos cuentas', texto: 'Qué espacio es, cada cuánto y qué te preocupa más.', foto: '' },
    { cuando: 'Ese día', titulo: 'Limpiamos', texto: 'De arriba abajo y habitación por habitación.', foto: '' },
    { cuando: 'Al terminar', titulo: 'Lo revisas', texto: 'Miras cómo ha quedado y nos dices si falta algo.', foto: '' },
  ],

  // 15 · FRASES DE LA WEB. No hace falta tocarlas
  textos: {
    boton: 'Pedir presupuesto',
    pasos: ['La primera visita,', 'paso a paso.'],
    pasosNota: 'Para que sepas qué esperar desde el primer mensaje.',
    trabajos: ['Así lo dejamos.'],
    trabajosNota: 'Trabajos terminados, ordenados por estancia. Elige cuál quieres ver.',
    precios: ['Calcula', 'tu precio.'],
    preciosNota: 'Elige qué limpiamos y cuántas horas. El total sale al momento.',
    dudas: ['¿Alguna duda?', 'Pregunta.'],
    dudasNota: 'Toca una pregunta y te contestamos.',
    resenas: ['Reseñas de clientes'],
    resenasFoto: '', // foto de fondo, opcional
    equipo: ['Quién va a tu casa.'],
    zonas: ['Dónde trabajamos.'],
    contacto: ['¿Cuándo', 'te viene bien?'],
    contactoNota: 'Te contestamos para confirmar la hora.',
  },
};
