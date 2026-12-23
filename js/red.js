import { TIPOS } from './catalogo.js';
import { deBase64, normalizar } from './vectores.js';
// fitcheck (Erenalp Tunay, CC BY-NC 4.0): puntúa si las prendas de un outfit combinan.
// Es un Transformer de 2 capas sobre los números de imagen y de texto de cada prenda.
// data/fitcheck.bin guarda sus pesos en 16 bits; data/fitcheck.json, dónde empieza cada uno.
let W = null, textos = null, memoria = new WeakMap();
const D = 256, CAB = 8, DC = D / CAB;
export const CATEGORIAS = ['<pad>', 'unknown', 'accessories', 'all-body', 'bags', 'bottoms', 'hats', 'jewellery', 'outerwear', 'scarves', 'shoes', 'sunglasses', 'tops'];
const DE_CAT = { arriba: 'tops', abajo: 'bottoms', entero: 'all-body', abrigo: 'outerwear', zapatos: 'shoes', bolso: 'bags', accesorio: 'accessories' };
const DE_TIPO = { gorra: 'hats', gorro: 'hats', bufanda: 'scarves', gafas: 'sunglasses', collar: 'jewellery', pendientes: 'jewellery', pulsera: 'jewellery', reloj: 'jewellery' };

function deMedia(u) { // número de 16 bits → número normal
  const s = u & 0x8000 ? -1 : 1, e = (u >> 10) & 31, m = u & 1023;
  return e === 0 ? s * m * 2 ** -24 : s * (1 + m / 1024) * 2 ** (e - 15);
}
export function cargarRed(indice, datos, vectoresTexto) {
  const u = new Uint16Array(datos), w = {};
  for (const [n, [ini, largo]] of Object.entries(indice)) w[n] = Float32Array.from(u.subarray(ini, ini + largo), deMedia);
  W = w; textos = vectoresTexto; memoria = new WeakMap();
}
// Descripción de la prenda ("pink floral dress") en números, a partir de su ficha.
export function lectorTextos(json) {
  const media = deBase64(json.media);
  return (p) => {
    const v = media.slice();
    for (const t of [json.colores[p.color], json.estampados[p.estampado], json.tipos[p.tipo]]) { const d = deBase64(t); for (let i = 0; i < v.length; i++) v[i] += d[i]; }
    return normalizar(v);
  };
}

function norma(x, n, p) { // LayerNorm, fila a fila
  const w = W[p + '.weight'], b = W[p + '.bias'], y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i += n) {
    let m = 0, v = 0;
    for (let k = 0; k < n; k++) m += x[i + k];
    m /= n;
    for (let k = 0; k < n; k++) v += (x[i + k] - m) ** 2;
    const s = Math.sqrt(v / n + 1e-5);
    for (let k = 0; k < n; k++) y[i + k] = ((x[i + k] - m) / s) * w[k] + b[k];
  }
  return y;
}
function lineal(x, n, w, b) { // filas de n → filas de b.length
  const o = b.length, f = x.length / n, y = new Float32Array(f * o);
  for (let i = 0; i < f; i++) for (let j = 0; j < o; j++) {
    let s0 = 0, s1 = 0, s2 = 0, s3 = 0; // n siempre es múltiplo de 4
    for (let a = i * n, c = j * n, f = a + n; a < f; a += 4, c += 4) {
      s0 += x[a] * w[c]; s1 += x[a + 1] * w[c + 1]; s2 += x[a + 2] * w[c + 2]; s3 += x[a + 3] * w[c + 3];
    }
    y[i * o + j] = b[j] + s0 + s1 + s2 + s3;
  }
  return y;
}
const capa = (x, n, p) => lineal(x, n, W[p + '.weight'], W[p + '.bias']);
function erf(x) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const r = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x < 0 ? -r : r;
}
const suma = (a, b) => { for (let i = 0; i < a.length; i++) a[i] += b[i]; return a; };

