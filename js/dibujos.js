/* Dibujos: cada plato se construye con los ingredientes que lleva. */
const TINTA = '#1B2412';
const T = `stroke="${TINTA}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const COLOR = { mahonesa: '#FFF6CF', alioli: '#F4F0C0', rosa: '#FFA48F', barbacoa: '#8A2F17', gaucha: '#E88A2A', brava: '#E2401F', roquefort: '#DCE6DC', cesar: '#F3E7B4' };

/* Luz y sombra de tebeo: a cada forma con tinta se le pone un brillo arriba y una sombra dura abajo,
   y el trazo se repasa encima. Los degradados están en index.html (#luz, #trama). */
const volumen = s => s.replace(/<(rect|ellipse|circle|path)([^>]*?) fill="(#[0-9A-Fa-f]{3,6})" (stroke="#1B2412"[^>]*)\/>/g,
  (_, t, a, c, trazo) => `<${t}${a} fill="${c}"/><${t}${a} fill="url(#luz)"/><${t}${a} fill="none" ${trazo}/>`);
const trozos = (n, w, h, c, paso, x0) => y => Array.from({ length: n }, (_, i) => `<rect x="${x0 + i * paso}" y="${y}" width="${w}" height="${h}" rx="${h / 2.2}" fill="${c}" ${T}/>`).join('');
const onda = (h, c, c2) => y => {
  let d = `M24 ${y + 3}`; for (let i = 0; i < 8; i++) d += ` q9.5 ${i % 2 ? -7 : 7} 19 0`;
  let b = ''; for (let i = 0; i < 8; i++) b += ` q-9.5 ${i % 2 ? 7 : -7} -19 0`;
  return `<path d="${d} v${h + 2}${b} Z" fill="${c}" ${T}/>` + (c2 ? `<path d="M30 ${y + h / 2 + 4} ${Array.from({ length: 7 }, (_, i) => `q9.5 ${i % 2 ? -7 : 7} 19 0`).join(' ')}" fill="none" stroke="${c2}" stroke-width="3" stroke-linecap="round"/>` : '');
};
const chorreo = c => y => `<path d="M34 ${y} H166 q6 5 0 8 q-8 2 -10 0 q-3 12 -9 12 t-8 -12 H92 q-3 8 -8 8 t-7 -8 H56 q-2 14 -8 14 t-7 -14 q-12 0 -7 -8Z" fill="${c}" ${T}/>`;
const filete = (h, c, c2) => y => `<rect x="27" y="${y}" width="146" height="${h}" rx="${h / 2}" fill="${c}" ${T}/><path d="M48 ${y + h * .4}h9M80 ${y + h * .65}h12M112 ${y + h * .38}h8M140 ${y + h * .62}h10" stroke="${c2}" stroke-width="3" stroke-linecap="round"/>`;

/* capa: [alto, dibujar(y)] */
const CAPA = {
  carne: [20, y => filete(21, '#94502F', '#5E2D17')(y) + `<path d="M58 ${y + 3}l-8 15M96 ${y + 3}l-8 15M134 ${y + 3}l-8 15" stroke="#4A200E" stroke-width="4" stroke-linecap="round" opacity=".55"/>`], pollo: [18, filete(19, '#EDB45A', '#B97A22')],
  lechuga: [12, y => { const d = `M18 ${y + 5} Q100 ${y - 5} 182 ${y + 5} ` + Array.from({ length: 6 }, (_, i) => `Q${180 - i * 27.3} ${y + 21} ${168 - i * 27.3} ${y + 18} T${154.7 - i * 27.3} ${y + 6}`).join(' '); return `<path d="${d}Z" fill="#6DBE3C" ${T}/>`; }],
  tomate: [11, y => trozos(2, 68, 11, '#E8412F', 72, 30)(y) + [44, 58, 72, 86, 116, 130, 144, 158].map(x => `<ellipse cx="${x}" cy="${y + 6}" rx="3.4" ry="1.7" fill="#FFD27A"/>`).join('')],
  cebolla: [8, y => trozos(3, 42, 8, '#F7EAF7', 48, 31)(y) + [31, 79, 127].map(x => `<path d="M${x + 8} ${y + 4}h26" stroke="#B98ABF" stroke-width="2" stroke-linecap="round"/>`).join('')],
  pepinillo: [8, y => trozos(4, 26, 8, '#9BBF3B', 35, 34)(y) + [34, 69, 104, 139].map(x => `<path d="M${x + 7} ${y + 4}h12" stroke="#DDEFA0" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="2 4"/>`).join('')],
  queso: [7, y => `<path d="M25 ${y} H175 L160 ${y + 8} L138 ${y + 21} L114 ${y + 8} H86 L66 ${y + 19} L46 ${y + 8}Z" fill="#FFC928" ${T}/><path d="M58 ${y + 9}l8 5M130 ${y + 9}l7 6" stroke="#FFE99A" stroke-width="3" stroke-linecap="round"/>`],
  beicon: [10, onda(9, '#C9412F', '#FFD0B8')], york: [9, onda(8, '#FFA9AE')], serrano: [10, onda(9, '#B02A2A', '#F2C0B0')],
  pina: [12, y => `<rect x="32" y="${y}" width="136" height="12" rx="5" fill="#FFDB4A" ${T}/><path d="M55 ${y + 2}v8M78 ${y + 2}v8M122 ${y + 2}v8M145 ${y + 2}v8" stroke="#D79A12" stroke-width="3" stroke-linecap="round"/>`],
  huevo: [13, y => `<path d="M26 ${y + 10} q10 -8 38 -6 q34 -6 70 0 q34 -2 41 6 q-4 9 -20 5 q-10 10 -22 1 q-40 5 -62 0 q-14 8 -24 0 q-18 3 -21 -6Z" fill="#fff" ${T}/><path d="M78 ${y + 6} q22 -20 44 0Z" fill="#FFB81C" ${T}/>`],
  duro: [11, y => [34, 82, 130].map(x => `<rect x="${x}" y="${y}" width="36" height="11" rx="5" fill="#fff" ${T}/><rect x="${x + 11}" y="${y + 3}" width="14" height="5" rx="2.5" fill="#FFB81C"/>`).join('')],
  esparrago: [9, y => `<rect x="24" y="${y}" width="150" height="9" rx="4.5" fill="#E9EDB5" ${T}/><path d="M150 ${y + 1}h20q8 4 0 7h-20Z" fill="#A9C46C"/>`],
  cangrejo: [11, y => [30, 78, 126].map(x => `<rect x="${x}" y="${y}" width="44" height="11" rx="4" fill="#fff" ${T}/><path d="M${x + 4} ${y + 3}h36" stroke="#F0563C" stroke-width="4" stroke-linecap="round"/>`).join('')],
  atun: [13, onda(13, '#D9A78C', '#B97C60')], tortilla: [14, filete(15, '#FFD75A', '#E0A21E')], calamares: [17, y => [34, 67, 100, 133].map((x, i) => `<ellipse cx="${x + 16}" cy="${y + 8 + i % 2 * 2}" rx="18" ry="10" fill="#EBAA4A" ${T}/><ellipse cx="${x + 16}" cy="${y + 8 + i % 2 * 2}" rx="8" ry="3.5" fill="#FFF3D6" ${T}/>`).join('')],
  lomo: [14, filete(14, '#D98A55', '#A9592A')], pimiento: [10, onda(9, '#DB2F20', '#FF8A6B')], picadillo: [14, onda(14, '#B9482A', '#7E2A14')],
  chorizo: [12, trozos(4, 32, 12, '#BF2F1C', 35, 31)], ternera: [14, filete(14, '#8F4A30', '#5E2D17')], sepia: [13, filete(13, '#FBF1E6', '#D3AF8D')],
  bolonesa: [15, onda(15, '#A8391F', '#6F2010')], solomillo: [16, filete(16, '#A9603C', '#703818')], frankfurt: [20, y => `<rect x="14" y="${y}" width="172" height="21" rx="10.5" fill="#D9552F" ${T}/><path d="M32 ${y + 7}h60" stroke="#FFA27E" stroke-width="4" stroke-linecap="round"/>`],
  nuggets: [17, y => [32, 79, 126].map(x => `<path d="M${x} ${y + 9}q0 -10 14 -9 q12 -4 22 2 q8 6 4 13 q-10 6 -20 3 q-18 3 -20 -9Z" fill="#E9A440" ${T}/>`).join('')],
  frita: [11, y => `<path d="M34 ${y + 5}q8 -8 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0" fill="none" stroke="${TINTA}" stroke-width="9" stroke-linecap="round"/><path d="M34 ${y + 5}q8 -8 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0" fill="none" stroke="#E9A93E" stroke-width="4" stroke-linecap="round"/>`],
};
Object.keys(COLOR).forEach(k => CAPA[k] = [8, chorreo(COLOR[k])]);

const PAN = {
  burger: { arriba: [46, y => `<path d="M23 ${y + 46} C15 ${y + 12} 55 ${y + 2} 100 ${y + 2} S185 ${y + 12} 177 ${y + 46} Q100 ${y + 51} 23 ${y + 46}Z" fill="#F0A541" ${T}/><path d="M176 ${y + 45}C182 ${y + 20} 160 ${y + 8} 138 ${y + 5} C156 ${y + 22} 150 ${y + 38} 96 ${y + 48}Q150 ${y + 48} 176 ${y + 45}Z" fill="url(#trama)"/><path d="M42 ${y + 24}q14 -13 36 -15" fill="none" stroke="#FFD592" stroke-width="5" stroke-linecap="round"/>${[[92, 14], [118, 12], [72, 25], [106, 26], [136, 22], [152, 32], [124, 36], [88, 37]].map(([a, b]) => `<ellipse cx="${a + .8}" cy="${y + b + 1.6}" rx="4.4" ry="2.7" fill="#A8621A"/><ellipse cx="${a}" cy="${y + b}" rx="4.2" ry="2.6" fill="#FFF6DC"/>`).join('')}`], abajo: [24, y => `<path d="M25 ${y + 1}H175 q3 22 -20 23 H45 Q22 ${y + 23} 25 ${y + 1}Z" fill="#E8973A" ${T}/>`] },
  gallego: { arriba: [44, y => `<path d="M18 ${y + 44} C10 ${y + 18} 48 ${y + 8} 84 ${y + 6} Q96 ${y - 4} 112 ${y + 5} C160 ${y + 8} 190 ${y + 20} 182 ${y + 44}Z" fill="#C97F35" ${T}/><path d="M50 ${y + 26}q18 -10 34 -8M110 ${y + 18}q24 2 36 12M84 ${y + 32}q20 -5 38 1" fill="none" stroke="#FBE3BC" stroke-width="5" stroke-linecap="round"/>`], abajo: [24, y => `<path d="M19 ${y + 1}H181 q2 23 -22 23 H41 Q17 ${y + 23} 19 ${y + 1}Z" fill="#B96F2B" ${T}/>`] },
  chapata: { arriba: [30, y => `<path d="M14 ${y + 30} Q8 ${y + 8} 32 ${y + 6} Q100 ${y - 2} 168 ${y + 6} Q192 ${y + 8} 186 ${y + 30}Z" fill="#EBC58A" ${T}/><path d="M185 ${y + 29}Q190 ${y + 10} 160 ${y + 6}Q172 ${y + 22} 110 ${y + 29}Z" fill="url(#trama)"/><path d="M40 ${y + 14}h30M92 ${y + 20}h34M138 ${y + 13}h22" stroke="#FFF6E2" stroke-width="5" stroke-linecap="round"/>`], abajo: [20, y => `<path d="M14 ${y + 1}H186 q4 19 -14 19 H28 Q10 ${y + 20} 14 ${y + 1}Z" fill="#DFB272" ${T}/>`] },
  baguette: { arriba: [34, y => `<path d="M8 ${y + 34} C2 ${y + 12} 30 ${y + 4} 60 ${y + 3} H140 C172 ${y + 4} 198 ${y + 12} 192 ${y + 34}Z" fill="#E59B3C" ${T}/><path d="M190 ${y + 33}C196 ${y + 14} 176 ${y + 6} 158 ${y + 4}C172 ${y + 18} 160 ${y + 28} 104 ${y + 33}Z" fill="url(#trama)"/><path d="M44 ${y + 22}l18 -11M80 ${y + 22}l18 -11M116 ${y + 22}l18 -11M150 ${y + 23}l14 -9" stroke="#FFE1A8" stroke-width="6" stroke-linecap="round"/>`], abajo: [20, y => `<path d="M8 ${y + 1}H192 q2 19 -22 19 H30 Q6 ${y + 20} 8 ${y + 1}Z" fill="#D88A2E" ${T}/>`] },
  molde: { arriba: [17, y => `<rect x="20" y="${y + 1}" width="160" height="16" rx="5" fill="#F7DDA6" ${T}/><path d="M34 ${y + 7}h26M84 ${y + 7}h40M144 ${y + 7}h18" stroke="#D08A33" stroke-width="4" stroke-linecap="round"/>`], abajo: [18, y => `<rect x="20" y="${y + 1}" width="160" height="16" rx="5" fill="#EFC981" ${T}/>`] },
  perrito: { arriba: [0, () => ''], abajo: [36, y => `<path d="M10 ${y - 4} H190 q6 40 -26 40 H36 Q4 ${y + 36} 10 ${y - 4}Z" fill="#EDA345" ${T}/><path d="M36 ${y + 22}q40 6 80 4" fill="none" stroke="#FFD592" stroke-width="5" stroke-linecap="round"/>`] },
};

/* Bocadillo apilado. paso: separación mínima entre capas (para la vista abierta de portada) */
function pila(ing, pan, { paso = 0, fuera = [] } = {}) {
  const { arriba, abajo } = PAN[pan], arr = [...ing].reverse().filter(k => CAPA[k]);
  let y = 6, yc = 6; const pos = [], trozos = []; // yc: altura que tendría la capa con el bocadillo cerrado
  trozos.push(['pan-a', arriba[1](y), 0, 0]); y += arriba[0] + (paso ? 6 : 0); yc += arriba[0];
  arr.forEach((k, i) => { const [h, f] = CAPA[k]; pos.push([k, y + h / 2]); trozos.push([k, f(y), fuera.includes(k), yc - y]); y += paso ? Math.max(h, paso) : h; yc += h; });
  trozos.push(['pan-b', abajo[1](y), 0, yc - y]); const medio = (y - yc) / 2; y += abajo[0] + 6;
  // se pinta de abajo arriba para que las capas superiores tapen a las de abajo
  const svg = trozos.reverse().map(([k, s, no, dy], i, a) => `<g class="capa${no ? ' fuera' : ''}" data-k="${k}" style="--i:${i};--e:${((a.length - 1) / 2 - i).toFixed(1)};--dy:${(dy + medio).toFixed(1)}px">${volumen(s)}</g>`).join('');
  return { alto: y, pos, svg: `<svg viewBox="0 0 200 ${y}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${svg}</svg>` };
}

