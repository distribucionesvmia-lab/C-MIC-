const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = n => n.toFixed(2).replace('.', ',') + '\u00a0€';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const CLAVE = 'comic-demo-';
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(CLAVE + k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(CLAVE + k, JSON.stringify(v)); } catch { memoria[k] = v; } };
const memoria = {};
$$(PEDIDOS ? '[data-sin-pedidos]' : '[data-con-pedidos]').forEach(e => e.remove());
let pedido = leer('cesta', []), agotados = PEDIDOS ? leer('agotados', []) : [];
let filtro = { cat: '', sin: [], orden: '' };
const nombreCorto = p => (p.num ? p.num + '. ' : '') + p.nombre;
const nombreCat = id => CATS.find(c => c[0] === id)[1];
const SINGULAR = { hamburguesas: 'Hamburguesa', baguettes: 'Baguette', sandwiches: 'Sándwich', combinados: 'Plato combinado', salsas: 'Salsa' };
const nombreTicket = p => (SINGULAR[p.cat] && !/^(Menú|Bocata)/.test(p.nombre) ? SINGULAR[p.cat] + ' ' : '') + nombreCorto(p);
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mover = () => quieto() ? 'auto' : 'smooth';

/* ---------- Movimiento ---------- */
const SUAVE = 'cubic-bezier(.2,.8,.2,1)', REBOTE = 'cubic-bezier(.3,1.5,.5,1)';
if (document.startViewTransition) document.documentElement.classList.add('vt');
let vtActual;
const conPaso = () => document.startViewTransition && !quieto();
// cambia el DOM con fn y deja que el navegador anime de un estado a otro
function transicion(tipo, fn) {
  if (!conPaso()) return fn();
  const raiz = document.documentElement; raiz.dataset.vt = tipo;
  const t = vtActual = document.startViewTransition(fn);
  t.ready.catch(() => {}); t.finished.catch(() => {}).finally(() => { if (vtActual === t) delete raiz.dataset.vt; });
}
// repinta y desliza cada pieza desde donde estaba hasta su sitio nuevo
function recolocar(sel, repinta) {
  if (quieto()) return repinta();
  const antes = new Map($$(sel).map(e => [e.dataset.id, e.getBoundingClientRect()]));
  repinta(); if (!antes.size) return;
  const cerca = r => r.width && r.bottom > -200 && r.top < innerHeight + 200;
  $$(sel).map(e => [e, e.getBoundingClientRect()]).forEach(([e, r]) => {
    const a = antes.get(e.dataset.id);
    if (a && (cerca(a) || cerca(r))) { const x = a.left - r.left, y = a.top - r.top; if (x || y) e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 380, easing: SUAVE }); }
    else if (!a && cerca(r)) e.animate([{ transform: 'scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: SUAVE });
  });
}
// el plato vuela hasta el botón del pedido
function volar(svg) {
  const b = $('.flotante'); if (!svg || quieto()) return;
  const a = svg.getBoundingClientRect(), z = b.getBoundingClientRect(); if (!a.width || !z.width) return;
  const c = svg.cloneNode(true); c.classList.add('vuela'); Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', viewTransitionName: 'none' }); document.body.append(c);
  const x = z.left + z.width / 2 - a.left - a.width / 2, y = z.top + z.height / 2 - a.top - a.height / 2;
  c.animate([{ transform: 'none' }, { transform: `translate(${x * .4}px,${y * .4 - 90}px) scale(.62) rotate(-8deg)`, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.12) rotate(10deg)`, opacity: .6 }], { duration: 560, easing: 'cubic-bezier(.45,.05,.6,1)' })
    .finished.catch(() => {}).then(() => { c.remove(); b.animate([{ transform: 'none' }, { transform: 'scale(1.09)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); });
}

/* ---------- Horario ---------- */
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
function ahora() { return new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' })); }
const hora = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function estado() {
  const d = ahora(), m = d.getHours() * 60 + d.getMinutes();
  if (d.getDay() === LOCAL.cerrado) return [false, 'Hoy martes cerramos. Mañana, cocina desde las 13:00'];
  const t = LOCAL.turnos.find(([a, b]) => m < b * 60);
  if (!t) return [false, 'La cocina abre a las 13:00 y a las 19:00. Martes, cerrado'];
  return m >= t[0] * 60 ? [true, t[0] === 13 ? 'Cocina abierta hasta las 16:00' : 'Cocina abierta ahora'] : [false, `Hoy abrimos cocina a las ${t[0]}:00`];
}
function huecos() { // horas de recogida del próximo día con cocina
  for (let i = 0; i < 3; i++) {
    const d = ahora(), min = i ? 0 : d.getHours() * 60 + d.getMinutes() + 20;
    d.setDate(d.getDate() + i);
    if (d.getDay() === LOCAL.cerrado) continue;
    const l = []; LOCAL.turnos.forEach(([a, b]) => { for (let m = a * 60 + 15; m <= b * 60; m += 15) if (m >= min) l.push(hora(m)); });
    if (l.length) return { dia: ['Hoy', 'Mañana', 'Pasado mañana'][i] + ', ' + DIAS[d.getDay()], horas: l };
  }
}

/* ---------- Portada ---------- */
const especial = porId.hamburguesas8; let fueraEsp = [];
function portada() {
  const e = estado(); $('#estado').className = 'estado ' + (e[0] ? 'si' : ''); $('#estado').textContent = e[1];
  let pts = ''; const N = 15; for (let i = 0; i < N * 2; i++) { const r = i % 2 ? 138 : [196, 178, 190][i / 2 % 3], a = Math.PI * i / N - .1; pts += `${200 + r * Math.cos(a)},${200 + r * Math.sin(a)} `; }
  $('.estallido').innerHTML = `<polygon points="${pts}" fill="#FFDB1E" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/>`;
  const r = pila(especial.ing, 'burger', { paso: 23 });
  $('#abierta').innerHTML = `<div class="b-dib">${r.svg}</div><div class="b-tags">${r.pos.map(([k, y], i) => `<button data-k="${k}" style="--i:${i};top:${(y / r.alto * 100).toFixed(2)}%" ${!PEDIDOS ? 'disabled class="fija"' : ING[k][1] ? 'aria-pressed="true"' : 'disabled'}>${ING[k][0]}</button>`).join('')}</div>`;
}
$('#abierta').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k, q = !fueraEsp.includes(k);
  fueraEsp = q ? [...fueraEsp, k] : fueraEsp.filter(x => x !== k);
  b.setAttribute('aria-pressed', !q); $(`#abierta .capa[data-k="${k}"]`).classList.toggle('fuera', q);
});
if (PEDIDOS) $('#anadir-especial').onclick = () => { if (agotados.includes(especial.id)) return toast('El especial COMIC está agotado hoy'); anadir({ id: especial.id, n: 1, sin: [...fueraEsp], pan: 0, op: 0 }, $('#abierta svg')); };

/* ---------- Viñetas de la cocina ---------- */
function vinetas() {
  const carne = (x, y) => `<g transform="translate(${x} ${y}) scale(.9 1.75)">${volumen(CAPA.carne[1](0))}</g>`;
  const humo = [96, 190, 284].map((x, i) => `<path class="humo" style="--i:${i}" d="M${x} 118q-16 -18 0 -36t0 -36" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`).join('');
  $('#v-plancha').innerHTML = `<svg viewBox="0 0 380 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${humo}${carne(2, 130)}${carne(186, 130)}<rect x="-30" y="164" width="440" height="24" rx="4" fill="#8C988A" ${T}/><rect x="-30" y="188" width="440" height="90" fill="#3A4437" ${T}/>${[70, 190, 310].map(x => `<circle cx="${x}" cy="219" r="14" fill="#C92C1B" ${T}/><path d="M${x} 219v-9" ${T}/>`).join('')}</svg>`;
  const h = (id, x, y, e, g) => `<svg x="${x}" y="${y}" width="${e}" height="${e}" overflow="visible"><g transform="rotate(${g} ${e / 2} ${e / 2})">${dibujo(porId[id]).replace('<svg', `<svg width="${e}" height="${e}" overflow="visible"`)}</g></svg>`;
  $('#v-caseras').innerHTML = `<svg viewBox="0 0 380 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${h('hamburguesas4', 28, 40, 170, -7)}${h('hamburguesas8', 184, 32, 178, 6)}</svg>`;
}

/* ---------- Carta ---------- */
const NOQUIERO = [['cebolla', 'cebolla'], ['tomate', 'tomate'], ['pepinillo', 'pepinillo'], ['beicon', 'beicon'], ['queso', 'queso'], ['mahonesa', 'mahonesa']];
CARTA.forEach(p => {
  const claves = p.ing.flatMap(k => k === '*' ? p.elige[1].map(o => o[1]).filter(Boolean) : k);
  p.lleva = [...new Set(p.ing.filter(k => k !== '*'))];
  // si hay que elegir y todas las opciones llevan algo, cuenta como que lo lleva
  if (p.elige) Object.values(IMPLICA).flat().forEach(k => { if (p.elige[1].every(o => o[1] === k)) p.lleva.push(k); });
  p.texto = llano([p.nombre, p.desc, nombreCat(p.cat), claves.map(k => ING[k]?.[0] || '').join(' '), p.tags || '', p.cat === 'baguettes' && p.nombre !== 'Bocata pizza' ? 'sin gluten celiaco celiacos' : '', p.cat === 'sandwiches' ? 'sandwich' : ''].join(' '));
});
const lleva = (p, k) => (IMPLICA[k] || [k]).filter(x => p.lleva.includes(x));
// un plato se descarta solo si lo que no quieres no se puede quitar
const quitar = (p, sin) => [...new Set(sin.flatMap(k => lleva(p, k)))];
const imposible = (p, sin) => { const q = quitar(p, sin); return q.some(x => !quitables(p).includes(x)) || (q.length && q.length >= p.lleva.length) || sin.some(k => !IMPLICA[k] && !lleva(p, k).length && p.texto.includes(k)); };
let sinAhora = [], glutenAhora = false; // lo que se está pidiendo quitar en la búsqueda
const raiz = w => w.length > 4 ? w.replace(/(es|s)$/, '') : w;
function casi(texto, w) { // tolera una letra cambiada, de más o de menos
  if (texto.includes(w)) return true; if (w.length < 5) return false;
  return texto.split(/[^a-z0-9]+/).some(t => {
    t = raiz(t);
    if (Math.abs(t.length - w.length) > 1) return false;
    let i = 0; while (i < w.length && t[i] === w[i]) i++;
    return w.slice(i + 1) === t.slice(i + 1) || w.slice(i + 1) === t.slice(i) || w.slice(i) === t.slice(i + 1);
  });
}
function buscar(texto) {
  let q = llano(texto).trim(), max = Infinity; const sin = [...filtro.sin];
  q = q.replace(/(?:menos de|hasta|por)\s+(\d+(?:[.,]\d+)?)\s*(?:€|euros?)?/, (_, n) => { max = +n.replace(',', '.'); return ' '; });
  q = q.replace(/\b(meno|menos|menos d|menos de|hasta)\s*$/, ' '); // aún está escribiendo el precio
  const gluten = /sin gluten/.test(q); q = q.replace(/sin gluten/, ' ');
  q = q.replace(/\bsin ([a-z]+)(?: (?:ni|y) ([a-z]+))?/g, (_, a, b) => { [a, b].filter(Boolean).forEach(w => { if (w.length < 3) return; const c = Object.keys(IMPLICA).find(k => k === w || k === raiz(w) || k.startsWith(w)) || raiz(w); sin.push(c); }); return ' '; });
  const pal = q.split(/[^a-z0-9]+/).filter(w => w && !['con', 'de', 'y', 'o', 'la', 'el', 'una', 'un', 'los', 'las', 'sin'].includes(w)).map(raiz);
  const base = CARTA.filter(p => (!gluten || p.texto.includes('sin gluten')) && !imposible(p, sin) && (max === Infinity || (p.precio !== null && p.precio <= max)));
  sinAhora = [...new Set(sin)]; glutenAhora = gluten;
  let r = base.filter(p => pal.every(w => p.texto.includes(w)));
  if (!r.length && pal.length) r = base.filter(p => pal.every(w => casi(p.texto, w)));
  return r;
}
const lista = ks => ks.map(k => ING[k][0].toLowerCase()).join(', ').replace(/, ([^,]+)$/, ' ni $1');
const ANCHAS = ['hamburguesas8', 'hamburguesas10', 'perritos1', 'perritos2', 'raciones1', 'raciones2', 'raciones7'];
const vineta = (p, pagina) => {
  const ago = agotados.includes(p.id), c = CATS.find(c => c[0] === p.cat)[2];
  const pizza = pagina && p.nombre === 'Bocata pizza', forma = pizza ? ' entera' : pagina && ANCHAS.includes(p.id) ? ' ancha' : '';
  return `<article class="vineta${ago ? ' agotado' : ''}${forma}" data-id="${p.id}" style="--c:${c}"><div class="dib">${p.num ? `<span class="num">${p.num}</span>` : ''}${pizza ? p.elige[1].map(o => dibujo(p, [o[1]])).join('') : dibujo(p)}</div><div class="txt"><h4>${p.nombre}</h4>${p.desc ? `<p>${p.desc}</p>` : ''}${quitar(p, sinAhora).length ? `<p class="te-lo">${PEDIDOS ? 'Te lo hacemos' : 'Pídelo'} sin ${lista(quitar(p, sinAhora))}</p>` : ''}</div><div class="pie">${p.precio === null ? '<span class="consulta">Consultar precio</span>' : `<strong>${eur(p.precio)}</strong>${ago ? '<span class="consulta">Agotado hoy</span>' : !PEDIDOS ? (panes(p) || p.elige || p.ing.length > 1 ? `<button class="mas" data-plato="${p.id}" aria-label="Ver ${esc(nombreTicket(p))}">Ver</button>` : '') : `<button class="mas" data-plato="${p.id}" aria-label="Añadir ${esc(nombreTicket(p))}">Añadir</button>`}`}</div></article>`;
};
const pintarCarta = () => recolocar('#lista .vineta', repintarCarta);
function repintarCarta() {
  const q = $('#q').value, res = buscar(q), activo = q.trim() || filtro.sin.length;
  $$('#cats button').forEach(b => { const id = b.dataset.cat, c = id ? res.filter(p => p.cat === id).length : res.length; b.setAttribute('aria-pressed', filtro.cat === id); b.classList.toggle('cero', !c); $('i', b).textContent = activo ? ' ' + c : ''; });
  let l = filtro.cat ? res.filter(p => p.cat === filtro.cat) : res;
  $('#resumen').textContent = activo && l.length ? `${l.length} ${l.length === 1 ? 'plato' : 'platos'}` : '';
  if (!l.length) {
    $('#lista').innerHTML = `<div class="vacio"><p>No hay ningún plato con eso${filtro.cat ? ' en ' + nombreCat(filtro.cat).toLowerCase() : ''}.</p>${filtro.cat && res.length ? `<button class="btn tinta" data-cat="">Buscar en toda la carta (${res.length})</button>` : '<button class="btn tinta" id="limpiar">Quitar la búsqueda y los filtros</button>'}</div>`; return;
  }
  if (filtro.orden) {
    l = l.filter(p => p.precio !== null).sort((a, b) => (a.precio - b.precio) * (filtro.orden === 'sube' ? 1 : -1));
    $('#lista').innerHTML = `<div class="pagina">${l.map(p => vineta(p)).join('')}</div>`; return;
  }
  $('#lista').innerHTML = CATS.map(([id, n, color, nota]) => { const x = l.filter(p => p.cat === id); return x.length ? `<section class="grupo" id="c-${id}" style="--c:${color}"><h3>${n}</h3>${nota ? `<p class="nota">${nota}</p>` : ''}<div class="pagina">${x.map(p => vineta(p, !activo)).join('')}</div></section>` : ''; }).join('');
}
$('#sin').innerHTML = NOQUIERO.map(([k, n]) => `<button data-sin="${k}" aria-pressed="false">${n}</button>`).join('');
$('#cats').innerHTML = [['', 'Todo'], ...CATS].map(([id, n, c]) => `<button data-cat="${id}"${id ? ` style="--c:${c}"` : ''}>${id ? dibujo(CARTA.find(p => p.cat === id)) : ''}<span>${n}<i></i></span></button>`).join('');
$('#q').oninput = pintarCarta;
$('#orden').onchange = e => { filtro.orden = e.target.value; pintarCarta(); };
$('#carta').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.cat !== undefined) { filtro.cat = b.dataset.cat; pintarCarta(); $(`#cats [data-cat="${filtro.cat}"]`).focus({ preventScroll: true }); const y = $('#lista').getBoundingClientRect().top + scrollY - $('.buscador').offsetHeight - $('.filtros').offsetHeight - 40; if (scrollY > y) scrollTo({ top: y, behavior: 'auto' }); verCat(); }
  else if (b.dataset.sin) { const k = b.dataset.sin, on = !filtro.sin.includes(k); filtro.sin = on ? [...filtro.sin, k] : filtro.sin.filter(x => x !== k); b.setAttribute('aria-pressed', on); pintarCarta(); }
  else if (b.id === 'limpiar') { filtro.sin = []; filtro.cat = ''; $('#q').value = ''; $$('#sin button').forEach(x => x.setAttribute('aria-pressed', false)); pintarCarta(); $('#q').focus(); }
  else if (b.dataset.plato) { const p = porId[b.dataset.plato]; !PEDIDOS || panes(p) || p.elige || quitables(p).length ? abrirPlato(p) : anadir({ id: p.id, n: 1, sin: [], pan: 0, op: 0 }, dibujoDe(p.id)); }
});
function verCat() { const a = $('#cats [aria-pressed="true"]'), c = $('#cats'); if (a) c.scrollLeft = a.offsetLeft - c.offsetWidth / 2 + a.offsetWidth / 2; }

