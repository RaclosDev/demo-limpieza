import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';
import { comprobar, comprobarFotos, telefono, numero, hora, nifOk, cargar } from '../motor/comprobar.mjs';
import { diasTexto } from '../motor/plantilla.mjs';
import { construir } from '../motor/construir.mjs';
import { CAMPOS, esCampo } from '../motor/esquema.mjs';
import base from '../motor/base.mjs';
import { negocio, carpetaFotos, EXTREMOS } from './ayuda.mjs';

const fotos = await carpetaFotos(), ejemplo = await cargar('ejemplo');
const revisa = c => comprobar(negocio(c), { fotos, ejemplo });
const monta = async (c, modo) => { const destino = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'web-')), 'x'); return construir({ modo, datos: negocio(c), fotos: modo === 'ejemplo' ? undefined : fotos, destino, callado: true }); };

test('teléfonos, números, horas y NIF', () => {
  assert.equal(telefono('612 345 678'), '34612345678'); assert.equal(telefono('+34 612-345-678'), '34612345678'); assert.equal(telefono('0034612345678'), '34612345678');
  for (const x of ['+34 612 345 67', '12345', '512345678', 'llámame', '']) assert.equal(telefono(x), '');
  assert.equal(numero('14,50'), 14.5); assert.equal(numero('15 €'), 15); assert.equal(numero('1.250'), 1250); assert.equal(numero('1.250,50'), 1250.5); assert.equal(numero('16.50'), 16.5); assert.ok(Number.isNaN(numero('quince')));
  assert.equal(hora('9:30'), 9.5); assert.ok(Number.isNaN(hora('27')));
  assert.ok(nifOk('12345678Z') && nifOk('X1234567L') && nifOk('A58818501')); assert.ok(!nifOk('12345678A') && !nifOk('00000000X'));
});
test('los días se leen como se dicen', () => {
  assert.equal(diasTexto(['lunes', 'martes', 'miércoles', 'jueves', 'viernes']), 'Lunes a viernes'); assert.equal(diasTexto(['sábado', 'lunes']), 'Lunes y sábado');
  assert.equal(diasTexto(['viernes', 'sábado', 'domingo']), 'Viernes a domingo'); assert.equal(diasTexto([]), '');
});
test('un negocio bien rellenado pasa', () => { const r = revisa(); assert.deepEqual([r.mal, r.falta], [[], []]); });
test('datos.js y el esquema tienen los mismos campos, y los textos coinciden', async () => {
  const D = await cargar();
  const ir = (e, d, r) => { if (esCampo(e)) return; if (Array.isArray(e)) { assert.ok(Array.isArray(d) && d.length, r); return ir(e[0], d[0], r); } assert.deepEqual(Object.keys(d).filter(k => k !== 'modo').sort(), Object.keys(e).sort(), r); for (const k in e) ir(e[k], d[k], `${r}.${k}`); };
  ir(CAMPOS, D, ''); assert.deepEqual(D.textos, base.textos);
});
test('avisa de lo que está mal con palabras claras', () => {
  const caso = (c, re) => { const r = revisa(c); assert.ok(!r.lista); assert.match([...r.mal, ...r.falta].join('\n'), re); };
  caso({ marca: { nonbre: 'X' } }, /nonbre.*nombre/s); caso({ marca: { nombre: '' } }, /marca\.nombre/);
  caso({ contacto: { ...negocio().contacto, whatsapp: '600 000 000' } }, /número de prueba/); caso({ contacto: { ...negocio().contacto, whatsapp: '', telefono: '' } }, /al menos uno/);
  caso({ resenas: [ejemplo.resenas[0]] }, /dato del ejemplo/); caso({ fiscal: ejemplo.fiscal }, /NIF/);
  caso({ portada: { ...negocio().portada, foto: 'no-esta.jpg' } }, /no encuentro/); caso({ portada: { ...negocio().portada, foto: '../datos.js' } }, /solo el nombre/);
  caso({ legal: { alojamiento: 'X', revisado: false } }, /revisado/); caso({ horario: { dias: ['lune'], franjas: [], festivos: [] } }, /lunes/);
  caso({ horario: { dias: ['lunes', 'sábado'], franjas: [{ nombre: 'Mañana', desde: '9', hasta: '13', dias: ['lunes'] }], festivos: [] } }, /sábado se trabaja/);
  caso({ horario: { ...negocio().horario, festivos: ['31-2'] } }, /31-2/); caso({ servicios: 'casas', precios: { porHora: 'x' } }, /lista entre corchetes/);
  caso({ precios: { porHora: [{ nombre: 'A', precio: '15', minimo: '14', maximo: '16' }] } }, /12 horas/);
  assert.ok(revisa({ resenas: [{ nombre: 'Ana S.', estrellas: '5', texto: 'Muy contenta con el trabajo.', fecha: '2026-05' }] }).lista);
  assert.ok(revisa({ preguntas: [{ pregunta: ejemplo.preguntas[0].pregunta, respuesta: 'No hace falta.' }] }).lista);
  assert.equal(revisa({ zonas: 'Villaprueba' }).mal.length, 1);
  caso({ resenas: [{ nombre: 'A', estrellas: '6', texto: 'x' }] }, /1 al 5/); caso({ zonas: 'Villaprueba' }, /corchetes/);
  caso({ precios: { porHora: [{ nombre: 'A', precio: 'quince', minimo: '5', maximo: '2' }] } }, /mínimo/);
});
test('detecta una foto del ejemplo aunque se le cambie el nombre', () => {
  fs.copyFileSync('ejemplo/fotos/portal.jpg', path.join(fotos, 'mia.jpg'));
  assert.match(revisa({ portada: { ...negocio().portada, foto: 'mia.jpg' } }).mal.join(), /foto del ejemplo/);
});
test('un botón de contacto dice que se quiere presupuesto, y las estancias no se repiten', async () => {
  const T = negocio().trabajos[0], { html } = await monta({ trabajos: [T, { ...T, lugar: 'cocinas' }, { ...T, lugar: 'Baños' }] });
  assert.equal(decodeURIComponent(/data-pide href="([^"]*)"/.exec(html)[1]), 'https://wa.me/34612345678?text=Hola. Quería pedir presupuesto.');
  assert.equal(html.match(/role="tab"/g).length, 2);
  assert.match(revisa({ precios: { ...negocio().precios, condiciones: ['IVA no incluido'] } }).aviso.join(), /IVA incluido/);
});
test('sin foto de portada hay imagen al compartir', async () => {
  const { html, salida } = await monta(EXTREMOS.minimo); assert.match(html, /og:image" content="[^"]*compartir\.png"/); assert.ok(fs.existsSync(path.join(salida, 'img/compartir.png')));
});
test('avisa de fotos dañadas, pequeñas y de lo que no se va a ver', async () => {
  fs.writeFileSync(path.join(fotos, 'rota.jpg'), 'no soy una foto'); await sharp({ create: { width: 200, height: 140, channels: 3, background: '#777' } }).jpeg().toFile(path.join(fotos, 'mini.jpg'));
  const con = foto => comprobarFotos(negocio({ portada: { ...negocio().portada, foto } }), revisa({ portada: { ...negocio().portada, foto } }), fotos);
  const a = await con('rota.jpg'); assert.ok(!a.lista); assert.match(a.mal.join(), /portada\.foto.*rota\.jpg.*no se puede abrir/);
  const b = await con('mini.jpg'); assert.ok(b.lista); assert.match(b.aviso.join(), /200 × 140/);
  assert.match(revisa({ portada: { ...negocio().portada, encuadre: 'izquierda' } }).mal.join(), /porcentajes/);
  assert.match(revisa({ precios: { porHora: [], fijos: [], frecuencias: ['Semanal'], condiciones: ['IVA incluido'] } }).aviso.join(), /frecuencias no sale[\s\S]*condiciones no sale/);
  assert.ok(revisa({ horario: { dias: ['lunes'], franjas: [{ nombre: 'Noche', desde: '22', hasta: '6', dias: [] }], festivos: [] } }).lista);
});
test('la definitiva: enlaces de verdad, datos para Google y ni un resto', async () => {
  const { html, salida } = await monta();
  assert.match(html, /https:\/\/wa\.me\/34612345678\?text=/); assert.match(html, /href="tel:\+34912345678"/);
  assert.match(html, /14,50/); assert.doesNotMatch(html, /noindex|class="hueco"|Tu empresa|600 000|unsplash/i);
  const g = JSON.parse(/ld\+json">(.*?)<\/script>/.exec(html)[1]); assert.equal(g.name, 'Rocío Limpiezas'); assert.ok(!('aggregateRating' in g) && !('review' in g)); assert.deepEqual(g.openingHoursSpecification[0].opens, '09:30'); assert.deepEqual(g.openingHoursSpecification[1].dayOfWeek, ['Monday', 'Wednesday']);
  assert.ok(fs.existsSync(path.join(salida, 'sitemap.xml')));
  for (const f of fs.readdirSync(salida).filter(x => x.endsWith('.html'))) { const t = fs.readFileSync(path.join(salida, f), 'utf8'); assert.doesNotMatch(t.replace(/<script>[\s\S]*?<\/script>/g, ''), /undefined|NaN|\[object|Borrador/, f); for (const [, r] of t.matchAll(/(?:src|href)="((?:img|letra|icono|aviso|priv|cook)[^"#]*)"/g)) assert.ok(fs.existsSync(path.join(salida, r)), `${f}: ${r}`); }
});
test('las fotos publicadas no llevan datos ocultos y salen derechas', async () => {
  const { salida } = await monta(); const f = fs.readdirSync(path.join(salida, 'img'));
  for (const x of f) { const m = await sharp(path.join(salida, 'img', x)).metadata(); assert.ok(!m.exif && !m.orientation, x); }
});
test('no se deja publicar si falta algo, y no pisa lo anterior', async () => { await assert.rejects(monta({ marca: { nombre: '' } }), /faltan cosas/); });
test('los textos raros no rompen la página', async () => { const { html } = await monta({ marca: { nombre: 'A & B <script>alert(1)</script> "L\'Hort"' } }); assert.ok(!html.includes('<script>alert')); });
test('con lo mínimo no queda ningún hueco ni enlace a una sección que no está', async () => {
  const { html } = await monta(EXTREMOS.minimo);
  for (const [, h] of html.matchAll(/href="#([^"]*)"/g)) assert.ok(html.includes(`id="${h}"`), h);
  assert.doesNotMatch(html.replace(/<script>[\s\S]*?<\/script>/g, ""), /wa\.me|WhatsApp|id="(trabajos|precio|resenas|dudas|equipo|visita|zonas)"/);
});
test('solo con teléfono no se puede elegir día, pero se lee el horario', async () => {
  const { html } = await monta({ contacto: { ...negocio().contacto, whatsapp: '' } });
  assert.doesNotMatch(html, /id="dy"|Elegir día|Te confirmamos/); assert.match(html, /Tarde: 16 a 20 h \(lunes y miércoles\)/);
});
test('con muchísimo de todo también se monta', async () => { const { html } = await monta(EXTREMOS.enorme); assert.equal(html.match(/role="tab"/g).length, 8); });
test('ejemplo y plantilla: no llaman a nadie, no salen en Google y avisan', async () => {
  for (const modo of ['ejemplo', 'plantilla']) { const { html } = await monta({}, modo); assert.match(html, /noindex/); assert.match(html, /class="cinta"/); assert.doesNotMatch(html, /href="(tel:|mailto:|https:\/\/wa)|ld\+json/); }
});
test('avisa si los enlaces de Google no van a salir', () => {
  const dice = c => revisa(c).aviso.some(x => /enlaces de google/.test(x));
  assert.ok(dice({ resenas: [] })); assert.ok(!dice({})); assert.ok(!dice({ resenas: [], google: {} }));
});
test('una ficha a medio rellenar no enseña horas, precios ni estrellas que nadie ha puesto', async () => {
  const N = negocio(), [a, b] = N.horario.franjas, [p] = N.precios.porHora;
  const { html } = await monta({ horario: { ...N.horario, franjas: [a, { ...b, hasta: '' }] }, precios: { ...N.precios, porHora: [{ ...p, precio: '' }] }, resenas: [{ ...N.resenas[0], estrellas: '' }] }, 'plantilla');
  const visto = html.replace(/<script>[\s\S]*?<\/script>/g, '').replace(/<(\w+) class="hueco"[^>]*>.*?<\/\1>/g, '');
  assert.doesNotMatch(visto, /a 0 h|00\s€|5 de 5/); assert.match(html, /class="es hueco"/);
});
