// Aviso legal, privacidad y cookies. Son un BORRADOR: alguien tiene que leerlos antes de publicar.
import { cabeza, cinta, marca, t, esc } from './plantilla.mjs';
import { FLECHA } from './iconos.mjs';

export function legales(C, { css, web }) {
  const { D } = C, F = D.fiscal, hay = v => String(v ?? '').trim();
  const pag = (archivo, titulo, cuerpo) => [archivo, `${cabeza(C, { titulo: `${titulo} · ${D.marca.nombre}`, descripcion: `${titulo} de ${D.marca.nombre}.`, url: web ? web + archivo : '', css, indexar: false })}
<body class="tx">${cinta(C)}<header class="cab"><a href="${C.base}index.html">${marca(C)}</a></header><main><h1>${titulo}</h1>${C.prueba || D.legal.revisado !== true ? '<p class="avd">Borrador. Hay que revisar este texto antes de publicar la web.</p>' : ''}${cuerpo}<a class="btn k" href="${C.base}index.html"><span>Volver a la web</span><b>${FLECHA}</b></a></main></body></html>`];
  const quien = `<ul><li>Titular: ${t(F.titular)}</li><li>NIF: ${t(F.nif)}</li><li>Domicilio: ${t(F.domicilio)}</li><li>Correo: ${t(D.contacto.correo)}</li>${C.conTel ? `<li>Teléfono: ${t(D.contacto.telefono)}</li>` : ''}${hay(F.registro) ? `<li>Registro: ${t(F.registro)}</li>` : ''}</ul>`;
  const wa = C.canal === 'whatsapp';
  const L = [
    pag('aviso-legal.html', 'Aviso legal', `<h2>Quién está detrás de esta web</h2>${quien}
<h2>Para qué sirve</h2><p>Esta web presenta los servicios de ${t(D.marca.nombre)} y las formas de contacto. Desde aquí no se contrata ni se paga nada: pedir presupuesto es solo el primer contacto y no obliga a nada.</p>
<h2>Precios</h2><p>El total de la calculadora corresponde a las horas elegidas. Si el trabajo necesita más o menos tiempo, el precio se acuerda antes de empezar. Los precios que empiezan por «Desde» dependen de cada caso.</p>
<h2>Textos y fotos</h2><p>Los textos, las fotos y el diseño no se pueden copiar ni usar en otros sitios sin permiso.</p>
<h2>Enlaces</h2><p>Hay enlaces a otras webs, como Google${wa ? ' o WhatsApp' : ''}. Lo que ocurre en ellas depende de esas empresas.</p>
<h2>Ley aplicable</h2><p>Se aplica la ley española. Si eres consumidor, los juzgados competentes son los que marque la ley para tu domicilio.</p>`),
    pag('privacidad.html', 'Privacidad', `<h2>Quién trata tus datos</h2>${quien}
<h2>Qué datos y para qué</h2><p>Esta web no tiene formularios. Si nos escribes o nos llamas, usamos tu nombre, tu teléfono o correo y lo que nos cuentes solo para contestarte, preparar un presupuesto y hacer el trabajo.</p>
<h2>Con qué permiso</h2><p>Porque nos lo pides tú para recibir un presupuesto o un servicio y, si llegas a ser cliente, por el contrato y las obligaciones fiscales.</p>
<h2>Cuánto tiempo</h2><p>Si no llegas a contratar, borramos la conversación cuando ya no hace falta. Si eres cliente, guardamos las facturas el tiempo que exige la ley.</p>
<h2>Con quién se comparten</h2><p>Con nadie, salvo obligación legal. ${wa ? 'Si usas WhatsApp, Meta trata tus datos según sus propias condiciones. ' : ''}La web está alojada en ${t(D.legal.alojamiento)}, que puede registrar tu dirección IP por seguridad.</p>
<h2>Tus derechos</h2><p>Puedes pedir ver, corregir o borrar tus datos, oponerte a que los usemos, limitar su uso o llevártelos a otro sitio. Escríbenos a ${t(D.contacto.correo)}. Si crees que no lo hemos hecho bien, puedes reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es" rel="noopener">aepd.es</a>).</p>`),
    pag('cookies.html', 'Cookies', `<p>Esta web no usa cookies ni guarda nada en tu dispositivo. Tampoco mide las visitas ni carga programas de otras empresas. Por eso no te pedimos permiso al entrar.</p>
<p>Al pulsar un enlace a ${wa ? 'WhatsApp, ' : ''}Google o una red social sales de esta web, y allí se aplican sus propias normas.</p><p>Si algún día se añade un contador de visitas, un mapa o un vídeo de otra empresa, esta página y el aviso al entrar tendrán que cambiar.</p>`),
  ];
  const abs = web || './';
  const C4 = { ...C, base: abs };
  L.push(['404.html', `${cabeza(C4, { titulo: `Página no encontrada · ${D.marca.nombre}`, descripcion: 'Esta página no existe.', url: '', css: css.replaceAll('url(letra', `url(${abs}letra`), indexar: false })}
<body class="tx"><header class="cab"><a href="${esc(abs)}">${marca(C4)}</a></header><main><h1>Aquí no hay nada.</h1><p style="margin-top:1rem">Esta página no existe o ha cambiado de sitio.</p><a class="btn k" href="${esc(abs)}"><span>Ir a la portada</span><b>${FLECHA}</b></a></main></body></html>`]);
  return L;
}