/* ---------- Personalizar plato ---------- */
const panes = p => { const l = PANES[p.cat]; return !l || p.nombre === 'Bocata pizza' ? null : p.pan === 'chapata' ? [['Chapata', 0, 'chapata'], ['Pan sin gluten', 2, 'baguette']] : l; };
const quitables = p => p.cat === 'salsas' ? [] : p.lleva.filter(k => ING[k][1] && p.lleva.length > 1);
const precioDe = l => { const p = porId[l.id]; return p.precio + (panes(p)?.[l.pan][1] || 0) + (p.elige?.[1][l.op][2] || 0); };
const opcionesDe = l => { const p = porId[l.id], o = []; if (l.pan) o.push(panes(p)[l.pan][0]); if (p.elige) o.push(p.elige[1][l.op][0]); l.sin.forEach(k => o.push('Sin ' + ING[k][0].toLowerCase())); if (l.nota) o.push('Nota: ' + l.nota); return o; };
let linea, turno;
const dibujoDe = id => $(`#lista [data-id="${id}"] .dib svg`);
// el dibujo de la viñeta crece hasta ser el de la ficha, y al cerrar vuelve a su sitio
function abrirPlato(p) {
  if (!conPaso()) return montarPlato(p);
  const de = dibujoDe(p.id); if (de) de.style.viewTransitionName = 'plato';
  transicion('plato', () => { if (de) de.style.viewTransitionName = ''; montarPlato(p); $('#d-plato .d-dib svg').style.viewTransitionName = 'plato'; });
}
function cerrarPlato() {
  const d = $('#d-plato'), a = dibujoDe(linea.id); if (!d.open) return; clearTimeout(turno); if (!conPaso()) return d.close();
  const r = a?.getBoundingClientRect(), vuelve = r && r.bottom > 0 && r.top < innerHeight;
  $('.d-dib svg', d).style.viewTransitionName = vuelve ? 'plato' : '';
  transicion('plato', () => { d.close(); $('.d-dib svg', d).style.viewTransitionName = ''; if (vuelve) { a.style.viewTransitionName = 'plato'; vtActual?.finished.catch(() => {}).finally(() => { a.style.viewTransitionName = ''; }); } });
}
function montarPlato(p) {
  const pn = panes(p); linea = { id: p.id, n: 1, sin: PEDIDOS ? quitar(p, sinAhora) : [], pan: glutenAhora && pn ? Math.max(0, pn.findIndex(o => o[0] === 'Pan sin gluten')) : 0, op: 0, nota: '' };
  const q = PEDIDOS ? quitables(p) : [], d = $('#d-plato');
  d.innerHTML = `<form method="dialog"><button class="cerrar" value="x" aria-label="Cerrar">✕</button><div class="d-dib" style="--c:${CATS.find(c => c[0] === p.cat)[2]}"></div><div class="d-cuerpo"><h2 tabindex="-1" autofocus>${nombreCorto(p)}</h2>${p.desc ? `<p>${p.desc}</p>` : ''}
  ${p.elige ? `<fieldset><legend>${p.elige[0]}</legend>${p.elige[1].map((o, i) => `<label class="op"><input type="radio" name="op" value="${i}" ${i ? '' : 'checked'}><span>${o[0]}${o[2] ? ' +' + eur(o[2]) : ''}</span></label>`).join('')}</fieldset>` : ''}
  ${pn ? `<fieldset><legend>Pan</legend>${pn.map((o, i) => `<label class="op"><input type="radio" name="pan" value="${i}" ${i === linea.pan ? 'checked' : ''}><span>${o[0]}${o[1] ? ' +' + eur(o[1]) : ''}</span></label>`).join('')}</fieldset>` : ''}
  ${q.length ? `<fieldset><legend>Lleva (toca para quitar)</legend>${q.map(k => `<label class="op con"><input type="checkbox" name="con" value="${k}" ${linea.sin.includes(k) ? '' : 'checked'}><span>${ING[k][0]}</span></label>`).join('')}</fieldset>` : ''}
  ${PEDIDOS ? '<label class="nota-l">Nota para la cocina <input name="nota" maxlength="120" placeholder="Por ejemplo: muy hecha"></label>' : ''}</div>
  ${PEDIDOS ? '' : '<div class="d-pie"><output class="d-precio"></output><a class="btn amarillo" href="tel:+34983802120">Llamar para pedir</a></div>'}<div class="d-pie"${PEDIDOS ? '' : ' hidden'}><div class="cant"><button type="button" data-n="-1" aria-label="Uno menos">−</button><output>1</output><button type="button" data-n="1" aria-label="Uno más">+</button></div><button type="button" class="btn amarillo" id="d-ok"></button></div></form>`;
  refrescar(); d.showModal();
}
// quita o añade capas: la que sobra sale, las demás se asientan
function redibujar(html) {
  const caja = $('#d-plato .d-dib'), viejo = $('svg', caja); clearTimeout(turno);
  if (!viejo || quieto()) { caja.innerHTML = html; return; }
  const nuevo = document.createElement('div'); nuevo.innerHTML = html;
  const claves = s => { const n = {}; return new Map($$('[data-k]', s).map(e => { const k = e.dataset.k; n[k] = (n[k] || 0) + 1; return [k + n[k], e]; })); };
  const a = claves(viejo), b = claves(nuevo), sobran = [...a].filter(([k]) => !b.has(k));
  sobran.forEach(([, e]) => e.classList.add('fuera'));
  turno = setTimeout(() => {
    const antes = new Map([...a].map(([k, e]) => [k, e.getBoundingClientRect().top]));
    caja.innerHTML = html; const s = $('svg', caja), esc = s.getScreenCTM()?.a || 1;
    claves(s).forEach((e, k) => {
      if (e.classList.contains('pieza')) { if (!antes.has(k)) e.animate([{ opacity: 0 }, { opacity: 1 }], 220); return; }
      const y = antes.has(k) ? (antes.get(k) - e.getBoundingClientRect().top) / esc : -60;
      if (Math.abs(y) > .5) e.animate([{ transform: `translateY(${y}px)`, opacity: antes.has(k) ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: REBOTE });
    });
  }, sobran.length ? 170 : 0);
}
function refrescar() {
  const p = porId[linea.id], pn = panes(p);
  const ing = p.ing.map(k => k === '*' ? p.elige[1][linea.op][1] : k).filter(k => k && !linea.sin.includes(k));
  const html = dibujo(p, ing, pn?.[linea.pan][2]); if (html !== refrescar.ultimo || !$('#d-plato .d-dib svg')) { refrescar.ultimo = html; redibujar(html); }
  if (!PEDIDOS) { $('.d-precio').textContent = eur(precioDe(linea)); return; }
  $('#d-plato output').textContent = linea.n; $('#d-ok').textContent = `Añadir, ${eur(precioDe(linea) * linea.n)}`;
}
$('#d-plato').addEventListener('input', e => { const f = $('#d-plato form'); linea.op = +(f.elements.op?.value || 0); linea.pan = +(f.elements.pan?.value || 0); linea.sin = $$('[name=con]:not(:checked)', f).map(x => x.value); linea.nota = f.elements.nota?.value.trim() || ''; if (e.target.name !== 'nota') refrescar(); });
$('#d-plato').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.preventDefault(); });
$('#d-plato').addEventListener('click', e => { const b = e.target.closest('button'); if (e.target === e.currentTarget) return cerrarPlato(); if (!b) return; if (b.classList.contains('cerrar')) { e.preventDefault(); return cerrarPlato(); } if (b.dataset.n) { linea.n = Math.min(20, Math.max(1, linea.n + +b.dataset.n)); refrescar(); } if (b.id === 'd-ok') { const s = $('#d-plato .d-dib svg'), r = s.getBoundingClientRect(), c = s.cloneNode(true); clearTimeout(turno); $('#d-plato').close(); c.getBoundingClientRect = () => r; anadir(linea, c); } });
$('#d-plato').addEventListener('cancel', e => { e.preventDefault(); cerrarPlato(); });

