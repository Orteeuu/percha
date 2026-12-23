import { TIPOS, COLORES, OCASIONES, TIEMPOS } from './catalogo.js';
import { normalizar, punto } from './vectores.js';
import { T } from './idioma.js';
import { compatibles } from './red.js';

const media = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1);

const cat = (p) => TIPOS[p.tipo].cat;
const formal = (p) => TIPOS[p.tipo].formal;
const abriga = (p) => TIPOS[p.tipo].abrigo;
const vivo = (p) => !COLORES[p.color].neutro;
const tono = (c) => COLORES[c].tono;

// Parejas de colores vivos que suelen quedar bien aunque no sean de la misma familia.
const PAREJAS = new Set(['azul|celeste', 'celeste|rosa', 'lila|rosa', 'celeste|lila', 'celeste|menta', 'menta|rosa', 'lila|menta', 'melocoton|rosa', 'coral|melocoton', 'granate|rosa', 'fucsia|rosa', 'lila|morado', 'morado|rosa', 'amarillo|azul', 'amarillo|celeste', 'azul|mostaza', 'granate|mostaza', 'mostaza|verdeOscuro', 'rosa|verdeOscuro', 'celeste|melocoton', 'azul|coral', 'azul|rojo']);
const pareja = (a, b) => {
  if (PAREJAS.has([a, b].sort().join('|'))) return 0.85;
  const d = Math.abs(tono(a) - tono(b));
  return Math.min(d, 360 - d) <= 14 ? 0.7 : 0.2;
};
// Lo que más se nota: pocos colores vivos y que zapatos y bolso no vayan por libre.
function notaColor(prendas) {
  const vivos = [...new Set(prendas.filter(vivo).map((p) => p.color))];
  if (vivos.length > 2) return 0.08;
  let n = vivos.length === 2 ? pareja(...vivos) : 1;
  for (const p of prendas) {
    if (!vivo(p) || !['zapatos', 'bolso', 'accesorio'].includes(cat(p))) continue;
    const repite = prendas.some((q) => q !== p && q.color === p.color);
    const otroVivo = prendas.some((q) => q !== p && vivo(q) && q.color !== p.color);
    if (otroVivo && !repite) n *= 0.6;
  }
  const neutros = new Set(prendas.filter((p) => !vivo(p)).map((p) => p.color));
  if (neutros.size > 3) n *= 0.8;
  if (neutros.has('negro') && neutros.has('marino')) n *= 0.85;
  return n;
}
// Combinaciones de tipos que no se llevan juntas.
function notaMezcla(prendas) {
  const hay = (...l) => prendas.some((p) => l.includes(p.tipo));
  const de = (c) => prendas.find((p) => cat(p) === c);
  let n = 1;
  const cuerpo = prendas.filter((p) => !['bolso', 'accesorio'].includes(cat(p)));
  const f = cuerpo.map(formal), salto = Math.max(...f) - Math.min(...f);
  if (salto >= 3) n *= 0.1; else if (salto === 2) n *= 0.5;
  if (hay('deportivas') && (de('entero') || hay('falda', 'minifalda', 'pantalon', 'camisa', 'blusa', 'blazer', 'abrigo', 'gabardina', 'vaqueros'))) n *= 0.2;
  if (hay('chandal', 'topDeporte', 'chaquetaDeporte') && (de('entero') || hay('falda', 'minifalda', 'pantalon', 'camisa', 'blusa', 'tacones', 'mocasines', 'bailarinas', 'sandalias', 'blazer', 'abrigo', 'gabardina'))) n *= 0.15;
  if (hay('vestidoFiesta', 'topFiesta') && hay('zapatillas', 'deportivas', 'mochila', 'gorra', 'sudadera', 'plumifero', 'chaquetaDeporte')) n *= 0.2;
  if (hay('sandalias') && hay('abrigo', 'plumifero', 'bufanda', 'gorro', 'jersey')) n *= 0.2;
  if (hay('corto', 'tirantes') && hay('abrigo', 'plumifero', 'bufanda', 'gorro')) n *= 0.35;
  if (hay('jersey', 'sudadera') && hay('corto')) n *= 0.6;
  if (hay('sudadera') && hay('blazer', 'chaquetaPunto', 'pantalon', 'tacones')) n *= 0.4;
  if (hay('cinturon') && !hay('vaqueros', 'pantalon', 'pantalonCasual', 'corto', 'falda', 'minifalda')) n *= 0.4;
  if (hay('gorra') && prendas.some((p) => formal(p) >= 2)) n *= 0.4;
  if (hay('mochila') && prendas.some((p) => formal(p) >= 2)) n *= 0.6;
  return n;
}
function notaFormal(prendas, ocasion) {
  const objetivo = OCASIONES[ocasion].formal;
  const cuerpo = prendas.filter((p) => cat(p) !== 'accesorio');
  let n = Math.max(0.05, 1 - media(cuerpo.map((p) => Math.abs(formal(p) - objetivo))) / 1.7);
  const deporte = cuerpo.filter((p) => formal(p) === 0).length;
  if (ocasion === 'deporte') {
    if (!prendas.some((p) => p.tipo === 'deportivas')) n *= 0.4;
    if (prendas.some((p) => cat(p) === 'entero' || p.tipo === 'vaqueros')) n *= 0.15;
  } else if (deporte) n *= ocasion === 'diario' ? 0.6 : 0.15;
  return n;
}
function notaTiempo(prendas, tiempo) {
  const objetivo = TIEMPOS[tiempo].abrigo;
  const cuerpo = prendas.filter((p) => !['bolso', 'accesorio'].includes(cat(p)));
  let n = Math.max(0.05, 1 - media(cuerpo.map((p) => Math.abs(abriga(p) - objetivo))) / 1.9);
  if (tiempo === 'frio' && !prendas.some((p) => cat(p) === 'abrigo')) n *= 0.5;
  if (tiempo === 'calor' && prendas.some((p) => abriga(p) === 3 || (cat(p) === 'abrigo' && abriga(p) > 1))) n *= 0.2;
  return n;
}

