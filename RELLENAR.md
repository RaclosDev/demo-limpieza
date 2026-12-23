# Rellenar la web

Todo se escribe en **`datos.js`** y las fotos van en la carpeta **`fotos`**. No hay que tocar nada más. Con los datos a mano son unos 30 minutos.

## Antes de empezar (una sola vez)

1. Instala [Node](https://nodejs.org), la versión LTS.
2. Abre la ventana de órdenes en esta carpeta. Si la carpeta vino en un `.zip`, descomprímela antes.
   - **Windows:** abre la carpeta, haz clic en la barra de la dirección, escribe `cmd` y pulsa Intro. Se abre una ventana negra. No uses PowerShell: suele bloquear estas órdenes.
   - **Mac:** abre **Terminal**, escribe `cd ` con un espacio detrás, arrastra la carpeta a la ventana y pulsa Intro.
3. Escribe `npm install` y pulsa Intro. Puede tardar un par de minutos.

## Ver la web mientras la rellenas

1. En esa ventana escribe `npm run ver` y abre en el navegador la dirección que sale, normalmente http://localhost:5450. La primera vez con fotos nuevas tarda un poco: las está preparando.
2. Verás la plantilla: **lo rayado es lo que falta**.
3. Abre `datos.js` (Windows puede enseñarlo solo como «datos») con el botón derecho → **Abrir con** → **Bloc de notas** (en Mac, **TextEdit**). Con doble clic no se abre bien.
4. Escribe, guarda y recarga la página. Puede tardar unos segundos en salir.

Mientras enseña la web, la ventana está ocupada. **Para escribir otra orden, pulsa antes Ctrl + C** (si pregunta, responde `S`).

Para ver cómo queda terminada, con datos inventados: `npm run ver:ejemplo`.

## 1. Lo que hay que pedir

Copia esta lista y mándala tal cual:

> - Nombre de la empresa y, si hay, el logo
> - Número de WhatsApp, teléfono y correo
> - Ciudades o barrios donde trabajáis, la principal primero
> - Días y horas de trabajo, y los festivos de vuestra comunidad y municipio
> - Qué servicios hacéis y qué incluye cada uno, en una frase
> - Precios con IVA: por hora, y los que no van por horas
> - De 6 a 15 fotos de trabajos terminados, con permiso del dueño de la casa
> - El enlace a la ficha de Google
> - Las 4 o 5 preguntas que más os hacen, con su respuesta
> - Para el aviso legal: nombre completo o razón social, NIF y domicilio

**No puede faltar:** nombre, WhatsApp o teléfono, correo, una zona, un servicio y los datos del aviso legal. Lo demás, si no lo tienes, déjalo vacío: ese bloque no sale y la web queda bien igual.

## 2. Dónde va cada cosa

Sigue el orden de `datos.js`. Cada apartado lleva al lado un ejemplo de cómo se escribe.

| Apartado de `datos.js` | Qué pones | Si lo dejas vacío |
|---|---|---|
| `marca` | Nombre y logo | Sin logo sale el nombre escrito |
| `portada` | Qué limpiáis y dónde, y la foto grande | Sin foto queda un fondo verde oscuro |
| `confianza` | Hasta 4 frases ciertas que podáis demostrar (seguro, siempre la misma persona…) | No sale la franja |
| `contacto` | WhatsApp, teléfono, correo | Sin WhatsApp, los botones llaman |
| `zonas` | Dónde trabajáis | Con una sola, no sale el bloque de zonas |
| `horario` | Días, franjas y festivos de la comunidad y del municipio (los nacionales ya se quitan solos). Si el sábado solo hay mañanas, ponlo en `dias` de cada franja | No sale el selector de día |
| `servicios` | Nombre, frase y foto | Sin fotos sale como lista |
| `precios` | Por hora, fijos y condiciones | No sale el bloque |
| `trabajos` | Foto, título y estancia | No sale la galería |
| `resenas` y `google` | Las de Google, tal cual | No sale el bloque |
| `equipo` | Nombre, qué hace y foto | No sale el bloque |
| `preguntas` | Pregunta y respuesta | No sale el bloque |
| `redes` | Enlaces completos | No salen |
| `web` | La dirección de la web | No deja publicar |
| `fiscal` y `legal` | Titular, NIF, domicilio y alojamiento | No deja publicar |
| `pasos` | Ya viene escrito; léelo y confirma que trabajáis así | No sale el bloque |

Para añadir otro servicio, reseña o trabajo, copia una línea `{ … },` entera y pégala debajo.

## 3. Las fotos

Tal como salen del móvil valen: la web las recorta, las aligera y les quita la ubicación. Solo tienen que ser `.jpg`, `.png` o `.webp`. Las `.heic` del iPhone se guardan antes como `.jpg`.

| Foto | Forma | Tamaño mínimo |
|---|---|---|
| Portada | Horizontal | 2000 × 1300 |
| Trabajos | Horizontal o vertical, con lo importante en el centro | 1400 × 1000 |
| Servicios | Horizontal o vertical | 1300 × 1500 |
| Pasos de la visita | Horizontal | 1200 × 900 |
| Fondo de las reseñas | Horizontal y oscura | 1800 × 1100 |
| Equipo | Vertical | 720 × 900 |
| Logo | `.svg`, o `.png` sin fondo, en color claro | 180 de alto |

Vídeos: `.mp4` o `.webm`, menos de 12 MB. Cada uno necesita también una foto, que es la que se ve antes de darle a reproducir.

**No uses las fotos de `ejemplo`**: no son trabajos de la empresa y la comprobación no las deja pasar.

## 4. Las reseñas

1. Abre la ficha en Google Maps y entra en **Reseñas**.
2. Copia nombre, estrellas, texto y fecha **sin retocar nada**.
3. En cada reseña, **Compartir** da su enlace: va en `enlace`.
4. El enlace general va en `google.ficha`. El de pedir reseñas está en el perfil de empresa, en **Pedir reseñas**: va en `google.escribir`.

Pon también alguna que no sea perfecta si la hay. No escribas reseñas propias: es ilegal.

## 5. Publicar

1. Con `npm run ver` en marcha, abre los textos legales (al final de la página) y léelos. Son un borrador: si algo no es así, que lo mire un gestor. Después, `legal.revisado: true`.
2. Pon `web.saleEnGoogle: true`. Mientras esté en `false`, la web lleva una etiqueta que le pide a Google que no la enseñe.
3. Arriba del todo, `modo: 'definitiva'`.
4. Pulsa Ctrl + C y escribe `npm run comprobar`. Dice qué falta y qué está mal, con el nombre del campo.
5. Escribe `npm run construir`. Si falta algo, no la monta y te dice qué es.
6. Sube el contenido de la carpeta `salida/definitiva` al alojamiento.
7. Abre la web en el móvil y pulsa el botón de WhatsApp y, si has puesto teléfono, el de llamar. Comprueba que el número es el vuestro.