/* ---------- Pedido ---------- */
let aviso; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('ve'); clearTimeout(aviso); aviso = setTimeout(() => e.classList.remove('ve'), 2200); }
const firma = l => JSON.stringify([l.id, l.pan, l.op, [...l.sin].sort(), l.nota || '']);
const totalDe = ls => ls.reduce((s, l) => s + precioDe(l) * l.n, 0), unidades = ls => ls.reduce((s, l) => s + l.n, 0);
function anadir(l, svg) { const y = pedido.find(x => firma(x) === firma(l)); y ? y.n += l.n : pedido.push({ ...l }); cesta(); volar(svg); toast(`${porId[l.id].nombre}: añadido a tu pedido`); }
function cesta() { if (!PEDIDOS) return; guardar('cesta', pedido); const n = unidades(pedido); $('#n-pedido').textContent = n; const f = $('.flotante'); f.hidden = !n; f.textContent = `Ver pedido (${n}), ${eur(totalDe(pedido))}`; }
let datos = { nombre: '', tel: '', hora: '' };
function abrirPedido() { pintarPedido(); const d = $('#d-pedido'); if (!d.open) d.showModal(); }
function pintarPedido() {
  const h = huecos();
  $('#d-pedido').innerHTML = `<form novalidate><button type="button" class="cerrar" data-x aria-label="Cerrar">✕</button><h2>Tu pedido</h2>${!pedido.length ? '<p>Todavía no has añadido nada.</p><button type="button" class="btn amarillo" data-x>Ver la carta</button>' : `
  <ul class="lineas">${pedido.map((l, i) => `<li><div><strong>${nombreTicket(porId[l.id])}</strong>${opcionesDe(l).map(o => `<small>${esc(o)}</small>`).join('')}${agotados.includes(l.id) ? '<em>Agotado hoy, quítalo del pedido</em>' : ''}</div><span>${eur(precioDe(l) * l.n)}</span><div class="cant"><button type="button" data-i="${i}" data-n="-1" aria-label="${l.n === 1 ? 'Quitar' : 'Uno menos'}">−</button><output>${l.n}</output><button type="button" data-i="${i}" data-n="1" aria-label="Uno más">+</button></div></li>`).join('')}</ul>
  <p class="total"><span>Total</span><strong>${eur(totalDe(pedido))}</strong></p>
  <h3>Recoger en Calle Lobato, 1</h3>
  <label>Hora (${h.dia})<select name="hora">${h.horas.map(x => `<option${x === datos.hora ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
  <label>Nombre<input name="nombre" autocomplete="given-name" maxlength="40" value="${esc(datos.nombre)}"><em></em></label>
  <label>Teléfono<input name="tel" type="tel" autocomplete="tel" maxlength="16" value="${esc(datos.tel)}"><em></em></label>
  <p class="nota">Pagas en el local al recogerlo.</p>
  <button class="btn amarillo ancho">Enviar pedido</button><p class="nota">Esto es una demostración: el pedido se queda en este dispositivo y no llega al restaurante.</p>`}</form>`;
}
$('#d-pedido').addEventListener('input', e => { if (e.target.name) { datos[e.target.name] = e.target.value; const em = e.target.parentNode.querySelector('em'); if (em) em.textContent = ''; } });
$('#d-pedido').addEventListener('click', e => {
  if (e.target === e.currentTarget) return e.currentTarget.close();
  const b = e.target.closest('button,a'); if (!b) return;
  if (b.dataset.x !== undefined) $('#d-pedido').close();
  if (b.dataset.n) { const i = +b.dataset.i; pedido[i].n += +b.dataset.n; if (pedido[i].n < 1) pedido.splice(i, 1); cesta(); pintarPedido(); ($(`#d-pedido [data-i="${i}"][data-n="${b.dataset.n}"]`) || $('#d-pedido .cerrar')).focus(); }
});
$('#d-pedido').addEventListener('submit', e => {
  e.preventDefault(); if (!pedido.length) return; const f = e.target, mal = [];
  if (pedido.some(l => agotados.includes(l.id))) { pintarPedido(); $('#d-pedido').scrollTo(0, 0); return; }
  if (!f.nombre.value.trim()) mal.push([f.nombre, 'Escribe tu nombre para llamarte al recoger']);
  if (!/^(\+34)?[6789]\d{8}$/.test(f.tel.value.replace(/[\s.-]/g, ''))) mal.push([f.tel, 'Escribe un teléfono de 9 cifras']);
  mal.forEach(([c, t]) => { c.nextElementSibling.textContent = t; }); if (mal.length) return mal[0][0].focus();
  const ps = pedidos(), n = Math.max(0, ...ps.map(p => p.num)) + 1;
  const nuevo = { num: n, nombre: f.nombre.value.trim(), tel: f.tel.value.trim(), hora: f.hora.value, llega: Date.now(), estado: 'nuevo', lineas: pedido };
  guardar('pedidos', [...ps, nuevo]); pedido = []; cesta(); recien = n;
  $('#d-pedido').innerHTML = `<form><button type="button" class="cerrar" data-x aria-label="Cerrar">✕</button><h2>Pedido ${n} enviado</h2><p>${esc(nuevo.nombre)}, lo tendrás listo a las ${nuevo.hora} en Calle Lobato, 1. Total: ${eur(totalDe(nuevo.lineas))}.</p><p class="nota">Es una demostración: nadie va a prepararlo.</p><a class="btn amarillo ancho" href="#/panel" data-x>Ver cómo le llega al restaurante</a></form>`;
  $('#d-pedido a').focus();
});