// Resumen numérico de un outfit: la media de los números de sus prendas.
function resumen(prendas) {
  const vs = prendas.filter((p) => p.v).map((p) => p.v);
  if (!vs.length) return null;
  const s = new Float32Array(vs[0].length);
  for (const v of vs) for (let i = 0; i < s.length; i++) s[i] += v[i];
  return normalizar(s);
}

// Gustos: un outfit gana nota si se parece a los 👍 y la pierde si se parece a los 👎.
// Cuentan sus votos con su ropa y los que da a los outfits de otras personas (gustos.json).
export function crearGusto(votos, porId, ejemplos) {
  const centro = ejemplos?.media;
  const centrar = (n) => (n && centro && n.length === centro.length ? normalizar(n.map((x, i) => x - centro[i])) : null);
  const datos = votos.map((x) => {
    const prendas = x.prendas.map((id) => porId.get(id)).filter(Boolean);
    const e = x.ejemplo !== undefined && ejemplos?.lista.find((o) => o.id === x.ejemplo);
    return { valor: x.valor, ids: new Set(x.prendas), n: e ? e.n : centrar(resumen(prendas)) };
  }).filter((d) => d.n || d.ids.size);
  return (prendas) => {
    if (!datos.length) return 0;
    const n = centrar(resumen(prendas));
    let suma = 0, peso = 0;
    for (const d of datos) {
      const comunes = prendas.filter((p) => d.ids.has(p.id)).length;
      let w = (comunes / Math.max(prendas.length, d.ids.size)) ** 2;
      if (n && d.n) w += Math.exp((punto(n, d.n) - 1) * 5);
      suma += w * d.valor; peso += w;
    }
    return suma / (peso + 0.3); // con pocos votos influye poco
  };
}

// Las reglas solas casi no distinguen un outfit real de uno al azar (54 %); fitcheck sí (76 %).
// Por eso manda fitcheck, y las reglas solo ajustan plan, tiempo y choques de color (77 %).
function reglas(prendas, { ocasion, tiempo }) {
  const p = { color: notaColor(prendas), mezcla: notaMezcla(prendas), formal: notaFormal(prendas, ocasion), tiempo: notaTiempo(prendas, tiempo) };
  return { partes: p, base: 0.5 * Math.log(p.color * p.mezcla) + 0.7 * Math.log(p.formal * p.tiempo) };
}
export function puntuar(prendas, op) {
  const { partes, base } = reglas(prendas, op), g = op.gusto(prendas);
  return { nota: base + compatibles(prendas) + 3 * g, partes, gusto: g };
}

const azar = (l) => l[Math.floor(Math.random() * l.length)];
export const clave = (prendas) => prendas.map((p) => p.id).sort().join('|');

export function queFalta(prendas) {
  const hay = (c) => prendas.some((p) => TIPOS[p.tipo].cat === c);
  const falta = [];
  if (!hay('entero')) {
    if (!hay('arriba')) falta.push('una parte de arriba');
    if (!hay('abajo')) falta.push('una parte de abajo');
  }
  if (!hay('zapatos')) falta.push('unos zapatos');
  return falta;
}

