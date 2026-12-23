import { COLORES } from './catalogo.js';
// Dibujos sencillos de cada tipo de prenda. {c} es la tela (color o estampado) y {s} una sombra suave.
const manga = 'M34 14L16 24 6 52l13 5 7-16v55h48V41l7 16 13-5-10-28-18-10q-16 12-32 0z';
const larga = 'M34 14L17 22 6 92h13l8-46v52h46V46l8 46h13L83 22 66 14q-16 10-32 0z';
const F = {
  camiseta: `<path d="${manga}" fill="{c}"/>`,
  tirantes: '<path d="M32 12h6q2 22 12 22t12-22h6q0 24 8 32v54H24V44q8-8 8-32z" fill="{c}"/>',
  topDeporte: '<path d="M30 24h8q3 18 12 18t12-18h8q0 18 8 26v26H22V50q8-8 8-26z" fill="{c}"/><path d="M22 69h56v7H22z" fill="{s}"/>',
  topFiesta: '<path d="M24 34q14-10 26 2 12-12 26-2l-4 62H28z" fill="{c}"/><path d="M38 50l2 4 4 1-4 2-2 4-2-4-4-2 4-1zM60 66l2 4 4 1-4 2-2 4-2-4-4-2 4-1z" fill="#fff" opacity=".85"/>',
  camisa: `<path d="${larga}" fill="{c}"/><path d="M34 14l16 14 16-14-6-4H40zM49 28h2v70h-2z" fill="{s}"/>`,
  blusa: '<path d="M36 14L18 24 4 74q10 8 18 2l6-26-4 48h52l-4-48 6 26q8 6 18-2L82 24 64 14 50 34z" fill="{c}"/>',
  polo: `<path d="${manga}" fill="{c}"/><path d="M34 14l16 12 16-12-5-4H39zM48 26h4v16h-4z" fill="{s}"/>`,
  jersey: `<path d="${larga}" fill="{c}"/><path d="M27 90h46v8H27zM35 13q15 14 30 0l3 4q-18 16-36 0z" fill="{s}"/>`,
  sudadera: `<path d="${larga}" fill="{c}"/><path d="M34 14q16-14 32 0 2 14-16 18-18-4-16-18zM36 66h28l5 18H31z" fill="{s}"/>`,
  vaqueros: '<path d="M30 8h40l8 106H57L50 44l-7 70H22z" fill="{c}"/><path d="M30 8h40l1 8H29zM22 106h22l-1 8H22zM56 106h21l1 8H57z" fill="{s}"/>',
  pantalon: '<path d="M32 8h36l8 106H56L50 40l-6 74H24z" fill="{c}"/><path d="M32 8h36v6H32z" fill="{s}"/>',
  leggings: '<path d="M34 8h32l4 40-5 66H54l-4-66-4 66H35l-5-66z" fill="{c}"/>',
  chandal: '<path d="M30 10h40l6 96H56L50 46l-6 60H24z" fill="{c}"/><path d="M30 10h40v7H30zM25 104h18v8H27zM57 104h18l-2 8H57z" fill="{s}"/>',
  corto: '<path d="M28 26h44l10 56H54l-4-24-4 24H18z" fill="{c}"/><path d="M28 26h44l1 8H27z" fill="{s}"/>',
  minifalda: '<path d="M32 28h36l16 58q-34 10-68 0z" fill="{c}"/><path d="M32 28h36l2 7H30z" fill="{s}"/>',
  falda: '<path d="M34 10h32l18 98q-34 9-68 0z" fill="{c}"/><path d="M34 10h32l1 7H33z" fill="{s}"/>',
  vestido: '<path d="M34 6h7q9 16 18 0h7l8 20-9 5v17l18 60q-33 9-66 0l18-60V31l-9-5z" fill="{c}"/><path d="M35 46h30v5H35z" fill="{s}"/>',
  vestidoFiesta: '<path d="M33 18q9-8 17 1 8-9 17-1l-3 28 20 68q-34 6-68 0l20-68z" fill="{c}"/><path d="M36 44h28v5H36z" fill="{s}"/>',
  mono: '<path d="M34 6h6q10 16 20 0h6l4 24-4 16 8 68H56l-6-52-6 52H26l8-68-4-16z" fill="{c}"/><path d="M34 44h32v5H34z" fill="{s}"/>',
  abrigo: '<path d="M36 6L18 14 8 78h12l6-34v68h48V44l6 34h12L82 14 64 6z" fill="{c}"/><path d="M36 6l14 34L64 6l8 8-14 32h-3v66h-3V46H42L28 14z" fill="{s}"/>',
  plumifero: '<path d="M36 10Q12 14 8 80h14l5-26v46h46V54l5 26h14Q88 14 64 10z" fill="{c}"/><path d="M27 34h46v4H27zM27 52h46v4H27zM27 70h46v4H27zM27 88h46v4H27z" fill="{s}"/>',
  blazer: '<path d="M36 10L18 18 8 84h13l6-38v54h46V46l6 38h13L82 18 64 10z" fill="{c}"/><path d="M36 10l14 46 14-46 9 8-12 26-9 14v42h-3V58L39 44 27 18z" fill="{s}"/>',
  cazadora: '<path d="M36 14L17 22 7 82h13l7-34v42h46V48l7 34h13L83 22 64 14z" fill="{c}"/><path d="M36 14l13 18v58h3V32l12-18 7 5-12 20H41L29 19zM27 83h46v7H27z" fill="{s}"/>',
  chaquetaPunto: '<path d="M36 12L18 20 8 88h13l6-40v52h20V52L36 12zm28 0l18 8 10 68H79l-6-40v52H53V52z" fill="{c}"/><path d="M27 93h20v7H27zM53 93h20v7H53z" fill="{s}"/>',
  zapatillas: '<path d="M10 44q12 8 26-6l30 24q22 2 24 18v6H10z" fill="{c}"/><path d="M8 84h84v8q0 4-6 4H14q-6 0-6-6z" fill="#fff" stroke="{s}" stroke-width="2"/><path d="M42 44l-7 8M50 50l-7 8M58 56l-7 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  botas: '<path d="M30 12h32v52q24 6 26 28H56v-6l-10 6v8H30z" fill="{c}"/><path d="M30 12h32v8H30zM30 92h58v6H46v6H30z" fill="{s}"/>',
  tacones: '<path d="M12 34q18 22 40 34 28 4 40 24H64Q40 86 22 58l-2 44h-6z" fill="{c}"/><path d="M60 90h32v4H64z" fill="{s}"/>',
  sandalias: '<path d="M8 84q40-14 84 0v8H8z" fill="{s}"/><path d="M16 80q0-34 14-38l6 4q-10 8-10 32zM48 78q2-26 24-20l14 24h-8L66 66q-8 0-10 12z" fill="{c}"/>',
  mocasines: '<path d="M10 46q14 10 28 0l22 14q28 2 32 24v4H10z" fill="{c}"/><path d="M8 86h84v7H28v6H8zM40 48l22 13-6 8-22-14z" fill="{s}"/>',
  bailarinas: '<path d="M8 56q4 20 30 16 20-4 30-12 24 4 24 24v4H10q-6-14-2-32z" fill="{c}"/><path d="M8 86h84v5H8zM66 62l8 4-2 6-10-4z" fill="{s}"/>',
  bolso: '<path d="M32 46q0-32 18-32t18 32" fill="none" stroke="{f}" stroke-width="6"/><path d="M18 44h64l8 58H10z" fill="{c}"/><path d="M18 44h64l2 14H16z" fill="{s}"/>',
  bolsoFiesta: '<rect x="10" y="38" width="80" height="50" rx="9" fill="{c}"/><path d="M10 47q0-9 9-9h62q9 0 9 9L50 68z" fill="{s}"/><circle cx="50" cy="66" r="4" fill="#d4b87a"/>',
  mochila: '<path d="M38 20q0-12 12-12t12 12" fill="none" stroke="{f}" stroke-width="6"/><rect x="20" y="18" width="60" height="88" rx="24" fill="{c}"/><rect x="28" y="62" width="44" height="34" rx="9" fill="{s}"/>',
  bufanda: '<path d="M24 22q26-14 52 0 6 16-6 24l4 58H56l-4-52q-20 0-28-8-6-12 0-22z" fill="{c}"/><path d="M56 94h17l1 10H56z" fill="{s}"/>',
  gorra: '<path d="M18 68q0-38 34-38 30 0 32 38z" fill="{c}"/><path d="M14 66h70q12 2 10 12-40-8-80-2z" fill="{s}"/>',
  gorro: '<path d="M28 66q0-36 22-36t22 36z" fill="{c}"/><path d="M4 70q46-16 92 0-6 16-46 16T4 70z" fill="{c}"/><path d="M28 60q22 8 44 0v8q-22 8-44 0z" fill="{s}"/>',
  cinturon: '<path d="M4 52h92v18H4z" fill="{c}"/><rect x="36" y="45" width="28" height="32" rx="5" fill="none" stroke="#d4b87a" stroke-width="6"/>',
  collar: '<path d="M18 18q4 58 32 66 28-8 32-66" fill="none" stroke="{f}" stroke-width="5" stroke-dasharray="1 8" stroke-linecap="round"/><path d="M50 80l11 13-11 15-11-15z" fill="{c}"/>',
  pendientes: '<path d="M30 28v18M70 28v18" stroke="#d4b87a" stroke-width="4" stroke-linecap="round"/><path d="M30 46q16 26 0 36-16-10 0-36zM70 46q16 26 0 36-16-10 0-36z" fill="{c}"/>',
  gafas: '<path d="M6 50h88" stroke="{f}" stroke-width="6"/><path d="M8 50h36q0 28-18 28T8 50zM56 50h36q0 28-18 28T56 50z" fill="{c}"/>',
  reloj: '<path d="M36 8h28l3 30H33zM33 80h34l-3 30H36z" fill="{s}"/><circle cx="50" cy="59" r="26" fill="#fff" stroke="{f}" stroke-width="8"/><path d="M50 44v15l10 6" fill="none" stroke="{f}" stroke-width="4" stroke-linecap="round"/>',
};
F.pantalonCasual = F.pantalon; F.gabardina = F.abrigo; F.chaquetaDeporte = F.cazadora; F.deportivas = F.zapatillas;
const E = {
  rayas: (c, o) => `<rect width="14" height="14" fill="${c}"/><rect width="14" height="6" fill="${o}"/>`,
  cuadros: (c, o) => `<rect width="14" height="14" fill="${c}"/><path d="M0 0h6v14H0zM0 0h14v6H0z" fill="${o}" opacity=".55"/>`,
  flores: (c, o) => `<rect width="14" height="14" fill="${c}"/><g fill="${o}"><circle cx="4" cy="2.500" r="1.800"/><circle cx="4" cy="6" r="1.800"/><circle cx="2.300" cy="4.200" r="1.800"/><circle cx="5.700" cy="4.200" r="1.800"/><circle cx="11" cy="11" r="1.900"/></g>`,
  animal: (c, o) => `<rect width="14" height="14" fill="${c}"/><g fill="${o}"><ellipse cx="4" cy="4" rx="2.600" ry="1.700"/><ellipse cx="11" cy="8" rx="1.700" ry="2.500"/><ellipse cx="4" cy="11.500" rx="1.900" ry="1.300"/></g>`,
  estampado: (c, o) => `<rect width="14" height="14" fill="${c}"/><path d="M7 2l2 5-2 5-2-5z" fill="${o}"/>`,
};
const claro = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 > 150; };
let turno = 0;
export function dibujar({ tipo, color, estampado }) {
  const hex = COLORES[color].hex, id = 'tela' + ++turno, liso = !E[estampado];
  const otro = estampado === 'animal' ? '#4a3020' : claro(hex) ? (['blanco', 'crema', 'gris', 'plateado'].includes(color) && estampado !== 'flores' ? '#43273a' : '#b8527a') : '#fbdde6';
  const sombra = claro(hex) ? 'rgb(67 39 58/.18)' : 'rgb(255 255 255/.24)';
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 100 120" aria-hidden="true" fill="none" stroke="none">${liso ? '' : `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse">${E[estampado](hex, otro)}</pattern>`}${F[tipo].replaceAll('{c}', liso ? hex : `url(#${id})`).replaceAll('{f}', hex).replaceAll('{s}', sombra)}</svg>`;
  return t.content.firstChild;
}
export const hayDibujo = (tipo) => Object.hasOwn(F, tipo);