// La parte que depende solo de la prenda: se calcula una vez y se reutiliza.
export function codificar(imagen, texto, categoria) {
  const f = new Float32Array(1024); f.set(imagen); if (texto) f.set(texto, 512);
  const x = capa(norma(f, 1024, 'items.input_norm'), 1024, 'items.project');
  const c = CATEGORIAS.indexOf(categoria) * D, e = W['items.category.weight'];
  for (let k = 0; k < D; k++) x[k] += e[c + k];
  const y = norma(x, D, 'items.norm');
  return { x: y, q: proyeccion(y, 0, 0, 768) };
}
// Consulta, clave y valor de cada fila (columnas ini…fin de las 768).
function proyeccion(x, l, ini, fin) {
  const p = `layers.${l}.`;
  return lineal(norma(x, D, p + 'norm1'), D, W[p + 'attn.in_proj_weight'].subarray(ini * D, fin * D), W[p + 'attn.in_proj_bias'].subarray(ini, fin));
}
let inicio; // lo mismo, para la fila que resume el outfit
export function puntuarRed(prendas) {
  const n = prendas.length + 1;
  let x = new Float32Array(n * D);
  if (inicio?.x !== W.outfit_token) inicio = { x: W.outfit_token, q: proyeccion(W.outfit_token, 0, 0, 768) };
  const filas0 = [inicio, ...prendas], q0 = new Float32Array(n * 768);
  filas0.forEach((p, i) => { x.set(p.x, i * D); q0.set(p.q, i * 768); });
  for (let l = 0; l < 2; l++) {
    const p = `layers.${l}.`;
    // En la última capa solo hace falta la fila del outfit.
    let q = q0;
    if (l) {
      q = new Float32Array(n * 768);
      q.set(proyeccion(x.subarray(0, D), l, 0, D));
      const kv = proyeccion(x, l, D, 768);
      for (let i = 0; i < n; i++) q.set(kv.subarray(i * 512, i * 512 + 512), i * 768 + D);
    }
    const filas = l ? 1 : n, h = new Float32Array(filas * D);
    for (let c = 0; c < CAB; c++) for (let i = 0; i < filas; i++) {
      const a = new Float64Array(n); let max = -Infinity, tot = 0;
      for (let j = 0; j < n; j++) { let s = 0; for (let k = 0; k < DC; k++) s += q[i * 768 + c * DC + k] * q[j * 768 + D + c * DC + k]; a[j] = s / Math.sqrt(DC); if (a[j] > max) max = a[j]; }
      for (let j = 0; j < n; j++) tot += a[j] = Math.exp(a[j] - max);
      for (let j = 0; j < n; j++) for (let k = 0; k < DC; k++) h[i * D + c * DC + k] += (a[j] / tot) * q[j * 768 + 2 * D + c * DC + k];
    }
    x = suma(x.slice(0, filas * D), capa(h, D, p + 'attn.out_proj'));
    const g = capa(norma(x, D, p + 'norm2'), D, p + 'ff.0');
    for (let i = 0; i < g.length; i++) g[i] *= 0.5 * (1 + erf(g[i] / Math.SQRT2));
    x = suma(x, capa(g, 512, p + 'ff.3'));
  }
  return capa(norma(x, D, 'norm'), D, 'head')[0];
}

function codigo(p) {
  if (p.v?.length !== 512) return null;
  const clave = `${p.tipo}|${p.color}|${p.estampado}`, previo = memoria.get(p.v);
  if (previo?.clave === clave) return previo.x;
  const x = codificar(p.v, textos?.(p), DE_TIPO[p.tipo] ?? DE_CAT[TIPOS[p.tipo].cat]);
  memoria.set(p.v, { clave, x });
  return x;
}
// Nota de fitcheck: por encima de 0 combinan, por debajo no. Sin red o sin números, 0: ni suma ni resta.
export function compatibles(prendas) {
  if (!W) return 0;
  const x = prendas.map(codigo).filter(Boolean);
  return x.length < 2 ? 0 : puntuarRed(x);
}
