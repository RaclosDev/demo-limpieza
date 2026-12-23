// Prepara las fotos: las endereza, les quita los datos ocultos (ubicación incluida),
// las recorta a su hueco y guarda cada tamaño en AVIF, con un WebP de reserva.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const RAIZ = path.resolve(import.meta.dirname, '..');
const CACHE = path.join(RAIZ, '.cache');
const VERSION = 3;

export class Fotos {
  constructor(carpeta) { this.carpeta = carpeta; this.info = new Map(); this.pedidos = new Map(); }

  async leer(nombres) {
    for (const n of new Set(nombres.filter(Boolean))) {
      const buf = fs.readFileSync(path.join(this.carpeta, n));
      const h = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10);
      if (n.toLowerCase().endsWith('.svg')) { this.info.set(n, { buf, h, svg: true }); continue; }
      const m = await sharp(buf).metadata(), g = (m.orientation ?? 1) >= 5;
      const { dominant: d } = await sharp(buf).resize(64, 64, { fit: 'inside' }).stats();
      this.info.set(n, { buf, h, w: g ? m.height : m.width, a: g ? m.width : m.height, color: '#' + [d.r, d.g, d.b].map(x => x.toString(16).padStart(2, '0')).join('') });
    }
  }

  color(n) { return this.info.get(n)?.color ?? ''; }

  pedir(n, ancho, ratio, formato, foco = [50, 50]) {
    const i = this.info.get(n), r = ratio || i.w / i.a;
    const [cw, ch] = i.w / i.a > r ? [Math.round(i.a * r), i.a] : [i.w, Math.round(i.w / r)];
    const w = Math.min(ancho, cw), a = Math.round(w / r);
    const clave = crypto.createHash('sha1').update([VERSION, i.h, w, a, foco, formato].join()).digest('hex').slice(0, 10);
    const slug = path.parse(n).name.normalize('NFD').replace(/[^\w-]+/g, '').toLowerCase().slice(0, 40) || 'foto';
    const archivo = `${slug}-${w}-${clave}.${formato === 'jpeg' ? 'jpg' : formato}`;
    this.pedidos.set(archivo, { n, w, a, formato, corte: { left: Math.round((i.w - cw) * foco[0] / 100), top: Math.round((i.a - ch) * foco[1] / 100), width: cw, height: ch } });
    return { archivo, w, a };
  }

  /** <picture> con un recorte por tamaño de pantalla. variantes: [{ media, ratio, anchos, sizes }], la última sin media. */
  picture(n, { alt = '', variantes, prioridad = false, foco, base = '' }) {
    const srcset = (v, f) => [...new Map(v.anchos.map(w => this.pedir(n, w, v.ratio, f, foco)).map(x => [x.w, x])).values()].map(x => `${base}img/${x.archivo} ${x.w}w`).join(', ');
    const fuentes = variantes.map(v => `<source${v.media ? ` media="${v.media}"` : ''} type="image/avif" srcset="${srcset(v, 'avif')}" sizes="${v.sizes}">`);
    variantes.slice(0, -1).forEach((v, k) => fuentes.splice(k * 2 + 1, 0, `<source media="${v.media}" type="image/webp" srcset="${srcset({ ...v, anchos: v.anchos.slice(-1) }, 'webp')}" sizes="${v.sizes}">`));
    const u = variantes.at(-1), x = this.pedir(n, u.anchos.at(-1), u.ratio, 'webp', foco);
    return `<picture>${fuentes.join('')}<img src="${base}img/${x.archivo}" width="${x.w}" height="${x.a}" alt="${alt}"${prioridad ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}></picture>`;
  }

  precarga(n, variantes, foco, base = '') {
    return variantes.map((v, i) => {
      const media = v.media ?? variantes.slice(0, i).map(x => `not all and ${x.media}`)[0];
      return `<link rel="preload" as="image" type="image/avif"${media ? ` media="${media}"` : ''} imagesrcset="${v.anchos.map(w => this.pedir(n, w, v.ratio, 'avif', foco)).map(x => `${base}img/${x.archivo} ${x.w}w`).join(', ')}" imagesizes="${v.sizes}" fetchpriority="high">`;
    }).join('');
  }

  async guardar(destino, avisa) {
    fs.mkdirSync(CACHE, { recursive: true }); fs.mkdirSync(destino, { recursive: true });
    const cola = [...this.pedidos]; let nuevas = 0;
    const porHacer = cola.filter(([a]) => !fs.existsSync(path.join(CACHE, a))).length;
    if (porHacer && avisa) avisa(porHacer);
    const uno = async () => {
      for (let t; (t = cola.shift());) {
        const [archivo, p] = t, c = path.join(CACHE, archivo);
        if (!fs.existsSync(c)) {
          const recta = await sharp(this.info.get(p.n).buf).rotate().toBuffer();
          let s = sharp(recta).extract(p.corte).resize(p.w, p.a).toColourspace('srgb');
          s = p.formato === 'avif' ? s.avif({ quality: 50, effort: 3 }) : p.formato === 'webp' ? s.webp({ quality: 74 }) : s.jpeg({ quality: 80, mozjpeg: true });
          await s.toFile(c + '.tmp'); fs.renameSync(c + '.tmp', c); nuevas++;
        }
        fs.copyFileSync(c, path.join(destino, archivo));
      }
    };
    await Promise.all(Array.from({ length: 3 }, uno));
    return { total: this.pedidos.size, nuevas };
  }
}
