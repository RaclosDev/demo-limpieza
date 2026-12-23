const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=matchMedia('(min-width:56.25em)'),lado=matchMedia('(min-width:56.25em),(max-height:480px) and (orientation:landscape)'),C=JSON.parse($('#cfg').textContent),suave=calm?'auto':'smooth';
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2});
$$('.lines').forEach(e=>io.observe(e));

/* avisos de la demostración */
if(C.prueba){const v=document.createElement('div');v.className='avi';v.setAttribute('role','status');document.body.append(v);let tt;
document.addEventListener('click',e=>{const a=e.target.closest('[data-aviso]');if(!a)return;e.preventDefault();const dl=$('#menu');if(dl.open)dl.close();v.textContent=a.dataset.aviso;v.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>v.classList.remove('on'),3200)})}
/* cambia el mensaje con el que se abre un botón de contacto */
const mensaje=(a,m)=>{const x=(C.saludo+' '+m).replace(/\u00a0/g,' ');if(C.prueba){if(C.canal=='telefono')return;a.dataset.aviso=`Aquí se abrirá ${C.canal=='whatsapp'?'WhatsApp':'un correo'} con: «${x}»`}else if(C.canal=='whatsapp')a.href=`https://wa.me/${C.wa}?text=${encodeURIComponent(x)}`;else if(C.canal=='correo')a.href=`mailto:${C.correo}?subject=${encodeURIComponent('Consulta desde la web')}&body=${encodeURIComponent(x)}`};

/* contacto siempre a la vista: la barra sale cuando no se ve ni el botón de la portada ni el del cierre */
{const d=$('.dock');let h=true;const v=new Set,u=()=>d.classList.toggle('on',!h&&!v.size);
const o=new IntersectionObserver(es=>{es.forEach(e=>v[e.intersectionRatio>=.5?'add':'delete'](e.target));h=false;u()},{threshold:[0,.5,.8]});$$('.hero .btn,#pedir').forEach(e=>o.observe(e))}

/* menú */
{const m=$('#menu');let t=0;$('#abrir').onclick=()=>{t=Date.now();m.showModal()};$('#cerrar').onclick=()=>Date.now()-t>400&&m.close();$$('nav a',m).forEach(a=>a.addEventListener('click',()=>m.close()));wide.addEventListener('change',()=>m.open&&m.close())}

/* al bajar: la foto del servicio sigue al texto y la luz se mueve */
{const li=$$('.sv li'),fo=$$('.sv .fo'),luz=$$('.luz'),bg=$('.hero .bg img');let cur=0,foto=0,cola=0;
const pon=n=>{if(n==cur)return;li[cur].classList.remove('on');li[n].classList.add('on');cur=n;const f=+li[n].dataset.f;if(f==foto||!fo.length)return;fo.forEach(e=>e.classList.remove('pv'));fo[foto].classList.add('pv');fo[foto].classList.remove('on');foto=f;fo[f].classList.remove('pv');fo[f].classList.add('on')};
const paso=()=>{cola=0;const y=innerHeight*(lado.matches?.5:.74),R=li.map(e=>e.getBoundingClientRect()),L=calm?[]:luz.map(e=>e.getBoundingClientRect());let b=0,d=1e9;R.forEach((r,i)=>{const q=Math.abs(r.top+r.height/2-y);if(q<d){d=q;b=i}});if(li.length)pon(b);L.forEach((r,i)=>{if(r.bottom>-200&&r.top<innerHeight+200)luz[i].style.setProperty('--y',(-r.top*.22).toFixed(1))})};
const pide=()=>{cola||=requestAnimationFrame(paso)};addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);pide()}