const barajar = (l) => { const c = [...l]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
// Ordena por nota restando un poco a las prendas que ya han salido, para no repetir siempre las mismas.
function variar(lista, cuantos) {
  const quedan = [...lista], usos = new Map(), salida = [];
  while (quedan.length && salida.length < cuantos) {
    let k = 0, max = -Infinity;
    quedan.forEach((o, i) => { const v = o.nota - 0.45 * o.prendas.reduce((a, p) => a + (usos.get(p.id) ?? 0), 0); if (v > max) { max = v; k = i; } });
    const [o] = quedan.splice(k, 1);
    for (const p of o.prendas) usos.set(p.id, (usos.get(p.id) ?? 0) + 1);
    salida.push(o);
  }
  return salida;
}
export function generar(armario, op) {
  const { tiempo, fijas = [], vistos = new Set() } = op;
  const por = {}, fija = {};
  for (const p of armario) (por[cat(p)] ??= []).push(p);
  for (const p of fijas) fija[cat(p)] = p;
  const de = (c) => (fija[c] ? [fija[c]] : por[c] ?? []);
  if (!por.zapatos) return [];

  // 1. La base: vestido, o arriba + abajo, con zapatos y abrigo si hace falta.
  const cuerpos = [];
  if (!fija.arriba && !fija.abajo) for (const e of de('entero')) cuerpos.push([e]);
  if (!fija.entero) for (const a of de('arriba')) for (const b of de('abajo')) cuerpos.push([a, b]);
  const abrigos = fija.abrigo ? [fija.abrigo] : tiempo === 'calor' ? [null] : [null, ...de('abrigo')];
  const zapatos = de('zapatos'), TOPE = 5000, bases = [];
  const probar = (c, z, a) => { const prendas = [a, ...c, z].filter(Boolean); bases.push({ prendas, base: reglas(prendas, op).base }); };
  if (cuerpos.length * zapatos.length * abrigos.length <= TOPE) for (const c of cuerpos) for (const z of zapatos) for (const a of abrigos) probar(c, z, a);
  else for (let i = 0; i < TOPE; i++) probar(azar(cuerpos), azar(zapatos), azar(abrigos));
  if (!bases.length) return [];

  // 2. Las reglas quitan lo que no toca (plan, tiempo, choques) y fitcheck elige entre lo que queda.
  const tope = Math.max(...bases.map((b) => b.base));
  const pasan = barajar(bases.filter((b) => b.base >= tope - 1.2)).slice(0, 90);
  const nota = (prendas) => ({ prendas, clave: clave(prendas), ...puntuar(prendas, op) });
  const buenos = pasan.map((b) => nota(b.prendas)).sort((a, b) => b.nota - a.nota);

  // 3. Bolso y complemento, solo si mejoran el conjunto.
  const lista = [], claves = new Set();
  for (let o of variar(buenos.filter((x) => x.nota >= buenos[0].nota - 2.5), 12)) {
    for (const c of ['bolso', 'accesorio']) {
      const mejor = barajar(de(c)).slice(0, 5).map((x) => nota([...o.prendas, x])).sort((a, b) => b.nota - a.nota)[0];
      if (mejor && (fija[c] || mejor.nota >= o.nota)) o = mejor;
    }
    if (!claves.has(o.clave)) { claves.add(o.clave); lista.push(o); }
  }
  lista.sort((a, b) => b.nota - a.nota);

  // 4. Solo los buenos: nada que quede lejos del mejor que se puede hacer con este armario.
  return variar(lista.filter((o) => !vistos.has(o.clave) && o.nota >= lista[0].nota - 2.5), 12);
}

export function explicar(o) {
  const vivos = [...new Set(o.prendas.map((p) => p.color))].filter((c) => !COLORES[c].neutro);
  const color = (c) => T(COLORES[c].nombre).toLowerCase();
  let f;
  if (vivos.length === 0) f = T('Tonos neutros, fáciles de combinar');
  else if (vivos.length === 1) f = T('Destaca un toque de {0} sobre tonos neutros', color(vivos[0]));
  else if (o.partes.color >= 0.7) f = T('{0} y {1} van bien juntos', T(COLORES[vivos[0]].nombre), color(vivos[1]));
  else f = T('Mezcla de colores atrevida');
  if (o.gusto > 0.15) return T('{0}, y se parece a lo que te gusta.', f);
  if (Math.min(o.partes.formal, o.partes.mezcla) < 0.45) return T('{0}; es lo más cercano que tienes para este plan.', f);
  if (o.partes.tiempo < 0.4) return T('{0}; te falta ropa para este tiempo.', f);
  return f + '.';
}