/* ---------- Panel del restaurante ---------- */
let recien = 0, sonido = false, audio;
const ejemplos = () => { const m = 6e4, t = Date.now(), h = huecos().horas; return [
  { num: 1, nombre: 'Lucía', tel: '600 000 001', hora: h[0], llega: t - 14 * m, estado: 'cocina', lineas: [{ id: 'combinados5', n: 1, sin: [], pan: 0, op: 0 }, { id: 'raciones8', n: 1, sin: [], pan: 0, op: 4 }] },
  { num: 2, nombre: 'Marcos', tel: '600 000 002', hora: h[1] || h[0], llega: t - 6 * m, estado: 'nuevo', lineas: [{ id: 'hamburguesas8', n: 2, sin: ['cebolla', 'pepinillo'], pan: 0, op: 0 }, { id: 'baguettes7', n: 1, sin: [], pan: 1, op: 0 }] },
  { num: 3, nombre: 'Elena', tel: '600 000 003', hora: h[0], llega: t - 25 * m, estado: 'listo', lineas: [{ id: 'sandwiches4', n: 1, sin: ['mahonesa'], pan: 0, op: 0 }] }]; };
const pedidos = () => leer('pedidos', null) || memoria.pedidos || (guardar('pedidos', ejemplos()), leer('pedidos', memoria.pedidos));
const FASES = [['nuevo', 'Nuevos', 'Empezar a preparar', 'cocina'], ['cocina', 'En cocina', 'Marcar como listo', 'listo'], ['listo', 'Listos para recoger', 'Entregado', 'hecho']];
let pest = 'pedidos';
const pintarPanel = () => recolocar('#v-panel .ticket', repintarPanel);
function repintarPanel() {
  const ps = pedidos();
  $('#v-panel').innerHTML = `<header class="pan-cab"><h1>Pedidos de Cómic</h1><div class="pest" role="group" aria-label="Vista"><button data-p="pedidos" aria-pressed="${pest === 'pedidos'}">Pedidos</button><button data-p="agotado" aria-pressed="${pest === 'agotado'}">Marcar agotados</button></div><p><strong>${ps.length}</strong> pedidos, <strong>${eur(ps.reduce((s, p) => s + totalDe(p.lineas), 0))}</strong></p><button data-son aria-pressed="${sonido}">Sonido ${sonido ? 'activado' : 'apagado'}</button></header>` +
  (pest === 'pedidos' ? `<div class="fases">${FASES.map(([f, n, acc, sig]) => { const l = ps.filter(p => p.estado === f).sort((a, b) => a.hora.localeCompare(b.hora)); return `<section><h2>${n} <span>${l.length}</span></h2>${l.map(p => `<article class="ticket${p.num === recien ? ' recien' : ''}" data-id="${p.num}"><header><strong>${p.num}. ${esc(p.nombre)}</strong><time>${p.hora}</time></header><ul>${p.lineas.map(x => `<li><b>${x.n}×</b> <div>${nombreTicket(porId[x.id])}${opcionesDe(x).map(o => `<mark${/^Sin /.test(o) ? ' class="sin"' : ''}>${esc(o)}</mark>`).join('')}</div></li>`).join('')}</ul><p><a href="tel:${esc(p.tel.replace(/[^\d+]/g, ''))}">${esc(p.tel)}</a><strong>${eur(totalDe(p.lineas))}</strong></p><button data-ped="${p.num}" data-sig="${sig}">${acc}</button></article>`).join('') || '<p class="nada">Ningún pedido aquí.</p>'}</section>`; }).join('')}</div>`
  : `<div class="agot"><p>Lo que marques aquí deja de poder pedirse en la web al momento.</p>${CATS.filter(c => c[0] !== 'postres').map(([id, n]) => `<fieldset><legend>${n}</legend>${CARTA.filter(p => p.cat === id).map(p => `<label class="op"><input type="checkbox" value="${p.id}" ${agotados.includes(p.id) ? 'checked' : ''}><span>${nombreCorto(p)}</span></label>`).join('')}</fieldset>`).join('')}</div>`) +
  `<p class="pan-pie">Panel de demostración con pedidos inventados. Haz un pedido en la web y aparecerá aquí. <button data-reset>Volver a los pedidos de ejemplo</button></p>`;
}
$('#v-panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.p) pest = b.dataset.p;
  if (b.dataset.son !== undefined) { sonido = !sonido; if (sonido) pitar(); }
  if (b.dataset.ped) guardar('pedidos', pedidos().map(p => p.num === +b.dataset.ped ? { ...p, estado: b.dataset.sig } : p));
  if (b.dataset.reset !== undefined) { recien = 0; agotados = []; guardar('agotados', agotados); guardar('pedidos', ejemplos()); pintarCarta(); }
  pintarPanel();
});
$('#v-panel').addEventListener('change', e => { agotados = $$('.agot input:checked').map(x => x.value); guardar('agotados', agotados); pintarCarta(); });
function pitar() { try { audio ||= new AudioContext(); [0, .18].forEach((t, i) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = i ? 1175 : 880; g.gain.setValueAtTime(.2, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + t + .3); o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .3); }); } catch { } }
addEventListener('storage', e => { // la web y el panel abiertos en dos ventanas
  if (e.key === CLAVE + 'pedidos') { const ps = pedidos(), u = ps.at(-1), antes = e.oldValue ? JSON.parse(e.oldValue).length : 0; if (u && ps.length > antes) { recien = u.num; if (sonido) pitar(); } if (!$('#v-panel').hidden) pintarPanel(); }
  if (e.key === CLAVE + 'agotados') { agotados = leer('agotados', []); pintarCarta(); }
});

