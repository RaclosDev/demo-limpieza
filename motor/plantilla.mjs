// Pinta la página. Aquí no hay ningún dato del negocio: todos vienen de datos.js
import base from './base.mjs';
import { Hueco, DIAS } from './esquema.mjs';
import { numero, hora, telefono, fecha } from './comprobar.mjs';
import { FLECHA, ATRAS, TEL, CARTA, ESTRELLA, WHATSAPP } from './iconos.mjs';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Texto visible; en la plantilla, los huecos se reconocen a simple vista. */
export const t = v => (v instanceof Hueco ? `<span class="hueco">${esc(v)}</span>` : esc(v));
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
const hay = v => v instanceof Hueco || Boolean(v && String(v).trim());
const mayus = s => s && s[0].toUpperCase() + s.slice(1);
const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1);
export const euros = n => Number.isNaN(n) ? '00\u00a0€' : n.toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + '\u00a0€';

export function diasTexto(dias) {
  const orden = [1, 2, 3, 4, 5, 6, 0], n = orden.filter(d => dias.some(x => String(x).toLowerCase() === DIAS[d])), pos = n.map(d => orden.indexOf(d));
  if (!n.length) return '';
  if (n.length === 7) return 'Todos los días';
  if (n.length > 2 && pos.at(-1) - pos[0] === n.length - 1) return `${mayus(DIAS[n[0]])} a ${DIAS[n.at(-1)]}`;
  return mayus(lista(n.map(d => DIAS[d])));
}
const reloj = h => `${Math.floor(h)}${h % 1 ? ':' + String(Math.round(h % 1 * 60)).padStart(2, '0') : ''}`;
export const rango = p => { const a = Math.min(12, Math.max(1, numero(String(p.minimo)) || 2)); return [a, Math.min(12, Math.max(a, numero(String(p.maximo)) || a))]; };
const cuando = n => ({ mañana: 'por la mañana', mediodía: 'a mediodía', tarde: 'por la tarde', noche: 'por la noche', 'primera hora': 'a primera hora', 'última hora': 'a última hora' })[String(n).toLowerCase()] ?? `(${String(n).toLowerCase()})`;

