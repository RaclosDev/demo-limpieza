// Dice qué falta por rellenar y qué está mal en datos.js. Uso: npm run comprobar
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { CAMPOS, DIAS, vacio, esCampo, fichaVacia } from './esquema.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const NOMBRES = {
  'marca.nombre': 'Nombre de la empresa', 'portada.subtitulo': 'Frase de qué limpiáis y dónde', 'portada.foto': 'Foto de portada', 'marca.logo': 'Logo',
  'contacto.whatsapp': 'Número de WhatsApp', 'contacto.telefono': 'Teléfono', 'contacto.correo': 'Correo (la ley obliga a ponerlo en el aviso legal)', 'contacto.direccion': 'Dirección del local', confianza: 'Frases de confianza', zonas: 'Zonas de trabajo',
  'horario.dias': 'Días de trabajo', 'horario.franjas': 'Horario', servicios: 'Servicios', 'precios.porHora': 'Precio por hora (calculadora)', 'precios.fijos': 'Otros precios', 'precios.frecuencias': 'Cada cuánto se limpia', 'precios.condiciones': 'Condiciones de los precios',
  trabajos: 'Fotos de trabajos', resenas: 'Reseñas', 'google.ficha': 'Enlace a la ficha de Google', 'google.escribir': 'Enlace para dejar reseña', equipo: 'Equipo', preguntas: 'Preguntas frecuentes',
  'web.dominio': 'Dirección de la web', 'fiscal.titular': 'Titular del negocio', 'fiscal.nif': 'NIF', 'fiscal.domicilio': 'Domicilio fiscal', 'legal.alojamiento': 'Empresa de alojamiento',
};
const BLOQUES = ['portada.foto', 'marca.logo', 'confianza', 'horario.dias', 'horario.franjas', 'precios.porHora', 'precios.frecuencias', 'precios.fijos', 'precios.condiciones', 'trabajos', 'resenas', 'google.ficha', 'google.escribir', 'equipo', 'preguntas'];
const lee = (o, r) => r.split('.').reduce((x, k) => x?.[k], o);
const cifras = s => String(s).replace(/\D/g, '');
const huella = f => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');

export const numero = v => { let t = String(v).replace(/\s|€/g, ''); if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replace(/\./g, ''); return /^\d+([.,]\d{1,2})?$/.test(t) ? Number(t.replace(',', '.')) : NaN; };
export const hora = v => { const m = /^(\d{1,2})(?:[:.](\d{2}))?$/.exec(String(v).trim()); return m && +m[1] <= 24 && +(m[2] ?? 0) < 60 && !(+m[1] === 24 && +(m[2] ?? 0)) ? +m[1] + (m[2] ? m[2] / 60 : 0) : NaN; };
/** 612 345 678 → 34612345678. Vacío si no parece un teléfono. */
export const telefono = v => { const t = String(v).trim(), n = cifras(t); if (/[^\d\s+().-]/.test(t)) return ''; if (/^(\+|00)/.test(t)) { const i = t.startsWith('+') ? n : n.slice(2); return (i.startsWith('34') ? /^34[6-9]\d{8}$/.test(i) : i.length >= 9 && i.length <= 15) ? i : ''; } return /^[6-9]\d{8}$/.test(n) ? '34' + n : ''; };
export const fecha = v => { const m = /^(20\d\d)-(\d{1,2})(?:-(\d{1,2}))?$/.exec(String(v).trim()); return m && +m[2] >= 1 && +m[2] <= 12 && (!m[3] || (+m[3] >= 1 && +m[3] <= 31)) ? new Date(Date.UTC(+m[1], m[2] - 1, +(m[3] ?? 1))) : null; };
export const nifOk = v => {
  const t = String(v).toUpperCase().replace(/[\s.-]/g, '');
  let m = /^([XYZ]?)(\d{7,8})([A-Z])$/.exec(t);
  if (m) { const n = Number((m[1] ? 'XYZ'.indexOf(m[1]) : '') + m[2]); return n > 0 && (m[1] + m[2]).length === 8 && 'TRWAGMYFPDXBNJZSQVHLCKE'[n % 23] === m[3]; }
  m = /^([ABCDEFGHJNPQRSUVW])(\d{7})([0-9A-J])$/.exec(t); if (!m) return false;
  const s = [...m[2]].reduce((a, d, i) => { const x = i % 2 ? +d : +d * 2; return a + (x > 9 ? x - 9 : x); }, 0), k = (10 - s % 10) % 10;
  return m[3] === String(k) || m[3] === 'JABCDEFGHI'[k];
};
export const enlaceOk = v => { try { const u = new URL(v); return u.protocol === 'https:' && u.hostname.includes('.'); } catch { return false; } };