/* ---------- Oferta ---------- */
function pintarOferta() {
  const V = VENDEDOR, precio = x => x ? `<p class="precio">${esc(x)}</p>` : '';
  $('#v-oferta').innerHTML = `
  <section class="of-cab"><div><h1>Una web nueva para Cómic${PEDIDOS ? ', con pedidos incluidos si queréis' : ''}</h1><p>${PEDIDOS ? 'La misma carta y el mismo local, con una web que se lee bien en el móvil y en la que se puede pedir.' : 'La misma carta y el mismo local, en una web que se lee bien en el móvil y donde cada plato se encuentra en segundos.'}</p><p class="acciones"><a class="btn amarillo" href="#/">Probar la web</a>${PEDIDOS ? '<a class="btn blanco" href="#pedidos" data-ir="pedidos">Ver el sistema de pedidos</a>' : ''}</p></div>
  <div class="ad"><figure><img src="img/antes.jpg" alt="Hamburguesas en la web actual vista en un móvil: la página entera encogida y con letra muy pequeña" width="780" height="1560"><figcaption>Ahora</figcaption></figure><figure><img src="img/despues.jpg" alt="Hamburguesas en la web propuesta vista en un móvil: platos grandes con dibujo, precio y botón para añadir" width="780" height="1560"><figcaption>Propuesta</figcaption></figure></div></section>
  <section class="of-cambios"><h2>Qué cambia para vuestros clientes</h2><table><thead><tr><th scope="col">Al entrar en la web</th><th scope="col">Ahora</th><th scope="col">Propuesta</th></tr></thead><tbody>
  ${[['Leerla en el móvil', 'Hay que ampliar con los dedos', 'Se adapta a la pantalla'], ['Ver la carta', 'Nueve páginas separadas', 'Todo en una, con categorías a mano'], ['Encontrar un plato', 'No hay buscador', 'Busca por ingrediente, por precio o «sin cebolla»'], ['Saber si la cocina está abierta', 'Relojes dentro de una imagen', 'Lo dice al entrar, según el día y la hora'], PEDIDOS ? ['Pedir para recoger', 'Solo por teléfono', 'Por teléfono o desde la web'] : ['Llamar para pedir', 'En la portada, el número es una imagen', 'Se llama con un toque']].map(f => `<tr><th scope="row">${f[0]}</th><td data-t="Ahora">${f[1]}</td><td data-t="Propuesta">${f[2]}</td></tr>`).join('')}</tbody></table></section>
  ${PEDIDOS ? `<section class="of-ped" id="pedidos"><h2>Os creamos un sistema para recibir los pedidos por la web</h2><p>Los pedidos llegan directamente a una pantalla del local, ya escritos. Nadie tiene que coger el teléfono en plena cena ni apuntar a mano quién lo quiere sin cebolla.</p>
  <ol><li><h3>El cliente pide</h3><p>Elige platos, quita ingredientes, cambia el pan y escoge la hora de recogida.</p></li><li><h3>Os llega al momento</h3><p>Suena un aviso y el pedido aparece en la tablet, el móvil o el ordenador del local.</p></li><li><h3>Lo preparáis</h3><p>Con un toque pasa a la cocina y con otro queda listo. Lo que va sin algo sale marcado en rojo.</p></li><li><h3>Lo recoge y paga</h3><p>En el local, como siempre. Si algo se acaba, lo marcáis agotado y ya no se puede pedir.</p></li></ol>
  <p class="acciones"><a class="btn tinta" href="#/" data-ir="carta">Hacer un pedido de prueba</a><a class="btn blanco" href="#/panel">Ver el panel del local</a></p></section>
  <section class="of-ops"><h2>Dos formas de hacerlo</h2><div><article><h3>Web nueva</h3>${precio(V.precioWeb)}<ul><li>Este diseño, terminado con vuestros textos y fotos</li><li>Carta con buscador y filtros</li><li>Horario, mapa y botón de llamada</li><li>Tabla de alérgenos de cada plato</li></ul></article><article class="top"><h3>Web nueva con pedidos</h3>${precio(V.precioPedidos)}<ul><li>Todo lo de la web nueva</li><li>Pedidos para recoger desde la web</li><li>Panel para el local con aviso sonoro</li><li>Platos agotados al momento</li><li>Puesta en marcha y prueba con vosotros en el local</li></ul></article></div>
  <p class="nota">Lo que veis aquí es una demostración que funciona en un solo dispositivo. El sistema definitivo conecta los móviles de los clientes con la pantalla del local.</p></section>` : `<section class="of-incl"><div><h2>Qué incluye</h2>${precio(V.precioWeb)}</div><ul><li><h3>Este diseño, terminado</h3><p>Con vuestros textos, vuestras fotos y un dibujo de cada plato hecho con sus ingredientes.</p></li><li><h3>La carta completa</h3><p>Con buscador, categorías y filtros. Los clientes ven también lo que cuesta cambiar el pan.</p></li><li><h3>Horario, mapa y teléfono</h3><p>La web avisa de si la cocina está abierta, y llamar o llegar es un toque.</p></li><li><h3>Tabla de alérgenos</h3><p>Con los datos que nos deis de cada plato.</p></li></ul></section>`}
  <section class="of-nec"><h2>Qué necesitaríamos de vosotros</h2><ul><li>Confirmar precios, postres y a qué hora cierra la cocina por la noche</li><li>Los alérgenos de cada plato</li><li>Fotos de los platos, si queréis combinarlas con los dibujos</li></ul>${V.telefono || V.email ? `<p class="acciones">${V.nombre ? `<span>${esc(V.nombre)}</span>` : ''}${V.telefono ? `<a class="btn amarillo" href="tel:${esc(V.telefono.replace(/\s/g, ''))}">Llamar al ${esc(V.telefono)}</a>` : ''}${V.email ? `<a class="btn blanco" href="mailto:${esc(V.email)}">${esc(V.email)}</a>` : ''}</p>` : ''}</section>`;
}

