// Monta la web y la enseña en este ordenador. Al guardar datos.js o cambiar una foto, basta con recargar.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { construir } from './construir.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..'), PUERTO = Number(process.env.PUERTO || 5450), modo = process.argv[2];
const TIPOS = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.mp4': 'video/mp4', '.webm': 'video/webm' };
let carpeta = '', error = 'Preparando la web. Recarga en unos segundos.';
let ocupado = false, pendiente = false, t = null;
// Un montaje cada vez: si se guarda mientras tanto, se repite al acabar
const monta = async () => {
  if (ocupado) { pendiente = true; return; }
  ocupado = true;
  do { pendiente = false; await una(); } while (pendiente);
  ocupado = false;
};
const una = async () => { try { carpeta = (await construir({ modo })).salida; error = ''; } catch (e) { error = e.message; console.error('\n✗ ' + e.message); } };
const otra = () => { clearTimeout(t); t = setTimeout(() => { t = null; monta(); }, 250); };
// Si se recarga justo después de guardar, la página espera a que el cambio esté listo
const lista = async () => { for (const tope = Date.now() + 15000; t || ocupado;) { if (Date.now() > tope) return false; await new Promise(s => setTimeout(s, 50)); } return true; };
const ESPERA = '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="3"><title>Preparando</title><p style="font:18px/1.5 system-ui;margin:3rem auto;max-width:40rem;padding:0 1rem">Preparando las fotos. Esta página se abrirá sola cuando estén.';
for (const v of [process.env.DATOS || 'datos.js', process.env.FOTOS || 'fotos', 'ejemplo', 'motor/estilos.css', 'motor/pagina.js']) if (fs.existsSync(path.resolve(RAIZ, v))) fs.watch(path.resolve(RAIZ, v), otra);
let puerto = PUERTO;
const servidor = http.createServer(async (q, r) => {
  if (/(\/|\.html)$/.test(q.url.split('?')[0]) && !(await lista())) { r.writeHead(503, { 'content-type': 'text/html; charset=utf-8' }); return r.end(ESPERA); }
  if (error) { r.writeHead(500, { 'content-type': 'text/html; charset=utf-8' }); return r.end(`<meta charset="utf-8"><title>Hay algo que corregir</title><pre style="font:16px/1.5 system-ui;white-space:pre-wrap;max-width:46rem;margin:3rem auto;padding:0 1rem">${error.replace(/</g, '&lt;')}</pre>`); }
  let u; try { u = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { u = '/404.html'; }
  let f = path.join(carpeta, u.endsWith('/') ? u + 'index.html' : u), estado = 200;
  if (!f.startsWith(carpeta + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { f = path.join(carpeta, '404.html'); estado = 404; }
  let b = fs.readFileSync(f); const e = path.extname(f), h = { 'content-type': TIPOS[e] ?? 'application/octet-stream', 'cache-control': 'no-cache' };
  if (['.html', '.svg'].includes(e) && /gzip/.test(q.headers['accept-encoding'] ?? '')) { b = zlib.gzipSync(b); h['content-encoding'] = 'gzip'; }
  // Safari pide los vídeos por trozos
  const m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range ?? '');
  if (m && +m[1] < b.length) { const z = Math.min(m[2] ? +m[2] : b.length - 1, b.length - 1); h['content-range'] = `bytes ${m[1]}-${z}/${b.length}`; b = b.subarray(+m[1], z + 1); estado = 206; }
  h['accept-ranges'] = 'bytes'; r.writeHead(estado, h); r.end(b);
});
// Si ya hay otra vista abierta, esta usa la dirección siguiente
servidor.on('error', e => { if (e.code === 'EADDRINUSE' && puerto < PUERTO + 20) return servidor.listen(++puerto, '127.0.0.1'); console.error('✗ ' + e.message); process.exit(1); });
servidor.once('listening', async () => { await monta(); console.log(`\n  Abre http://localhost:${puerto}/   (Ctrl+C para cerrar)`); });
servidor.listen(puerto, '127.0.0.1');