const parecido = (k, lista) => {
  const d = (a, b) => { const m = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return m[a.length][b.length]; };
  const [x] = lista.map(l => [d(k.toLowerCase(), l.toLowerCase()), l]).sort((a, b) => a[0] - b[0]); return x && x[0] <= 3 ? ` ¿Querías poner «${x[1]}»?` : '';
};

/** Revisa los datos. `ejemplo` sirve para detectar restos de la demostración. */
export function comprobar(D, { fotos = path.join(RAIZ, 'fotos'), ejemplo = null, fotosEjemplo = path.join(RAIZ, 'ejemplo/fotos') } = {}) {
  const falta = [], mal = [], opcional = [], aviso = [];
  const deEjemplo = new Set();
  const FRASES = new Set();
  if (ejemplo) {
    const recoge = v => { if (typeof v === 'string') { if (v.trim().length > 24) FRASES.add(v.trim().toLowerCase()); } else if (v && typeof v === 'object') Object.values(v).forEach(recoge); };
    for (const k of ['resenas', 'preguntas', 'fiscal', 'legal', 'portada', 'web']) recoge(ejemplo[k]); ejemplo.preguntas.forEach(q => FRASES.delete(q.pregunta.trim().toLowerCase())); // cualquiera puede hacer la misma pregunta
    FRASES.add(ejemplo.marca.nombre.toLowerCase()); FRASES.add(ejemplo.contacto.correo.toLowerCase());
    if (fs.existsSync(fotosEjemplo)) fs.readdirSync(fotosEjemplo).forEach(f => deEjemplo.add(huella(path.join(fotosEjemplo, f))));
  }
  const valor = (campo, v, ruta) => {
    if (typeof v === 'string' && FRASES.has(v.trim().toLowerCase())) mal.push(`${ruta}: «${v}» es un dato del ejemplo. Pon el de verdad.`);
    if (typeof v === 'string' && /^(x{3,}|\?+|pendiente|por rellenar|lorem ipsum.*|tbd|todo)$/i.test(v.trim())) mal.push(`${ruta}: «${v}» parece un hueco sin rellenar.`);
    if (campo.tipo !== 'si' && !['string', 'number'].includes(typeof v)) return mal.push(`${ruta}: tiene que ser un texto entre comillas.`);
    const t = String(v).trim();
    switch (campo.tipo) {
      case 'telefono': { const n = telefono(t); if (!n) mal.push(`${ruta}: «${t}» no parece un teléfono. Ejemplo: '612 345 678'.`); else if (/(\d)\1{5}/.test(n)) mal.push(`${ruta}: «${t}» es un número de prueba.`); break; }
      case 'correo': if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(t)) mal.push(`${ruta}: «${t}» no parece un correo.`); else if (/@(ejemplo|example|empresa)\./i.test(t)) mal.push(`${ruta}: «${t}» es un correo de prueba.`); break;
      case 'enlace': if (!enlaceOk(t)) mal.push(`${ruta}: «${t}» tiene que ser el enlace completo, con https:// delante.`); break;
      case 'numero': if (!(numero(t) > 0)) mal.push(`${ruta}: «${t}» tiene que ser un número mayor que cero, sin letras.`); break;
      case 'estrellas': if (!/^[1-5]$/.test(t)) mal.push(`${ruta}: «${t}» tiene que ser un número entero del 1 al 5.`); break;
      case 'hora': if (Number.isNaN(hora(t))) mal.push(`${ruta}: «${t}» no es una hora. Ejemplos: '9' o '9:30'.`); break;
      case 'fecha': if (!fecha(t)) mal.push(`${ruta}: «${t}» no es una fecha. Escribe año y mes: '2026-11'.`); else if (fecha(t) > Date.now()) mal.push(`${ruta}: «${t}» está en el futuro.`); break;
      case 'encuadre': if (!/^(100|\d{1,2})%\s+(100|\d{1,2})%$/.test(t)) mal.push(`${ruta}: «${t}» se escribe con dos porcentajes: '0% 50%' izquierda, '50% 50%' centro, '100% 50%' derecha.`); break;
      case 'si': if (typeof v !== 'boolean') mal.push(`${ruta}: escribe true o false, sin comillas.`); break;
      case 'foto': case 'video': {
        const f = path.resolve(fotos, t);
        if (!f.startsWith(path.resolve(fotos) + path.sep)) { mal.push(`${ruta}: escribe solo el nombre del archivo, sin carpeta ni enlace.`); break; }
        const ext = path.extname(t).toLowerCase(), ok = campo.tipo === 'video' ? ['.mp4', '.webm'] : ['.jpg', '.jpeg', '.png', '.webp', '.avif', ...(ruta === 'marca.logo' ? ['.svg'] : [])];
        if (!ok.includes(ext)) mal.push(`${ruta}: «${t}» tiene que ser ${ok.join(', ')}.${ext === '.heic' ? ' Las fotos .heic del iPhone hay que guardarlas antes como .jpg.' : ''}`);
        else if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { mal.push(`${ruta}: no encuentro «${t}» en la carpeta fotos.`); break; }
        else if (deEjemplo.has(huella(f))) mal.push(`${ruta}: «${t}» es una foto del ejemplo. Pon una vuestra.`);
        if (campo.tipo === 'video' && ok.includes(ext) && fs.statSync(f).size > 12e6) mal.push(`${ruta}: «${t}» pesa ${Math.round(fs.statSync(f).size / 1e6)} MB. Déjalo por debajo de 12 MB.`);
      }
    }
  };
  const ir = (esq, val, ruta, dentro) => {
    if (esCampo(esq)) {
      if (esq.tipo === 'lista' || esq.tipo === 'lineas') {
        if (!vacio(val) && !Array.isArray(val)) return mal.push(`${ruta}: tiene que ir entre corchetes: ['uno', 'dos'].`);
        if (vacio(val)) { if (esq.nivel === 'falta') falta.push(ruta); return; }
        val.filter(x => !vacio(x)).forEach((x, i) => valor({ tipo: 'texto' }, x, `${ruta} (${i + 1})`)); return;
      }
      if (vacio(val)) { if (esq.nivel === 'falta') falta.push(dentro ? `${ruta}` : ruta); return; }
      return valor(esq, val, ruta);
    }
    if (Array.isArray(esq)) {
      if (val != null && !Array.isArray(val)) return mal.push(`${ruta}: tiene que ser una lista entre corchetes [ ].`);
      const l = (val ?? []);
      l.forEach((o, i) => { if (!o || typeof o !== 'object') return mal.push(`${ruta} (${i + 1}): tiene que ir entre llaves { }.`); if (!fichaVacia(o, ruta)) ir(esq[0], o, `${ruta} (${i + 1})`, true); });
      return;
    }
    if (val != null && (typeof val !== 'object' || Array.isArray(val))) return mal.push(`${ruta}: tiene que ir entre llaves { }.`);
    for (const k of Object.keys(val ?? {})) if (!(k in esq) && !(ruta === '' && k === 'modo')) mal.push(`${ruta ? ruta + '.' : ''}${k}: no conozco ese campo.${parecido(k, Object.keys(esq))}`);
    for (const [k, e] of Object.entries(esq)) ir(e, val?.[k], ruta ? `${ruta}.${k}` : k, dentro);
  };
  ir(CAMPOS, D, '');

  const lista = x => (Array.isArray(x) ? x : []);
  if (vacio(D.contacto?.whatsapp) && vacio(D.contacto?.telefono)) falta.push('contacto.whatsapp o contacto.telefono (al menos uno)');
  if (!lista(D.servicios).some(s => s && !fichaVacia(s, 'servicios'))) falta.push('servicios');
  const abiertos = lista(D.horario?.dias).map(d => String(d).toLowerCase());
  const dias = (l, ruta) => lista(l).filter(d => !vacio(d)).forEach(d => { if (!DIAS.includes(String(d).toLowerCase())) mal.push(`${ruta}: «${d}» no es un día.${parecido(String(d), DIAS)}`); });
  dias(D.horario?.dias, 'horario.dias');
  const franjas = lista(D.horario?.franjas).filter(f => f && !vacio(f.nombre));
  franjas.forEach((f, i) => { dias(f.dias, `horario.franjas (${i + 1}).dias`); lista(f.dias).filter(d => DIAS.includes(String(d).toLowerCase()) && !abiertos.includes(String(d).toLowerCase())).forEach(d => mal.push(`horario.franjas (${i + 1}).dias: «${d}» no está en horario.dias.`)); });
  if (franjas.length) abiertos.filter(d => DIAS.includes(d) && !franjas.some(f => vacio(f.dias) || lista(f.dias).some(x => String(x).toLowerCase() === d))).forEach(d => mal.push(`horario: el ${d} se trabaja, pero ninguna franja lo incluye.`));
  (Array.isArray(D.horario?.festivos) ? D.horario.festivos : []).forEach(d => { const m = /^(\d{1,2})-(\d{1,2})$/.exec(d); if (!m || new Date(2024, m[2] - 1, +m[1]).getMonth() !== m[2] - 1 || +m[1] < 1) mal.push(`horario.festivos: «${d}» tiene que ser día-mes, como '15-5'.`); });
  lista(D.horario?.franjas).forEach((f, i) => { const a = hora(f?.desde), z = hora(f?.hasta); if (f && a >= z && !(a >= 18 && z <= 12)) // de noche puede acabar al día siguiente
      mal.push(`horario.franjas (${i + 1}): empieza a las ${f.desde} y acaba a las ${f.hasta}.`); });
  lista(D.precios?.porHora).forEach((p, i) => { if (p && numero(p.maximo) > 12) mal.push(`precios.porHora (${i + 1}): la calculadora llega hasta 12 horas.`); if (p && !vacio(p.nombre) && numero(p.minimo) > numero(p.maximo)) mal.push(`precios.porHora (${i + 1}): el mínimo de horas es mayor que el máximo.`); if (p && [p.minimo, p.maximo].some(x => !vacio(x) && !Number.isInteger(numero(x)))) mal.push(`precios.porHora (${i + 1}): el mínimo y el máximo son horas enteras.`); });
  if (!vacio(D.fiscal?.nif) && !nifOk(D.fiscal.nif)) mal.push(`fiscal.nif: «${D.fiscal.nif}» no es un NIF correcto.`);
  // Cosas rellenadas que no se van a ver
  const lleno = x => lista(x).some(o => (typeof o === 'object' ? !fichaVacia(o, 'precios') : !vacio(o))), pr = D.precios ?? {};
  if (lleno(pr.frecuencias) && !lleno(pr.porHora)) aviso.push('precios.frecuencias no sale: necesita algún precio por hora.');
  else if (lista(pr.frecuencias).filter(x => !vacio(x)).length === 1) aviso.push('precios.frecuencias no sale: con una sola no hay nada que elegir.');
  if (lleno(pr.condiciones) && !lleno(pr.porHora) && !lleno(pr.fijos)) aviso.push('precios.condiciones no sale: no hay ningún precio.');
  if ((!vacio(D.google?.ficha) || !vacio(D.google?.escribir)) && !lista(D.resenas).some(r => r && !fichaVacia(r, 'resenas'))) aviso.push('Los enlaces de google no salen: necesitan al menos una reseña en resenas.');
  if (franjas.length && !abiertos.length) aviso.push('horario.franjas no sale: faltan los días en horario.dias.');
  const sv = lista(D.servicios).filter(x => x && !vacio(x.nombre)), sinFoto = sv.filter(x => vacio(x.foto));
  if (sinFoto.length && sinFoto.length < sv.length) aviso.push(`Hay servicios con foto y otros sin ella (${sinFoto.map(x => x.nombre).join(', ')}). Queda mejor si todos la llevan.`);
  if (D.legal?.revisado !== true) falta.push('legal.revisado (alguien tiene que leer los textos legales y ponerlo en true)');
  BLOQUES.forEach(r => { const v = lee(D, r); if (vacio(v) || (Array.isArray(v) && typeof v[0] === 'object' && v.every(o => fichaVacia(o, r)))) opcional.push(r); });
  if (lista(D.confianza).length > 4) mal.push('confianza: como mucho 4 frases.');
  if (lista(D.confianza).some(x => !vacio(x))) aviso.push('Las frases de «confianza» tienen que ser ciertas y poder demostrarse: decir algo falso es publicidad engañosa.');
  if (D.web?.saleEnGoogle !== true) aviso.push('La web lleva la etiqueta que impide que salga en Google. Al publicarla de verdad, pon web.saleEnGoogle en true.');
  if (lista(D.precios?.porHora).some(p => p && !vacio(p.precio)) && !lista(D.precios?.condiciones).some(x => /^iva incluido/i.test(String(x).trim()))) aviso.push("Hay precios y ninguna condición dice 'IVA incluido'. A particulares hay que darlos con el IVA dentro: súmalo y ponlo en precios.condiciones.");
  return { falta, mal, opcional, aviso, lista: !falta.length && !mal.length };
}