const calla=()=>$$('video').forEach(v=>v.pause());
/* tiras con flechas: solo se enseñan si hay algo que deslizar */
const tira=(id,ul)=>{const m=$(`[data-mandos=${id}]`);if(!m)return()=>{};let u=ul;const[a,b]=$$('button',m),c=$('span',m);
const pos=()=>{const p=parseFloat(getComputedStyle(u).scrollPaddingLeft)||0;return[...u.children].map(e=>e.offsetLeft-u.children[0].offsetLeft+(p-p))};
const ve=()=>{const x=pos(),fin=u.scrollLeft+u.clientWidth>=u.scrollWidth-4;const e=x.map((v,i)=>[v>=u.scrollLeft-8&&v+u.children[i].offsetWidth<=u.scrollLeft+u.clientWidth+8,i]).filter(y=>y[0]).map(y=>y[1]);let n=0;x.forEach((v,i)=>{if(v<=u.scrollLeft+40)n=i});const p=e[0]??n,z=e.at(-1)??n;m.hidden=u.scrollWidth-u.clientWidth<8;c.textContent=`${z>p?`${p+1} a ${z+1}`:p+1} de ${x.length}`;a.setAttribute('aria-disabled',u.scrollLeft<4);b.setAttribute('aria-disabled',fin)};
/* los toques rápidos se suman: se cuenta desde el destino, no desde donde va la animación */
let va=null,fin;const ir=d=>{const x=pos(),tope=u.scrollWidth-u.clientWidth;let s=va??u.scrollLeft;const q=d>0?x.find(v=>v>s+8):x.filter(v=>v<s-8).pop();va=Math.min(q??(d>0?tope:0),tope);u.scrollTo({left:va,behavior:suave});clearTimeout(fin);fin=setTimeout(()=>va=null,700)};
a.onclick=()=>ir(-1);b.onclick=()=>ir(1);let r=0;const ev=()=>{r||=requestAnimationFrame(()=>{r=0;ve()})};const usa=n=>{u.removeEventListener('scroll',ev);u=n;u.addEventListener('scroll',ev,{passive:true});ve()};addEventListener('resize',ev);usa(ul);return usa};
{const g=$$('.ga'),pn=$$('.pn'),tb=$$('.tabs button');if(g.length){const usa=tira('ga',g[0]);const abre=(i,f)=>{calla();tb.forEach((b,k)=>{b.setAttribute('aria-selected',k==i);b.tabIndex=k==i?0:-1;pn[k].classList.toggle('on',k==i);pn[k].classList.toggle('mov',k==i)});g[i].scrollLeft=0;tb[i].scrollIntoView({block:'nearest',inline:'center',behavior:suave});if(f)tb[i].focus({preventScroll:true});usa(g[i])};
tb.forEach((b,i)=>{b.onclick=()=>abre(i);b.onkeydown=e=>{const n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tb.length-1}[e.key];if(n!=null){e.preventDefault();abre((n+tb.length)%tb.length,1)}}})}}
{const e=$('.eq ul');if(e)tira('eq',e);const r=$('#rs');if(r){tira('rs',r);$$('.mas',r).forEach(b=>b.onclick=()=>{const q=b.previousElementSibling,x=q.classList.toggle('corta');b.textContent=x?'Leer entera':'Leer menos';b.setAttribute('aria-expanded',!x)})}}

/* las tiras que se deslizan se pueden mover también con el teclado */
{const s=$$('.st,.eq ul'),u=()=>s.forEach(e=>{if(e.scrollWidth>e.clientWidth+4)e.tabIndex=0;else e.removeAttribute('tabindex')});u();addEventListener('resize',u)}