export function contexto(D, modo, fotos, base = '') {
  const wa = telefono(D.contacto.whatsapp), tl = telefono(D.contacto.telefono), P = modo === 'plantilla', prueba = modo !== 'definitiva';
  const canal = wa || P ? 'whatsapp' : tl ? 'telefono' : 'correo';
  const saludo = String(D.contacto.mensaje || 'Hola, os escribo desde la web.');
  const destino = (c, msg) => ({ whatsapp: `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, telefono: `tel:+${tl}`, correo: `mailto:${D.contacto.correo}?subject=${encodeURIComponent('Consulta desde la web')}&body=${encodeURIComponent(msg)}` })[c];
  /** Atributos de un enlace de contacto. En plantilla y ejemplo no llama a nadie: enseña un aviso. */
  const enlace = (c, msg = saludo) => prueba
    ? `href="#contacto" data-aviso="${esc({ whatsapp: `Aquí se abrirá WhatsApp con: «${msg}»`, telefono: 'Aquí se llamará al teléfono de la empresa', correo: 'Aquí se abrirá un correo para la empresa' }[c])}"`
    : `href="${esc(destino(c, msg))}"${c === 'whatsapp' ? ' target="_blank" rel="noopener"' : ''}`;
  const externo = (url, aviso) => (prueba ? `href="#resenas" data-aviso="${esc(aviso)}"` : `href="${esc(url)}" target="_blank" rel="noopener"`);
  const icono = { whatsapp: `<b class="wa">${WHATSAPP}</b><span class="sr"> por WhatsApp</span>`, telefono: `<b>${TEL}</b><span class="sr"> por teléfono</span>`, correo: `<b>${CARTA}</b><span class="sr"> por correo</span>` };
  const boton = (texto, { clase = '', id = '', msg = `${saludo} Quería pedir presupuesto.` } = {}) => `<a class="btn${clase ? ' ' + clase : ''}"${id ? ` id="${id}"` : ' data-pide'} ${enlace(canal, msg)}><span>${esc(texto)}</span>${icono[canal]}</a>`;
  const foto = (v, op) => v instanceof Hueco ? `<div class="hfoto"><span>${esc(v)}</span></div>` : fotos.picture(v, { base, ...op, alt: esc(op.alt ?? '') });
  return { cita: canal !== 'telefono' && D.horario.dias.length > 0, D, modo, P, prueba, wa, tl, canal, saludo, enlace, externo, boton, foto, fotos, base, conTel: P || Boolean(tl) };
}

const titulo = (l, tag = 'h2', cls = 'lines') => `<${tag}${cls ? ` class="${cls}"` : ''}>${l.map((x, i) => `<span class="ln"${i ? ` style="--i:${i}"` : ''}><span>${esc(x)}</span></span>`).join(' ')}</${tag}>`;
const cabecera = (l, nota) => `<div class="hd">${titulo(l)}${hay(nota) ? `<p>${t(nota)}</p>` : ''}</div>`;
const mandos = (id, que) => `<div class="gn" data-mandos="${id}" hidden><span></span><div><button type="button" aria-label="${que} anterior">${ATRAS}</button><button type="button" aria-label="${que} siguiente">${FLECHA}</button></div></div>`;
export const marca = (C, clase = 'lg') => hay(C.D.marca.logo) ? `<img class="logo" src="${C.base}img/${C.logo}" alt="${esc(C.D.marca.nombre)}">` : `<span class="${clase}${[...String(C.D.marca.nombre)].length > 20 ? ' dos' : ''}">${t(C.D.marca.nombre)}</span>`;

/* ── Bloques ─────────────────────────────────────────── */
export const VAR_PORTADA = [{ media: '(max-width:56.24em)', ratio: .56, anchos: [420, 640, 860], sizes: '100vw' }, { ratio: 1.5, anchos: [1280, 1800, 2200], sizes: 'max(100vw,150vh)' }];
export const foco = s => { const m = /(\d+)%\s+(\d+)%/.exec(String(s)); return m ? [Math.min(+m[1], 100), Math.min(+m[2], 100)] : [50, 50]; };

function portada(C) {
  const { D } = C, f = D.portada.foto, dias = C.P && C.diasHueco ? t(new Hueco('Días de trabajo')) : esc(diasTexto(D.horario.dias)), z = D.zonas[0], p = D.precios.porHora.map(x => numero(String(x.precio))).filter(x => x > 0), iva = D.precios.condiciones.some(x => /iva incluido/i.test(x));
  const desde = C.P && !p.length ? t(new Hueco('Desde 00 €/h')) : p.length ? `<i>Desde ${euros(Math.min(...p))}/h</i>${iva ? ' <i>IVA incluido</i>' : ''}` : '';
  return `<section class="hero${hay(f) ? '' : ' sinfoto'}" id="inicio" aria-label="Inicio">${hay(f) ? `<div class="bg">${C.foto(f, { variantes: VAR_PORTADA, prioridad: true, foco: foco(D.portada.encuadre) })}</div>` : ''}
${titulo(D.portada.frase, 'h1', '')}<p class="s">${t(D.portada.subtitulo)}</p>
<div class="f"><p>${z || dias ? `<span>${[z && t(z), dias].filter(Boolean).map(x => `<i>${x}</i>`).join(' ')}</span>` : ''}${desde ? `<span>${desde}</span>` : ''}</p>${C.boton(D.textos.boton)}</div></section>`;
}

const cabecero = (C, menu) => `<header class="top">${marca(C)}<nav aria-label="Secciones">${menu}</nav>${C.conTel ? `<a class="ht" ${C.enlace('telefono')}>${t(C.D.contacto.telefono)}</a>` : ''}<button class="mn" id="abrir" type="button" aria-haspopup="dialog">Menú</button></header>`;

const confianza = C => C.D.confianza.length ? `<ul class="cf" aria-label="Por qué fiarte">${C.D.confianza.map(x => `<li>${t(x)}</li>`).join('')}</ul>` : '';

const pasos = C => C.D.pasos.length ? `<section class="w luz" id="visita">${cabecera(C.D.textos.pasos, C.D.textos.pasosNota)}
<ul class="st n${Math.min(C.D.pasos.length, 5)}">${C.D.pasos.map((p, i) => `<li${hay(p.foto) ? '' : ' class="sf"'}>${hay(p.foto) ? `<div class="im">${C.foto(p.foto, { variantes: [{ media: '(max-width:56.24em)', ratio: 1, anchos: [320, 640], sizes: '78vw' }, { ratio: 1.33, anchos: [700, 1200], sizes: '46vw' }] })}</div>` : `<div class="im num" aria-hidden="true">${i + 1}</div>`}<div class="t">${hay(p.cuando) ? `<small>${t(p.cuando)}</small>` : ''}<h3>${t(p.titulo)}</h3><p>${t(p.texto)}</p></div></li>`).join('')}</ul></section>` : '';

function servicios(C) {
  const l = C.D.servicios, con = l.filter(s => hay(s.foto)); if (!l.length) return '';
  const li = l.map((s, i) => { return `<li${i ? '' : ' class="on"'} data-f="${i}"><h3>${t(s.nombre)}</h3>${hay(s.texto) ? `<p>${t(s.texto)}</p>` : ''}</li>`; }).join('');
  const im = l.map((s, i) => !hay(s.foto) ? `<div class="fo sinfoto${i ? '' : ' on'}"></div>` : `<div class="fo${i ? '' : ' on'}">${C.foto(s.foto, { variantes: [{ media: '(max-width:56.24em)', ratio: .95, anchos: [420, 780], sizes: '100vw' }, { ratio: .85, anchos: [900, 1300], sizes: '50vw' }] })}</div>`).join('');
  return `<section class="sv${con.length ? '' : ' sinfotos'}${l.length > 5 ? ' muchos' : ''}" id="servicios"><h2 class="sr">Servicios</h2>${con.length ? `<div class="m" aria-hidden="true">${im}</div>` : ''}<ol>${li}</ol></section>`;
}

function trabajos(C) {
  const l = C.D.trabajos; if (!l.length) return '';
  const grupos = new Map(); l.forEach(x => { const k = String(x.lugar).toLowerCase(); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(x); });
  const g = [...grupos], tabs = g.length > 1;
  const pieza = (x, i) => {
    const v = [{ media: '(max-width:56.24em)', ratio: .78, anchos: [340, 680], sizes: '80vw' }, i % 3 ? { ratio: .76, anchos: [420, 800], sizes: '25rem' } : { ratio: 1.39, anchos: [760, 1400], sizes: '46rem' }];
    const m = hay(x.video) ? `<video controls playsinline preload="none" poster="${C.base}img/${C.fotos.pedir(x.foto, 900, null, 'webp').archivo}" aria-label="${esc(x.titulo)}"><source src="${C.base}img/${C.videos.get(x.video)}"></video>` : C.foto(x.foto, { alt: `${x.titulo}${hay(x.texto) ? '. ' + x.texto : ''}`, variantes: v });
    return `<li style="--i:${Math.min(i, 4)}">${x.foto instanceof Hueco || hay(x.video) ? `<div class="ph">${m}</div>` : `<a class="ph" href="${C.base}img/${C.fotos.pedir(x.foto, 1600, null, 'webp').archivo}" aria-label="Ampliar la foto: ${esc(x.titulo)}" style="background-color:${C.fotos.color(x.foto)}">${m}</a>`}<h3>${t(x.titulo)}</h3>${hay(x.texto) ? `<p>${t(x.texto)}</p>` : ''}</li>`;
  };
  return `<section class="tb dk w" id="trabajos">${cabecera(C.D.textos.trabajos, tabs ? C.D.textos.trabajosNota : '')}
${tabs ? `<div class="tabs" role="tablist" aria-label="Estancias">${g.map(([k, x], i) => `<button type="button" role="tab" id="p${i}" aria-controls="g${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${t(x[0].lugar)}</button>`).join('')}</div>` : ''}
${g.map(([k, x], i) => `<div class="pn${i ? '' : ' on'}" id="g${i}"${tabs ? ` role="tabpanel" aria-labelledby="p${i}"` : ''}><ul class="ga" aria-label="${esc(x[0].lugar)}" tabindex="0">${x.map(pieza).join('')}</ul></div>`).join('')}${mandos('ga', 'Foto')}</section>`;
}

function precios(C) {
  const { porHora: h, fijos, condiciones: c, frecuencias: q } = C.D.precios; if (!h.length && !fijos.length) return '';
  const n = v => numero(String(v)), a = h[0];
  const R = h.map(rango), min = Math.min(...R.map(x => x[0])), max = Math.max(...R.map(x => x[1])), [a0, a1] = R[0] ?? [2, 6], ini = Math.min(a0 + 1, a1);
  const calc = h.length ? `<form class="bx" id="calc">${h.length > 1 ? `<fieldset><legend>¿Qué limpiamos?</legend><div class="op${h.length > 3 ? ' va' : ''}">${h.map((p, i) => `<label><input type="radio" name="q" value="${i}"${i ? '' : ' checked'}><span>${t(p.nombre)}</span></label>`).join('')}</div></fieldset>` : ''}
<fieldset><legend>¿Cuántas horas?</legend><div class="op hs">${Array.from({ length: max - min + 1 }, (_, i) => min + i).map(x => `<label${x < a0 || x > a1 ? ' hidden' : ''}><input type="radio" name="h" value="${x}"${x === ini ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>
${q.length > 1 ? `<fieldset><legend>¿Cada cuánto?</legend><div class="op va">${q.map((x, i) => `<label><input type="radio" name="c" value="${esc(x)}"${i ? '' : ' checked'}><span>${t(x)}</span></label>`).join('')}</div></fieldset>` : ''}
<div class="tt"><output id="total" style="--c:${n(a.precio) ? euros(n(a.precio) * ini).length : 5}">${n(a.precio) ? euros(n(a.precio) * ini) : t(new Hueco('00 €'))}</output><p id="detalle">${ini} ${ini === 1 ? 'hora' : 'horas'} a ${n(a.precio) ? euros(n(a.precio)) : t(new Hueco('00 €'))} la hora</p>${C.cita ? `<a class="btn k" id="reservar" href="#contacto"><span>Elegir día</span><b>${FLECHA}</b></a>` : C.boton('Pedir estas horas', { clase: 'k', id: 'reservar' })}</div></form><ul class="fj nj" aria-label="Precio por hora">${h.map(p => `<li><h3>${t(p.nombre)}</h3><span>${n(p.precio) ? euros(n(p.precio)) : t(new Hueco('00 €'))} la hora</span></li>`).join('')}</ul>` : '';
  const f = fijos.length ? `<ul class="fj">${fijos.map(p => `<li><div><h3>${t(p.nombre)}</h3>${hay(p.nota) ? `<p>${t(p.nota)}</p>` : ''}</div><span>${p.desde === true || p.precio instanceof Hueco ? '<small>Desde</small> ' : ''}${p.precio instanceof Hueco ? t(new Hueco('00 €')) : euros(n(p.precio))}</span></li>`).join('')}</ul>` : '';
  const co = c.length ? `<ul class="cd">${c.map(x => `<li>${t(x)}</li>`).join('')}</ul>` : '';
  const cab = h.length ? cabecera(C.D.textos.precios, h.length === 1 && C.D.textos.preciosNota === base.textos.preciosNota ? 'Elige cuántas horas. El total sale al momento.' : C.D.textos.preciosNota) : cabecera(['Precios'], '');
  return `<section class="pr w luz${h.length ? '' : ' solof'}" id="precio">${cab}${calc ? `${calc}${f || co ? `<div class="px">${f}${co}</div>` : ''}` : `<div class="bx">${f}${co}${C.boton(C.D.textos.boton, { clase: 'k' })}</div>`}</section>`;
}

const dudas = C => C.D.preguntas.length ? `<section class="fq w" id="dudas">${cabecera(C.D.textos.dudas, C.D.preguntas.length > 1 ? C.D.textos.dudasNota : '')}<div><div class="ch" aria-live="polite">${C.D.preguntas.map(q => `<p class="me">${t(q.pregunta)}</p><p class="el">${t(q.respuesta)}</p>`).join('')}</div><div class="qs"><a ${C.enlace(C.canal, 'Hola, tengo una pregunta: ')}>Otra pregunta</a></div></div></section>` : '';

function resenas(C) {
  const { resenas: l, google: g } = C.D, fondo = C.D.textos.resenasFoto; if (!l.length) return '';
  const mes = f => { const d = f instanceof Hueco ? null : fecha(f); return d ? mayus(d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' })) : ''; };
  const li = l.map(r => { const n = r.estrellas ? +r.estrellas : 5, larga = String(r.texto).length > 260;
    return `<li><div class="ec"><div class="es${r.estrellas ? '' : ' hueco'}" role="img" aria-label="${r.estrellas ? `${n} de 5 estrellas` : 'Estrellas de la reseña'}">${ESTRELLA.repeat(n)}${`<i>${ESTRELLA}</i>`.repeat(5 - n)}</div>${C.modo === 'ejemplo' ? '<em class="ej">Ejemplo</em>' : ''}</div><q${larga ? ' class="corta"' : ''}>${t(r.texto)}</q>${larga ? '<button type="button" class="mas" aria-expanded="false">Leer entera</button>' : ''}<div class="qn"><i aria-hidden="true">${r.nombre instanceof Hueco ? '' : esc([...String(r.nombre)][0].toUpperCase())}</i><span>${t(r.nombre)}<small>${r.fecha instanceof Hueco ? t(r.fecha) : esc(mes(r.fecha))}${hay(r.enlace) && !C.prueba ? `${r.fecha ? ' · ' : ''}<a ${C.externo(r.enlace, '')}>Ver en Google</a>` : ''}</small></span></div></li>`; }).join('');
  const ficha = hay(g.ficha) || C.P, esc2 = hay(g.escribir) || C.P;
  return `<section class="rv w${hay(fondo) ? '' : ' sinfoto'}" id="resenas">${hay(fondo) ? `<div class="fondo">${C.foto(fondo, { variantes: [{ media: '(max-width:56.24em)', ratio: .5, anchos: [420, 780], sizes: '100vw' }, { ratio: 1.6, anchos: [1200, 1800], sizes: '100vw' }] })}</div>` : ''}${titulo(C.D.textos.resenas)}<ul class="rs" id="rs" tabindex="0" aria-label="Reseñas de clientes">${li}</ul>${mandos('rs', 'Reseña')}${ficha || esc2 ? `<div class="ra">${ficha ? `<a class="btn" ${C.externo(g.ficha, 'Aquí se abrirán las reseñas de la empresa en Google')}><span>Leer todas en Google</span><b>${FLECHA}</b></a>` : ''}${esc2 ? `<a class="ot" ${C.externo(g.escribir, 'Aquí el cliente escribirá su reseña en Google')}>Dejar una reseña</a>` : ''}</div>` : ''}</section>`;
}

const equipo = C => C.D.equipo.length ? `<section class="eq w${C.D.equipo.length < 3 ? ' pocos' : ''}" id="equipo">${cabecera(C.D.textos.equipo, '')}<ul>${C.D.equipo.map(p => `<li>${hay(p.foto) ? `<div class="ph">${C.foto(p.foto, { alt: String(p.nombre), variantes: [{ ratio: .8, anchos: [360, 720], sizes: '(max-width:56.24em) 60vw, 20rem' }] })}</div>` : `<div class="ph ini" aria-hidden="true">${esc([...String(p.nombre)][0])}</div>`}<h3>${t(p.nombre)}</h3>${hay(p.puesto) ? `<p>${t(p.puesto)}</p>` : ''}</li>`).join('')}</ul>${mandos('eq', 'Persona')}</section>` : '';

const zonas = C => C.D.zonas.length > 1 ? `<section class="zn w" id="zonas">${cabecera(C.D.textos.zonas, '')}<div><ul>${C.D.zonas.map(z => `<li>${t(z)}</li>`).join('')}</ul><a class="ot" ${C.enlace(C.canal, 'Hola, ¿llegáis a mi zona? Estoy en ')}>¿No ves la tuya? Pregúntanos</a></div></section>` : '';

function contacto(C) {
  const { D } = C, dias = D.horario.dias, fr = D.horario.franjas, cita = C.cita;
  const datos = [
    !C.P && C.wa && C.wa !== C.tl && ['WhatsApp', `<a ${C.enlace('whatsapp')}>${t(D.contacto.whatsapp)}</a>`],
    C.conTel && ['Teléfono', `<a ${C.enlace('telefono')}>${t(D.contacto.telefono)}</a>`],
    hay(D.contacto.correo) && ['Correo', `<a ${C.enlace('correo')}>${t(D.contacto.correo)}</a>`],
    dias.length && ['Horario', `${C.diasHueco && C.P ? t(new Hueco('Días de trabajo')) : esc(diasTexto(dias))}${C.P || (cita && !fr.some(f => f.dias.length)) ? '' : fr.map(f => `<br>${esc(f.nombre)}: ${reloj(hora(f.desde))} a ${reloj(hora(f.hasta))} h${f.dias.length ? ` (${esc(diasTexto(f.dias).toLowerCase())})` : ''}`).join('')}`],
    hay(D.contacto.direccion) && ['Dirección', t(D.contacto.direccion)],
  ].filter(Boolean);
  const horas = !C.P && cita && !fr.some(f => f.dias.length) ? `<div class="nj"><dt>Horas</dt><dd>${fr.map(f => `${esc(f.nombre)}: ${reloj(hora(f.desde))} a ${reloj(hora(f.hasta))} h`).join('<br>')}</dd></div>` : '';
  const redes = Object.entries(D.redes).filter(([, v]) => hay(v));
  const n = Math.max(6, [...String(D.marca.nombre)].length), partes = n > 16;
  return `<footer id="contacto"><div class="q">${titulo(cita ? D.textos.contacto : [C.canal === 'telefono' ? 'Llámanos' : 'Escríbenos', 'y lo vemos.'])}<div class="wh">${cita ? `<div class="cita" id="cita"><h3 id="hd1">Día</h3><div class="dy" id="dy" role="group" aria-labelledby="hd1"></div>${fr.length ? `<h3 id="hd2">Horario</h3><div class="dy hr" id="hr" role="group" aria-labelledby="hd2">${fr.map(f => `<button type="button" data-t="${esc(cuando(f.nombre))}"${f.dias.length ? ` data-dias="${f.dias.map(d => DIAS.indexOf(String(d).toLowerCase())).join(' ')}"` : ''}><b>${t(f.nombre)}</b><small>${f.desde instanceof Hueco || f.hasta instanceof Hueco ? t(new Hueco('00 a 00 h')) : `${reloj(hora(f.desde))} a ${reloj(hora(f.hasta))} h`}</small></button>`).join('')}</div>` : ''}<p class="hq" id="horas" hidden><span></span><button type="button">Quitar</button></p></div>` : ''}${C.boton(D.textos.boton, { id: 'pedir' })}${cita && hay(D.textos.contactoNota) ? `<p class="nt">${t(D.textos.contactoNota)}</p>` : ''}</div><dl class="dt">${datos.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}${horas}</dl></div>
<div class="wm${partes ? ' largo' : ''}" aria-hidden="true" style="--n:${n}"><span>${esc(D.marca.nombre)}</span></div><div class="l"><a href="${C.base}aviso-legal.html">Aviso legal</a><a href="${C.base}privacidad.html">Privacidad</a><a href="${C.base}cookies.html">Cookies</a>${redes.map(([k, v]) => `<a ${C.externo(v, '')}>${mayus(k).replace('Tiktok', 'TikTok')}</a>`).join('')}</div></footer>`;
}

/* ── Datos para Google: solo en la definitiva y solo lo que se ha rellenado ── */
export function datosGoogle(C, url) {
  const { D } = C, f = D.horario.franjas.map(x => [hora(x.desde), hora(x.hasta), x]).filter(([a, b]) => a !== b), hh = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`;
  const EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const deFranja = x => (x.dias.length ? x.dias : D.horario.dias).map(d => EN[DIAS.indexOf(String(d).toLowerCase())]);
  const o = {
    '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': url + '#empresa', name: String(D.marca.nombre), url, description: String(D.portada.subtitulo),
    image: C.og ? [url + C.og] : undefined, logo: C.logo ? url + 'img/' + C.logo : undefined,
    telephone: C.tl || C.wa ? '+' + (C.tl || C.wa) : undefined, email: D.contacto.correo || undefined,
    address: { '@type': 'PostalAddress', streetAddress: D.contacto.direccion || undefined, addressLocality: D.zonas[0], addressCountry: 'ES' }, // Google pide dirección: sin local, basta la ciudad
    areaServed: D.zonas.map(z => ({ '@type': 'Place', name: z })),
    openingHoursSpecification: f.length && D.horario.dias.length ? f.map(([a, b, x]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: deFranja(x), opens: hh(a), closes: hh(b) })) : undefined,
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Servicios', itemListElement: D.servicios.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.nombre, description: s.texto || undefined } })) },
    sameAs: [D.google.ficha, ...Object.values(D.redes)].filter(Boolean),
  };
  if (!o.sameAs.length) delete o.sameAs;
  return `<script type="application/ld+json">${json(o)}</script>`;
}

/* ── Página ──────────────────────────────────────────── */
export function cabeza(C, { titulo: ti, descripcion, url, css, extra = '', indexar }) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(ti)}</title>
<script>document.documentElement.classList.add('js')</script><meta name="description" content="${esc(descripcion)}">${indexar ? `<link rel="canonical" href="${esc(url)}">` : '<meta name="robots" content="noindex">'}<meta name="theme-color" content="#101a16"><meta name="format-detection" content="telephone=no">
<meta property="og:type" content="website"><meta property="og:locale" content="es_ES"><meta property="og:title" content="${esc(ti)}"><meta property="og:description" content="${esc(descripcion)}">${url ? `<meta property="og:url" content="${esc(url)}">${C.og ? `<meta property="og:image" content="${esc(C.raizWeb + C.og)}"><meta property="og:image:width" content="${C.ogMedida[0]}"><meta property="og:image:height" content="${C.ogMedida[1]}"><meta name="twitter:card" content="summary_large_image">` : ''}` : ''}
<link rel="icon" href="${C.base}icono.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${C.base}icono-180.png"><link rel="preload" href="${C.base}${C.letra}" as="font" type="font/woff2" crossorigin>${extra}<style>${css}</style></head>`;
}
export const cinta = C => C.modo === 'ejemplo' ? '<aside class="cinta" aria-label="Aviso">Demostración: datos, reseñas y fotos de ejemplo</aside>' : C.modo === 'plantilla' ? '<aside class="cinta" aria-label="Aviso">Plantilla: lo rayado se rellena en datos.js</aside>' : '';

export function pagina(C, { css, js, url, indexar }) {
  const { D } = C;
  const B = { confianza: confianza(C), visita: pasos(C), servicios: servicios(C), trabajos: trabajos(C), resenas: resenas(C), precio: precios(C), dudas: dudas(C), equipo: equipo(C), zonas: zonas(C) };
  const secciones = [['visita', 'La visita'], ['servicios', 'Servicios'], ['trabajos', 'Trabajos'], ['resenas', 'Reseñas'], ['precio', D.precios.porHora.length ? 'Precio' : 'Precios'], ['zonas', 'Zonas']].filter(([k]) => B[k]);
  const menu = secciones.map(([k, n]) => `<a href="#${k}">${n}</a>`).join('');
  const nombre = String(D.marca.nombre), sub = String(D.portada.subtitulo).replace(/\.$/, '');
  const ti = sub ? `${nombre} · ${sub}` : nombre;
  const cfg = { canal: C.canal, prueba: C.prueba, wa: C.prueba ? '' : C.wa, correo: C.prueba ? '' : String(D.contacto.correo), dias: D.horario.dias.map(d => DIAS.indexOf(String(d).toLowerCase())), festivos: D.horario.festivos, precios: D.precios.porHora.map(p => ({ n: String(p.nombre), p: numero(String(p.precio)) || 0, r: rango(p) })), saludo: C.saludo };
  const f = D.portada.foto;
  return `${cabeza(C, { titulo: ti, descripcion: `${sub}. ${D.textos.boton}${C.canal === 'whatsapp' ? ' por WhatsApp' : ''}.`, url, css, indexar, extra: (hay(f) && !(f instanceof Hueco) ? C.fotos.precarga(f, VAR_PORTADA, foco(D.portada.encuadre), C.base) : '') + (C.modo === 'definitiva' ? datosGoogle(C, url) : '') })}
<body class="${C.modo}"><a class="salto" href="#contenido">Saltar al contenido</a>${cinta(C)}${cabecero(C, menu)}<main id="contenido">${portada(C)}
${Object.values(B).join('\n')}</main>${contacto(C)}
<dialog id="menu" aria-label="Menú"><div class="t">${marca(C)}<button class="mn" id="cerrar" type="button">Cerrar</button></div><nav aria-label="Menú">${menu}<a href="#contacto">Contacto</a></nav>${C.boton(D.textos.boton)}</dialog>
<nav class="dock" aria-label="Contacto rápido">${C.boton(D.textos.boton, { clase: 'k' })}${C.conTel && C.canal !== 'telefono' ? `<a class="tl" ${C.enlace('telefono')} aria-label="Llamar">${TEL}</a>` : ''}</nav>
<script type="application/json" id="cfg">${json(cfg)}</script><script>${js}</script></body></html>`;
}