const MINIMOS = { 'portada.foto': 1600, 'textos.resenasFoto': 1200, servicios: 800, pasos: 800, trabajos: 900, equipo: 500 };
/** Abre las fotos de verdad: avisa de las dañadas y de las demasiado pequeñas. */
export async function comprobarFotos(D, r, fotos = path.join(RAIZ, 'fotos')) {
  const { default: sharp } = await import('sharp');
  const l = x => (Array.isArray(x) ? x : []);
  const todas = [['marca.logo', D.marca?.logo], ['portada.foto', D.portada?.foto], ['textos.resenasFoto', D.textos?.resenasFoto], ...['servicios', 'pasos', 'trabajos', 'equipo'].flatMap(k => l(D[k]).map((o, i) => [`${k} (${i + 1}).foto`, o?.foto]))];
  for (const [ruta, n] of todas) {
    if (typeof n !== 'string' || vacio(n) || r.mal.some(m => m.startsWith(ruta + ':'))) continue;
    try {
      const m = await sharp(path.join(fotos, n.trim())).metadata(); await sharp(path.join(fotos, n.trim())).resize(16).toBuffer();
      const pide = MINIMOS[ruta] ?? MINIMOS[ruta.split(' ')[0]], lado = ruta === 'portada.foto' ? ((m.orientation ?? 1) >= 5 ? m.height : m.width) : Math.max(m.width, m.height);
      if (pide && lado < pide) r.aviso.push(`${ruta}: «${n}» es pequeña (${m.width} × ${m.height}) y se verá borrosa. Busca una de al menos ${pide} de ${ruta === 'portada.foto' ? 'ancho' : 'lado largo'}.`);
    } catch { r.mal.push(`${ruta}: «${n}» no se puede abrir. Está dañada o no es una foto de verdad; vuelve a guardarla como .jpg.`); }
  }
  r.lista = !r.falta.length && !r.mal.length;
  return r;
}
export const nombre = r => (NOMBRES[r] ? `${NOMBRES[r]}  →  ${r}` : r);

