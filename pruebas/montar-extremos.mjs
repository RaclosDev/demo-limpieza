// Monta en salida/ dos webs definitivas imposibles, para mirarlas a ojo: node pruebas/montar-extremos.mjs
import { construir } from '../motor/construir.mjs';
import { negocio, carpetaFotos, EXTREMOS } from './ayuda.mjs';
const fotos = await carpetaFotos();
for (const k of Object.keys(EXTREMOS)) await construir({ modo: 'definitiva', datos: negocio(EXTREMOS[k]), fotos, destino: `salida/${k}` });
await construir({ modo: 'definitiva', datos: negocio(), fotos, destino: 'salida/normal' });
