// Monta la web. Uso: npm run construir            (el modo que ponga datos.js)
//                    node motor/construir.mjs ejemplo docs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import base from './base.mjs';
import { preparar, Hueco, vacio } from './esquema.mjs';
import { comprobar, comprobarFotos, cargar, informe } from './comprobar.mjs';
import { Fotos } from './fotos.mjs';
import { contexto, pagina, foco, esc } from './plantilla.mjs';
import { legales } from './legales.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const lee = f => fs.readFileSync(path.join(import.meta.dirname, f), 'utf8');
const MODOS = ['plantilla', 'ejemplo', 'definitiva'];

export async function construir({ modo: pedido, destino, datos, fotos: carpeta, callado } = {}) {
  const propio = datos ?? await cargar();
  const modo = pedido || propio.modo;
  if (!MODOS.includes(modo)) throw new Error(`modo: «${modo}» no existe. Pon 'plantilla', 'ejemplo' o 'definitiva'.`);
  const ejemplo = await cargar('ejemplo');
  const crudo = modo === 'ejemplo' ? ejemplo : propio;
  carpeta ??= modo === 'ejemplo' ? path.join(RAIZ, 'ejemplo/fotos') : process.env.FOTOS ? path.resolve(process.env.FOTOS) : path.join(RAIZ, 'fotos');
  if (modo !== 'ejemplo') {
    const r = await comprobarFotos(crudo, comprobar(crudo, { fotos: carpeta, ejemplo }), carpeta);
    if (modo === 'definitiva' && !r.lista) throw new Error('No se publica: faltan cosas.\n' + informe(r));
    if (r.mal.length) throw new Error('Hay datos que corregir.\n' + informe({ ...r, falta: [], opcional: [], aviso: [] }));
  }
  const D = preparar(crudo, modo, base);
  const salida = path.resolve(RAIZ, destino ?? `salida/${modo}`);
  // Se monta aparte y se cambia al final: si algo falla, la versión anterior sigue entera
  const obra = salida + '.nueva'; fs.rmSync(obra, { recursive: true, force: true }); fs.mkdirSync(path.join(obra, 'img'), { recursive: true });

  const fotos = new Fotos(carpeta), n = v => (typeof v === 'string' ? v : '');
  await fotos.leer([D.portada.foto, D.marca.logo, D.textos.resenasFoto, ...[D.servicios, D.pasos, D.equipo, D.trabajos].flat().map(x => x.foto)].map(n));
  const C = contexto(D, modo, fotos);
  C.diasHueco = vacio(crudo.horario?.dias);
  const huella = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8);
  const copia = (nombre, buf) => fs.writeFileSync(path.join(obra, nombre), buf);
  const letra = fs.readFileSync(path.join(import.meta.dirname, 'letra.woff2')); C.letra = `letra-${huella(letra)}.woff2`; copia(C.letra, letra);
  C.videos = new Map(D.trabajos.map(x => n(x.video)).filter(Boolean).map(v => { const b = fs.readFileSync(path.join(carpeta, v)), s = `${huella(b)}${path.extname(v).toLowerCase()}`; copia('img/' + s, b); return [v, s]; }));
  if (n(D.marca.logo)) { const i = fotos.info.get(D.marca.logo); C.logo = i.svg ? `logo-${i.h}.svg` : `logo-${i.h}.webp`; copia('img/' + C.logo, i.svg ? i.buf : await sharp(i.buf).rotate().resize({ height: 180, withoutEnlargement: true }).webp({ quality: 90 }).toBuffer()); }

  const dominio = n(D.web.dominio).replace(/\/+$/, ''), web = dominio ? dominio + '/' : '';
  C.raizWeb = web;
  if (n(D.portada.foto)) { const x = fotos.pedir(D.portada.foto, 1200, 1200 / 630, 'jpeg', foco(D.portada.encuadre)); C.og = 'img/' + x.archivo; C.ogMedida = [x.w, x.a]; }
  else {
    // Sin foto, al compartir el enlace sale una tarjeta con el nombre y una ventana con luz
    const nm = String(D.marca.nombre), tam = Math.min(110, Math.round(1900 / Math.max(nm.length, 8)));
    C.og = 'img/compartir.png'; C.ogMedida = [1200, 630];
    copia(C.og, await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#101a16"/><defs><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter><linearGradient id="l" x2="0" y2="1"><stop stop-color="#f4e7ac" stop-opacity=".7"/><stop offset="1" stop-color="#f4e7ac" stop-opacity=".06"/></linearGradient></defs><g transform="translate(860 -60) skewX(-16) skewY(9)" fill="url(#l)" filter="url(#b)">${[0, 1, 2].flatMap(f => [0, 1].map(k => `<rect x="${k * 182}" y="${f * 192}" width="170" height="180" opacity="${1 - f * .28}"/>`)).join('')}</g><text x="80" y="540" font-family="Albert Sans,Segoe UI,Arial,sans-serif" font-size="${tam}" letter-spacing="-2" fill="#f9fbf7">${esc(nm)}</text></svg>`)).png().toBuffer());
  }
  const inicial = [...(D.marca.nombre instanceof Hueco ? '·' : D.marca.nombre)][0]?.toUpperCase() ?? '·';
  // El icono se dibuja: una ventana con luz y la inicial de la marca
  const icono = r => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${r}" fill="#101a16"/><path d="M40 0h24v64H20z" fill="#1f2f27"/><text x="32" y="45" font-family="Albert Sans,Arial,sans-serif" font-size="38" font-weight="500" text-anchor="middle" fill="#f4e7ac">${esc(inicial)}</text></svg>`;
  copia('icono.svg', icono(14)); copia('icono-180.png', await sharp(Buffer.from(icono(0)), { density: 220 }).resize(180, 180).png().toBuffer());

  const css = lee('estilos.css').replace('%%LETRA%%', C.letra).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n+/g, '');
  const js = lee('pagina.js').replace(/^\/\*.*?\*\/$/gm, '').replace(/\n+/g, '\n').trim();
  const indexar = modo === 'definitiva' && D.web.saleEnGoogle === true;
  const html = pagina(C, { css, js, url: web, indexar });
  copia('index.html', html);
  for (const [f, h] of legales(C, { css, web })) copia(f, h);
  // robots.txt no bloquea la demo a propósito: Google tiene que poder leer la etiqueta que le pide no mostrarla
  copia('robots.txt', `User-agent: *\nAllow: /\n${indexar ? `Sitemap: ${web}sitemap.xml\n` : ''}`);
  if (indexar) copia('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(web)}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url></urlset>\n`);
  copia('.nojekyll', '');
  copia('_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/img/*\n  Cache-Control: public, max-age=31536000, immutable\n/${C.letra}\n  Cache-Control: public, max-age=31536000, immutable\n`);
  const r = await fotos.guardar(path.join(obra, 'img'), callado ? null : n => console.log(`… Preparando ${n} tamaños de foto. Solo pasa una vez por foto; puede tardar unos minutos.`));
  if (/\bundefined\b|\bNaN\b|\[object /.test(html.replace(/<script>[\s\S]*?<\/script>/g, ''))) throw new Error('La página tiene un hueco roto (undefined). No se ha guardado.');
  if (modo === 'definitiva' && /class="hueco"|class="hfoto"|data-aviso="|class="cinta"/.test(html)) throw new Error('La página definitiva tiene restos de la plantilla. No se ha guardado.');
  fs.rmSync(salida, { recursive: true, force: true }); fs.renameSync(obra, salida);
  if (!callado) console.log(`✓ ${modo}: ${path.relative(RAIZ, salida)}  (${r.total} fotos, ${r.nuevas} nuevas; página de ${(html.length / 1024).toFixed(0)} KB)`);
  if (!callado && !pedido && modo !== 'definitiva') console.log(`  Esto NO es la web para publicar. Cuando esté todo, pon modo: 'definitiva' en datos.js.`);
  return { salida, html, modo };
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) {
  construir({ modo: process.argv[2], destino: process.argv[3] }).catch(e => { console.error('\n✗ ' + e.message); process.exitCode = 1; });
}