export async function cargar(que) {
  const f = que === 'ejemplo' ? 'ejemplo/datos.js' : process.env.DATOS || 'datos.js';
  const ruta = path.resolve(RAIZ, f);
  try { return (await import(`${pathToFileURL(ruta)}?v=${fs.statSync(ruta).mtimeMs}`)).default; }
  catch (e) {
    if (e instanceof SyntaxError) {
      const { spawnSync } = await import('node:child_process');
      const linea = /:(\d+)\r?\n/.exec(spawnSync(process.execPath, ['--check', ruta], { encoding: 'utf8' }).stderr)?.[1];
      throw new Error(`${f} tiene un error de escritura${linea ? ` en la línea ${linea} o en la de antes` : ''}. Suele ser una coma que falta al final o una comilla sin cerrar.`);
    }
    if (e instanceof ReferenceError) throw new Error(`${f}: falta poner comillas a ${/^\S+/.exec(e.message)[0]}. Escríbelo así: '${/^\S+/.exec(e.message)[0]}'.`);
    throw e;
  }
}

export function informe(r) {
  const s = [], bloque = (t, l, m) => l.length && s.push(`\n${t}`, ...l.map(x => `  ${m} ${x}`));
  bloque('HAY QUE CORREGIR', r.mal, '✗');
  bloque('FALTA PARA PODER PUBLICAR', r.falta.map(nombre), '○');
  bloque('VACÍO: su bloque no saldrá en la web', r.opcional.map(nombre), '·');
  bloque('TEN EN CUENTA', r.aviso, '!');
  s.push('', r.lista ? '✓ Lista para publicar como definitiva.' : `✗ Todavía no se puede publicar: ${r.mal.length} por corregir y ${r.falta.length} por rellenar.`);
  return s.join('\n');
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) {
  try {
    const D = await cargar();
    if (D.modo === 'ejemplo') { console.log('\ndatos.js está en modo «ejemplo»: enseña los datos inventados. Para la web de verdad, cambia modo a «definitiva».'); }
    const r = await comprobarFotos(D, comprobar(D, { fotos: process.env.FOTOS || undefined, ejemplo: await cargar('ejemplo') }), process.env.FOTOS || undefined);
    console.log(informe(r)); process.exitCode = r.lista && D.modo !== 'ejemplo' ? 0 : 1;
  } catch (e) { console.error('\n✗ ' + e.message); process.exitCode = 1; }
}
