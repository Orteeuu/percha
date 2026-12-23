import { TIPOS, COLORES, OCASIONES, TIEMPOS } from './catalogo.js';
import { normalizar, punto } from './vectores.js';

const media = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1);

function notaColor(prendas) {
  const colores = [...new Set(prendas.map((p) => p.color))];
  const vivos = colores.filter((c) => !COLORES[c].neutro);
  if (!vivos.length) return colores.length === 1 ? 0.75 : 0.85;
  if (vivos.length === 1) return 1;
  let peor = 1;
  for (let i = 0; i < vivos.length; i++) for (let j = i + 1; j < vivos.length; j++) {
    let d = Math.abs(COLORES[vivos[i]].tono - COLORES[vivos[j]].tono);
    d = Math.min(d, 360 - d);
    peor = Math.min(peor, d <= 40 ? 0.9 : d >= 150 ? 0.7 : 0.35);
  }
  return Math.max(0, peor - 0.25 * (vivos.length - 2));
}
function notaEstampado(prendas) {
  const n = prendas.filter((p) => p.estampado !== 'liso').length;
  return n === 0 ? 0.85 : n === 1 ? 1 : n === 2 ? 0.35 : 0;
}
function notaFormal(prendas, ocasion) {
  const f = prendas.map((p) => TIPOS[p.tipo].formal);
  const objetivo = OCASIONES[ocasion].formal;
  const lejos = media(f.map((x) => Math.abs(x - objetivo)));
  return Math.max(0, 1 - lejos / 1.6 - Math.max(0, Math.max(...f) - Math.min(...f) - 1) * 0.25);
}
function notaTiempo(prendas, tiempo) {
  const objetivo = TIEMPOS[tiempo].abrigo;
  const cuerpo = prendas.filter((p) => !['bolso', 'accesorio'].includes(TIPOS[p.tipo].cat));
  return Math.max(0, 1 - media(cuerpo.map((p) => Math.abs(TIPOS[p.tipo].abrigo - objetivo))) / 1.8);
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
export function crearGusto(votos, porId) {
  const datos = votos.map((x) => {
    const prendas = x.prendas.map((id) => porId.get(id)).filter(Boolean);
    return { valor: x.valor, ids: new Set(x.prendas), n: resumen(prendas) };
  });
  return (prendas) => {
    if (!datos.length) return 0;
    const n = resumen(prendas);
    let suma = 0, peso = 0;
    for (const d of datos) {
      const comunes = prendas.filter((p) => d.ids.has(p.id)).length;
      let w = (comunes / Math.max(prendas.length, d.ids.size)) ** 2;
      if (n && d.n) w += Math.exp((punto(n, d.n) - 1) * 14) * 0.6;
      suma += w * d.valor; peso += w;
    }
    return suma / (peso + 0.8); // con pocos votos influye poco
  };
}

export function puntuar(prendas, { ocasion, tiempo, gusto }) {
  const partes = {
    color: notaColor(prendas), estampado: notaEstampado(prendas),
    formal: notaFormal(prendas, ocasion), tiempo: notaTiempo(prendas, tiempo),
  };
  const g = gusto(prendas);
  const base = partes.color * 0.3 + partes.estampado * 0.12 + partes.formal * 0.33 + partes.tiempo * 0.25;
  return { nota: base + g * 0.35, partes, gusto: g };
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

export function generar(armario, op) {
  const { tiempo, fijas = [], vistos = new Set() } = op;
  const por = {};
  for (const p of armario) (por[TIPOS[p.tipo].cat] ??= []).push(p);
  const fija = {};
  for (const p of fijas) fija[TIPOS[p.tipo].cat] = p;
  const elegir = (c) => fija[c] ?? (por[c] ? azar(por[c]) : null);
  const conEntero = !!por.entero && !fija.arriba && !fija.abajo;
  const conDos = !!((por.arriba && por.abajo) && !fija.entero);
  if ((!conEntero && !conDos) || !por.zapatos) return [];

  const mejores = new Map();
  for (let i = 0; i < 2500; i++) {
    const entero = conEntero && (!conDos || Math.random() < 0.35);
    const o = entero ? [elegir('entero')] : [elegir('arriba'), elegir('abajo')];
    const pAbrigo = tiempo === 'frio' ? 1 : tiempo === 'templado' ? 0.5 : 0;
    if (fija.abrigo || Math.random() < pAbrigo) o.unshift(elegir('abrigo'));
    o.push(elegir('zapatos'));
    if (fija.bolso || Math.random() < 0.6) o.push(elegir('bolso'));
    if (fija.accesorio || Math.random() < 0.35) o.push(elegir('accesorio'));
    const prendas = o.filter(Boolean);
    const k = clave(prendas);
    if (vistos.has(k) || mejores.has(k)) continue;
    mejores.set(k, { prendas, clave: k, ...puntuar(prendas, op) });
  }
  const lista = [...mejores.values()].sort((a, b) => b.nota - a.nota);
  // Variedad: evita enseñar seguidos outfits casi iguales.
  const salida = [];
  for (const o of lista) {
    if (salida.length >= 12) break;
    const ids = new Set(o.prendas.map((p) => p.id));
    const repite = salida.slice(-3).some((s) => s.prendas.filter((p) => ids.has(p.id)).length >= Math.max(2, o.prendas.length - 1));
    if (!repite) salida.push(o);
  }
  return salida.length ? salida : lista.slice(0, 5);
}

export function explicar(o, { ocasion, tiempo }) {
  const vivos = [...new Set(o.prendas.map((p) => p.color))].filter((c) => !COLORES[c].neutro);
  const f = [];
  if (vivos.length === 0) f.push('Tonos neutros, fáciles de combinar');
  else if (vivos.length === 1) f.push(`El ${COLORES[vivos[0]].nombre.toLowerCase()} destaca sobre tonos neutros`);
  else if (o.partes.color >= 0.7) f.push(`${vivos.slice(0, 2).map((c) => COLORES[c].nombre).join(' y ').toLowerCase().replace(/^./, (x) => x.toUpperCase())} van bien juntos`);
  else f.push('Mezcla de colores atrevida');
  if (o.gusto > 0.15) f.push('se parece a lo que te gusta');
  else if (o.partes.formal < 0.45) f.push(`es lo más cercano que tienes para ${OCASIONES[ocasion].nombre.toLowerCase()}`);
  else if (o.partes.tiempo < 0.4) f.push(`te falta ropa para ${TIEMPOS[tiempo].nombre.toLowerCase()}`);
  return f.join(', y ').replace(', y es lo', '; es lo').replace(', y te falta', '; te falta') + '.';
}