/* Piezas vistas desde arriba, centradas en 0,0 y de unos 60 de ancho */
const vara = (c, puntos) => `<path d="M-34 10L34 -10" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/>` + puntos.map((x, i) => `<rect x="${x}" y="${-9 - x * .3}" width="15" height="18" rx="5" fill="${Array.isArray(c) ? c[i % c.length] : c}" ${T}/>`).join('');
const PIEZA = {
  huevo: `<path d="M-28 2q-4 -18 14 -19q14 -8 24 2q20 2 18 16q2 14 -16 13q-14 8 -24 0q-14 0 -16 -12Z" fill="#fff" ${T}/><circle cx="1" cy="-1" r="9" fill="#FFB81C" ${T}/>`,
  duro: `<ellipse rx="19" ry="15" fill="#fff" ${T}/><circle r="7.5" fill="#FFB81C" ${T}/>`,
  beicon: [-8, 8].map(y => `<path d="M-30 ${y}q7 -8 15 0t15 0 15 0 15 0" fill="none" stroke="${TINTA}" stroke-width="16" stroke-linecap="round"/><path d="M-30 ${y}q7 -8 15 0t15 0 15 0 15 0" fill="none" stroke="#C9412F" stroke-width="10" stroke-linecap="round"/><path d="M-30 ${y}q7 -8 15 0t15 0 15 0 15 0" fill="none" stroke="#FFD0B8" stroke-width="3"/>`).join(''),
  patatas: [[-24, -12, 14], [-6, -16, -12], [14, -14, 24], [-18, 0, -20], [6, -2, 10], [20, 4, -14], [-4, 10, 6]].map(([x, y, r]) => `<rect x="-17" y="-4.5" width="34" height="9" rx="2" transform="translate(${x * .8} ${y * .9}) rotate(${r})" fill="#FFD24A" ${T}/>`).join(''),
  gajo: [[-18, -6, -20], [10, -10, 15], [-2, 8, 5]].map(([x, y, r]) => `<path d="M-19 5Q0 -18 19 5Q0 11 -19 5Z" transform="translate(${x} ${y}) rotate(${r})" fill="#F2B53C" ${T}/>`).join(''),
  rollitos: [-11, 0, 11].map(y => `<rect x="-24" y="${y - 6}" width="48" height="12" rx="6" fill="#FFA9AE" ${T}/><path d="M-20 ${y}h6" stroke="#FFC928" stroke-width="5" stroke-linecap="round"/>`).join(''),
  ensalada: `<path d="M-28 4q-6 -14 8 -15q8 -12 20 -5q16 -6 20 6q14 6 4 17q-6 12 -20 8q-14 8 -22 -2q-10 0 -10 -9Z" fill="#6DBE3C" ${T}/><circle cx="-7" cy="-2" r="7" fill="#E8412F" ${T}/><path d="M8 5a8 8 0 1 1 9 5" fill="none" stroke="#F4E6F4" stroke-width="4" stroke-linecap="round"/>`,
  lechuga: `<path d="M-26 4q-6 -14 8 -14q8 -12 18 -5q16 -6 20 6q12 6 3 16q-6 11 -19 7q-13 8 -21 -2q-9 0 -9 -8Z" fill="#6DBE3C" ${T}/><path d="M-14 4q12 -4 26 -6M-2 1l-4 -8M4 0l3 6" fill="none" stroke="#B9E58B" stroke-width="3" stroke-linecap="round"/>`,
  tomate: `<circle r="16" fill="#E8412F" ${T}/><path d="M0 -9v18M-8 -4l16 8M8 -4l-16 8" stroke="#FFB59E" stroke-width="3.5" stroke-linecap="round"/>`,
  cebolla: `<circle r="14" fill="none" stroke="${TINTA}" stroke-width="10"/><circle r="14" fill="none" stroke="#F4E6F4" stroke-width="4.5"/><circle r="5" fill="none" stroke="#C58BC5" stroke-width="3"/>`,
  serrano: `<path d="M-28 -4q10 -14 28 -8q18 -10 28 4q-4 10 2 16q-16 10 -28 2q-16 10 -30 -2q4 -6 0 -12Z" fill="#B02A2A" ${T}/><path d="M-18 0q14 -8 34 -3M-14 7q12 -4 22 0" fill="none" stroke="#F2C0B0" stroke-width="3.5" stroke-linecap="round"/>`,
  pincho: vara('#B5562C', [-28, -8, 12]), langostinos: vara(['#FF9270', '#FFB599'], [-28, -8, 12]),
  chorizo: [[-14, -6], [12, -8], [0, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#BF2F1C" ${T}/><circle cx="${x - 3}" cy="${y - 2}" r="2" fill="#FFC0A5"/><circle cx="${x + 4}" cy="${y + 3}" r="2" fill="#FFC0A5"/>`).join(''),
  escalope: `<path d="M-32 2q-2 -18 20 -18q26 -6 40 6q10 12 -4 22q-20 10 -36 4q-20 0 -20 -14Z" fill="#E5A143" ${T}/><path d="M-16 -4h5M2 -8h5M14 4h5M-6 8h5" stroke="#A8661A" stroke-width="3.5" stroke-linecap="round"/>`,
  merluza: `<path d="M-30 0q14 -20 42 -10l16 -8q-4 18 2 32l-18 -8q-28 14 -42 -6Z" fill="#EDB95F" ${T}/><path d="M-14 -2h5M2 2h5" stroke="#A8661A" stroke-width="3.5" stroke-linecap="round"/>`,
  bistec: `<path d="M-32 4q-4 -20 18 -20q22 -4 34 4q16 8 8 20q-12 12 -28 6q-26 6 -32 -10Z" fill="#8F4A30" ${T}/><path d="M-16 -8l10 18M0 -10l10 18M16 -6l5 10" stroke="#5E2D17" stroke-width="4" stroke-linecap="round"/>`,
  lomo: [-9, 9].map(x => `<ellipse cx="${x}" cy="${x * .5}" rx="19" ry="13" fill="#D98A55" ${T}/>`).join(''), solomillo: [-13, 13].map(x => `<circle cx="${x}" cy="${x * .3}" r="14" fill="#A9603C" ${T}/><path d="M${x - 6} ${x * .3}h12" stroke="#703818" stroke-width="4" stroke-linecap="round"/>`).join(''),
  pimiento: `<path d="M-26 -8q26 -10 52 0q-4 8 0 16q-26 8 -52 0q6 -8 0 -16Z" fill="#DB2F20" ${T}/><path d="M-14 0q14 -4 28 0" stroke="#FF8A6B" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  ensaladilla: `<path d="M-24 8q-2 -26 24 -26t24 26q-24 10 -48 0Z" fill="#FFF3C4" ${T}/><circle cx="-8" cy="-4" r="3.5" fill="#6DBE3C"/><circle cx="8" cy="0" r="3.5" fill="#6DBE3C"/><rect x="-1" y="-13" width="7" height="6" fill="#F08A2C"/>`,
  calamares: [[-13, -5], [13, -7], [1, 9]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="11" fill="#EBAA4A" ${T}/><ellipse cx="${x}" cy="${y}" rx="5" ry="3.5" fill="#fff" ${T}/>`).join(''),
  sepia: `<path d="M-28 0q4 -18 28 -16q26 0 28 16q-4 16 -28 14q-24 0 -28 -14Z" fill="#FBF1E6" ${T}/><path d="M-12 -8l8 16M2 -9l8 16" stroke="#C99A6B" stroke-width="4" stroke-linecap="round"/>`,
  frankfurt: [-7, 9].map(y => `<rect x="-30" y="${y - 7}" width="60" height="14" rx="7" fill="#D9552F" ${T}/><path d="M-20 ${y - 2}h18" stroke="#FFA27E" stroke-width="3" stroke-linecap="round"/>`).join(''),
  nuggets: [[-13, -4], [13, -7], [2, 10]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="11" fill="#E9A440" ${T}/><path d="M${x - 5} ${y - 2}h4M${x + 3} ${y + 3}h4" stroke="#A8661A" stroke-width="3" stroke-linecap="round"/>`).join(''),
  chispas: [[-15, -5], [3, -10], [17, 4], [-4, 9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#EBA53A" ${T}/><circle cx="${x + 2}" cy="${y - 2}" r="2.5" fill="#FF9AA0"/>`).join(''),
  pina: `<circle r="15" fill="#FFDB4A" ${T}/><circle r="5" fill="#6DBE3C" ${T}/>`,
  cangrejo: [-6, 7].map(y => `<rect x="-20" y="${y - 6}" width="40" height="11" rx="4" fill="#fff" ${T}/><path d="M-15 ${y - 2}h30" stroke="#F0563C" stroke-width="4" stroke-linecap="round"/>`).join(''),
  zanahoria: [[-9, -4, 20], [4, 3, -25], [10, -7, 60]].map(([x, y, r]) => `<rect x="-14" y="-4" width="28" height="8" rx="3" transform="translate(${x} ${y}) rotate(${r})" fill="#F58A2C" ${T}/>`).join(''),
  atun: `<path d="M-22 4q0 -18 18 -14q20 -6 26 8q2 14 -16 13q-26 4 -28 -7Z" fill="#D9A78C" ${T}/><path d="M-10 0q10 -4 22 1" stroke="#A96F53" stroke-width="3" fill="none"/>`,
  esparrago: [-6, 6].map(y => `<rect x="-28" y="${y - 5}" width="56" height="10" rx="5" fill="#E9EDB5" ${T}/><path d="M14 ${y}h9" stroke="#8FB04E" stroke-width="6" stroke-linecap="round"/>`).join(''),
  pollo: `<path d="M-22 2q2 -16 22 -14q22 -2 22 12q-6 14 -24 11q-18 2 -20 -9Z" fill="#EDB45A" ${T}/><path d="M-8 -6l6 13M4 -7l6 13" stroke="#A8661A" stroke-width="3.5" stroke-linecap="round"/>`,
  picatostes: [[-10, -4, 10], [9, -6, 30], [2, 9, -10]].map(([x, y, r]) => `<rect x="-7" y="-7" width="14" height="14" rx="2" transform="translate(${x} ${y}) rotate(${r})" fill="#E3A24B" ${T}/>`).join(''),
};
Object.keys(COLOR).forEach(k => PIEZA[k] = `<ellipse cy="3" rx="22" ry="17" fill="#fff" ${T}/><ellipse rx="17" ry="11" fill="${COLOR[k]}" ${T}/>`);

const SITIOS = { 1: [[100, 74, 1.7]], 2: [[66, 72, 1.25], [136, 76, 1.25]], 3: [[64, 62, 1.1], [135, 60, 1.1], [100, 98, 1.1]], 4: [[62, 56, 1.05], [134, 54, 1.05], [68, 98, 1.05], [136, 98, 1.05]] };
SITIOS[5] = SITIOS[6] = SITIOS[7] = [[58, 64, .95], [100, 46, .9], [142, 62, .9], [148, 92, .85], [104, 78, .9], [62, 98, .9], [106, 108, .8]];
function plato(ing) {
  const l = ing.filter(k => PIEZA[k]), s = SITIOS[l.length] || SITIOS[1];
  return `<svg viewBox="0 0 200 156" aria-hidden="true"><ellipse cx="100" cy="82" rx="94" ry="68" fill="#C9D3BE" ${T}/><ellipse cx="100" cy="77" rx="94" ry="68" fill="#fff" ${T}/><ellipse cx="100" cy="79" rx="74" ry="52" fill="#E4EADC"/><ellipse cx="100" cy="81" rx="72" ry="50" fill="#F8FAF4"/><path d="M18 62Q34 22 88 14" fill="none" stroke="#1B2412" stroke-opacity=".12" stroke-width="4" stroke-linecap="round"/>${l.map((k, i) => `<g class="pieza" data-k="${k}" transform="translate(${s[i][0]} ${s[i][1]}) scale(${s[i][2]})"><ellipse cx="3" cy="9" rx="32" ry="14" fill="#1B2412" opacity=".13"/>${volumen(PIEZA[k])}</g>`).join('')}</svg>`;
}
const cuenco = c => `<svg viewBox="0 0 200 130" aria-hidden="true"><path d="M36 48q2 66 64 68q62 -2 64 -68Z" fill="#fff" ${T}/><ellipse cx="100" cy="48" rx="66" ry="24" fill="#fff" ${T}/><ellipse cx="100" cy="50" rx="54" ry="17" fill="${c}" ${T}/><path d="M72 48q14 -8 30 -2t26 -3" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/></svg>`;
const plano = d => `<svg viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="112" rx="88" ry="20" fill="#fff" ${T}/>${d}</svg>`;
const SUELTO = {
  flan: plano(`<ellipse cx="100" cy="110" rx="66" ry="12" fill="#C8651B" ${T}/><path d="M66 40L52 104q48 14 96 0L134 40Z" fill="#FFD36A" ${T}/><path d="M66 40q34 -12 68 0l4 18q-6 14 -12 2q-6 16 -14 2q-10 18 -20 0q-8 12 -14 0q-8 8 -16 -4Z" fill="#B4500F" ${T}/>`),
  coulant: plano(`<path d="M58 50q42 -18 84 0l6 50q-48 16 -96 0Z" fill="#6B3218" ${T}/><path d="M84 46q16 -5 32 0q-4 26 8 48q10 16 -10 18q-30 4 -34 -6q14 -30 4 -60Z" fill="#33150A" ${T}/><circle cx="154" cy="98" r="9" fill="#E8412F" ${T}/>`),
  helado: `<svg viewBox="0 0 200 170" aria-hidden="true"><path d="M66 82L100 164L134 82Z" fill="#EBA94D" ${T}/><path d="M78 98l34 34M94 90l28 26M122 98l-34 34" stroke="#A8661A" stroke-width="3"/><path d="M58 80q-4 -26 20 -28q-2 -36 26 -38q28 2 24 36q22 4 14 30q-8 12 -18 2q-10 12 -22 0q-12 14 -24 0q-12 10 -20 -2Z" fill="#FFF6E4" ${T}/><path d="M78 52q-2 -36 26 -38q28 2 24 36q-8 14 -16 2q-8 14 -18 2q-8 10 -16 -2Z" fill="#7B3A1C" ${T}/></svg>`,
  natillas: cuenco('#FFD75A').replace('</svg>', `<circle cx="100" cy="46" r="15" fill="#D9963E" ${T}/></svg>`),
};
function dibujo(p, ing = p.ing.map(k => k === '*' ? p.elige[1][0][1] : k), pan) {
  if (p.dibujo) return volumen(SUELTO[p.dibujo]);
  if (p.cat === 'salsas') return volumen(cuenco(COLOR[p.ing[0]]));
  if (['combinados', 'raciones', 'ensaladas'].includes(p.cat)) return plato(ing);
  const base = { hamburguesas: 'burger', baguettes: 'baguette', sandwiches: 'molde', perritos: 'perrito' }[p.cat];
  return pila(ing, pan || p.pan || base).svg;
}