/* ---------- Navegación ---------- */
function irA(id, modo = mover()) { const e = document.getElementById(id); if (e) scrollTo({ top: id === 'inicio' ? 0 : e.getBoundingClientRect().top + scrollY - (id === 'carta' ? 0 : 20), behavior: modo }); }
function ruta() {
  const v = { '#/panel': PEDIDOS ? 'panel' : 'web', '#/oferta': 'oferta' }[location.hash] || 'web';
  ['web', 'panel', 'oferta'].forEach(x => $('#v-' + x).hidden = x !== v);
  $$('.demo a').forEach(a => a.getAttribute('href') === (v === 'web' ? '#/' : '#/' + v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (v === 'panel') pintarPanel(); if (v === 'oferta') pintarOferta();
  $('#toast').classList.remove('ve'); scrollTo(0, 0);
}
let sitio = ['#/', '#/panel', '#/oferta'].indexOf(location.hash);
addEventListener('hashchange', () => { const n = ['#/', '#/panel', '#/oferta'].indexOf(location.hash); transicion(n >= sitio ? 'pagina' : 'pagina-atras', ruta); sitio = n; });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-ir]'); if (a) { e.preventDefault(); if (a.getAttribute('href') === '#/' && $('#v-web').hidden) { history.pushState(null, '', '#/'); sitio = 0; transicion('pagina-atras', () => { ruta(); irA(a.dataset.ir, 'instant'); }); } else irA(a.dataset.ir); }
  if (e.target.closest('[data-abrir]')) abrirPedido();
});
$('#mapa').href = LOCAL.mapa;
$('#horario tbody').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<tr${ahora().getDay() === d ? ' class="hoy"' : ''}><th scope="row">${DIAS[d]}</th><td>${d === LOCAL.cerrado ? 'Cerrado' : '13:00 a 16:00 y desde las 19:00'}</td></tr>`).join('');
portada(); vinetas(); pintarCarta(); cesta(); ruta();