/* dudas: la lista de preguntas se convierte en conversación */
{const ch=$('.ch'),qs=$('.qs');if(ch){const p=[...ch.children],Q=[];for(let i=0;i<p.length;i+=2)Q.push([p[i],p[i+1]]);let q=Promise.resolve();const espera=t=>new Promise(r=>setTimeout(r,t));
Q.slice(1).reverse().forEach(([a,b])=>{a.remove();b.remove();a.classList.add('nu');b.classList.add('nu');const x=document.createElement('button');x.type='button';x.innerHTML=a.innerHTML;x.onclick=()=>{const s=x.nextElementSibling;x.remove();s&&s.focus({preventScroll:true});q=q.then(async()=>{ch.append(a);const r=a.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight-200)a.scrollIntoView({block:'center',behavior:suave});if(!calm){await espera(250);const d=document.createElement('p');d.className='el pt nu';d.setAttribute('aria-hidden','true');d.innerHTML='<i></i><i></i><i></i>';ch.append(d);await espera(550);d.remove()}ch.append(b)})};qs.prepend(x)});addEventListener('beforeprint',()=>{Q.forEach(([a,b])=>a.isConnected||ch.append(a,b));$$('button',qs).forEach(x=>x.remove())})}}

/* foto ampliada: se desliza con el dedo y el botón de atrás la cierra */
{const F=$$('.ga a.ph');if(F.length&&window.HTMLDialogElement){let v,ul,usa,vuelve;if(history.state?.visor){const{y,cita}=history.state;history.replaceState({cita},'');history.scrollRestoration='auto';addEventListener('load',()=>requestAnimationFrame(()=>{if(scrollY<50)scrollTo({top:y,behavior:'instant'})}))}let vi=0,giro=0,alto=0;const crea=()=>{v=document.createElement('dialog');v.id='visor';v.setAttribute('aria-label','Foto ampliada');v.innerHTML='<div class="t"><button type="button" class="mn">Cerrar</button></div><ul class="vs" tabindex="0"></ul><div class="gn" data-mandos="visor" hidden></div>';$('.gn',v).innerHTML=$('[data-mandos=ga]').innerHTML;document.body.append(v);ul=$('ul',v);usa=tira('visor',ul);
/* al girar el móvil se queda en la misma foto */
ul.addEventListener('scroll',()=>{if(Date.now()>giro)vi=Math.round(ul.scrollLeft/ul.clientWidth)},{passive:true});const fija=()=>{if(v.open)ul.scrollTo({left:vi*ul.clientWidth,behavior:'instant'})};addEventListener('resize',()=>{giro=Date.now()+600;fija();setTimeout(fija,120);setTimeout(fija,400)});$('.mn',v).onclick=()=>v.close();v.addEventListener('close',()=>{if(history.state?.visor)history.back();vuelve?.focus({preventScroll:true});ul.textContent=''});addEventListener('popstate',()=>{if(v.open)v.close();if(history.scrollRestoration=='manual'){scrollTo({top:alto,behavior:'instant'});setTimeout(()=>history.scrollRestoration='auto',50)}});ul.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:0}[e.key];if(d!=null){e.preventDefault();$$('.gn button',v)[d].click()}}};
F.forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();if(!v)crea();if(v.open)return;calla();vuelve=a;const g=$$('a.ph',a.closest('ul'));g.forEach(x=>{const li=document.createElement('li'),im=new Image,p=document.createElement('p'),h=x.nextElementSibling,b=document.createElement('b');im.loading='lazy';im.src=x.href;im.alt=$('img',x).alt;b.textContent=h.textContent;p.append(b,h.nextElementSibling?.textContent??'');li.append(im,p);ul.append(li)});v.showModal();/* sin esto, al cerrar la página saltaría al ancla de la dirección */
alto=scrollY;history.scrollRestoration='manual';history.pushState({visor:1,y:alto,cita:history.state?.cita},'');vi=g.indexOf(a);ul.scrollLeft=ul.clientWidth*vi;usa(ul);ul.focus({preventScroll:true})}))}}

/* precio, día y horario acaban en un solo mensaje */
{const f=$('#calc'),dy=$('#dy'),hr=$('#hr'),b=$('#pedir'),hq=$('#horas'),R=$('#reservar'),eur=n=>n.toLocaleString('es-ES',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})+'\u00a0€';const previo=history.state?.cita??[];let horas='',dia,fr,elegido=false;
/* lo elegido se apunta en el historial de la pestaña, para que siga ahí al volver de otra página o recargar */
const apunta=()=>{if(!history.state?.visor)history.replaceState({cita:[elegido&&dia?dia.dataset.m:'',fr?[...hr.children].indexOf(fr):0,horas,f?[f.q?.value,f.h.value,f.c?.value]:[]]},'')};
/* todos los botones de contacto dicen lo mismo, y solo lo que se ha elegido */
const cita=()=>{const para=horas?` Para: ${horas}.`:'',t=fr?' '+fr.dataset.t:'',ven=dia?`¿Podéis venir el ${dia.dataset.m}${t}?${para}`:'',pre='Quería pedir presupuesto.'+para;if(dia&&C.canal!='telefono')$('span',b).textContent='Pedir '+dia.dataset.d+t;mensaje(b,ven||pre);$$('[data-pide]').forEach(a=>mensaje(a,elegido?ven:pre));apunta()};
if(f){const o=$('#total'),q=()=>C.precios[f.q?+f.q.value:0],cu=()=>f.h.value==1?'1 hora':f.h.value+' horas',txt=()=>{const{n,p}=q();return`${n}, ${cu()}${p?` (${eur(p*f.h.value)})`:''}${f.c?', '+f.c.value.toLowerCase():''}`},guarda=()=>{horas=txt();cita();if(!hq)return mensaje(R,`Quería pedir presupuesto. Para: ${horas}.`);hq.hidden=false;$('span',hq).textContent=horas};let val=q().p*f.h.value,raf;const pinta=v=>{o.textContent=eur(v);o.style.setProperty('--c',eur(q().p*f.h.value).length);o.className=''};
/* solo al rellenar: un tipo que aún no tiene precio */
const nada=()=>{cancelAnimationFrame(raf);val=0;o.className='hueco';o.textContent='00 €';$('#detalle').textContent='Falta el precio'};
const cabe=()=>{const[a,z]=q().r,l=$$('[name=h]',f);l.forEach(i=>i.parentNode.hidden=+i.value<a||+i.value>z);const v=+f.h.value,n=Math.min(Math.max(v,a),z);if(n!=v)l.find(i=>+i.value==n).checked=true};
f.addEventListener('change',()=>{cabe();guarda();const{p}=q();if(!p)return nada();const a=val,z1=p*f.h.value;$('#detalle').textContent=`${cu()} a ${eur(p)} la hora`;cancelAnimationFrame(raf);if(calm||a==z1){val=z1;return pinta(z1)}let t0;const k=n=>{t0??=n;const z=calm?1:Math.min((n-t0)/450,1);val=z<1?Math.round(a+(z1-a)*(1-(1-z)**4)):z1;pinta(val);if(z<1)raf=requestAnimationFrame(k)};raf=requestAnimationFrame(k)});f.onsubmit=e=>e.preventDefault();
/* al volver atrás, el navegador recuerda lo marcado: el total se pone al día */
addEventListener('pageshow',()=>{cabe();const{p}=q();if(p){val=p*f.h.value;pinta(val);$('#detalle').textContent=`${cu()} a ${eur(p)} la hora`}else nada();if($$('input',f).some(i=>i.checked!=i.defaultChecked))guarda()});
if(hq){R.addEventListener('click',guarda);$('button',hq).onclick=()=>{f.reset();cabe();const{p}=q();if(p){val=p*f.h.value;pinta(val);$('#detalle').textContent=`${cu()} a ${eur(p)} la hora`}else nada();horas='';hq.hidden=true;cita();b.focus({preventScroll:true})}}else mensaje(R,`Quería pedir presupuesto. Para: ${txt()}.`)}
/* los próximos cinco días de trabajo, sin festivos nacionales ni locales */
if(dy){const santo=y=>{const a=y%19,c=y/100|0,e=(19*a+c-(c>>2)-((c-((c+8)/25|0)+1)/3|0)+15)%30,f=(32+2*(c%4)+2*(y%100>>2)-e-y%100%4)%7,m=(a+11*e+22*f)/451|0,n=e+f-7*m+114,z=new Date(y,(n/31|0)-1,n%31+1);z.setDate(z.getDate()-2);return z.getDate()+'-'+(z.getMonth()+1)};
const fes=new Set(['1-1','6-1','1-5','15-8','12-10','1-11','6-12','8-12','25-12',...C.festivos.map(x=>x.split('-').map(Number).join('-'))]);fr=hr&&hr.children[0];
const pon=(g,x)=>[...g.children].forEach(y=>y.setAttribute('aria-pressed',y==x));
/* una franja puede ser solo de algunos días */
const cabe=()=>{if(!hr)return;const l=[...hr.children];l.forEach(x=>x.hidden=!!x.dataset.dias&&!x.dataset.dias.split(' ').includes(dia.dataset.n));if(fr.hidden)fr=l.find(x=>!x.hidden)??fr;pon(hr,fr)};
/* al elegir, el botón que lo pide queda a la vista */
const toca=()=>{elegido=true;cita();b.scrollIntoView({block:'nearest',behavior:suave})};
let hoy='';const llena=()=>{const d=new Date;if(d.toDateString()==hoy)return;hoy=d.toDateString();const antes=dia&&dia.dataset.m;dy.textContent='';
for(let i=0;i<60&&dy.children.length<5;i++){d.setDate(d.getDate()+1);const k=d.getDate()+'-'+(d.getMonth()+1);if(!C.dias.includes(d.getDay())||fes.has(k)||santo(d.getFullYear())==k)continue;const x=document.createElement('button'),n=d.toLocaleDateString('es-ES',{weekday:'long'});x.type='button';x.dataset.d=n+' '+d.getDate();x.dataset.n=d.getDay();x.dataset.m=n+' '+d.toLocaleDateString('es-ES',{day:'numeric',month:'long'});x.innerHTML=`<small>${n[0].toUpperCase()+n.slice(1,3)}</small><b>${d.getDate()}</b><span class="sr"> de ${d.toLocaleDateString('es-ES',{month:'long'})}</span>`;x.onclick=()=>{dia=x;pon(dy,x);cabe();toca()};dy.append(x)}
const l=[...dy.children];dia=l.find(x=>x.dataset.m==antes);if(!dia){dia=l[0];elegido=false}if(dia){pon(dy,dia);cabe();cita()}};
if(hr)[...hr.children].forEach(x=>x.onclick=()=>{fr=x;pon(hr,x);toca()});
llena();if(!dia)$('#cita').hidden=true;
{const[m,i,h,s]=previo,x=m&&[...dy.children].find(y=>y.dataset.m==m);if(x){dia=x;fr=hr&&(hr.children[i]??fr);elegido=true;pon(dy,x);cabe()}if(h){horas=h;[...'qhc'].forEach((n,k)=>{const r=$$(`[name=${n}]`,f).find(y=>y.value==s[k]);if(r)r.checked=true});hq.hidden=false;$('span',hq).textContent=h}if(x||h)cita()}
addEventListener('hashchange',apunta);
/* si la página se queda abierta de un día para otro, los días se ponen al día */
document.addEventListener('visibilitychange',()=>document.hidden||llena());addEventListener('pageshow',llena);addEventListener('focus',llena);dy.addEventListener('pointerdown',llena)}}

/* el nombre del cierre ocupa justo el ancho */
{const w=$('.wm:not(.largo)');if(w){const s=w.firstElementChild,aj=()=>{w.style.fontSize='';s.style.display='inline-block';const k=w.clientWidth/s.offsetWidth;w.style.fontSize=Math.min(parseFloat(getComputedStyle(w).fontSize)*k*.985,innerWidth*.26)+'px'};document.fonts.ready.then(aj);addEventListener('resize',aj)}}
