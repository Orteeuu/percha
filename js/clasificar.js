import { deBase64, punto } from './vectores.js';
// Compara los números de una foto con los de cada etiqueta y ordena por parecido.
// `extra` es la capa entrenada con herramientas/entrenar.py: corrige la nota de cada etiqueta.
export function prepararEtiquetas(json, extra = {}) {
  const leer = (n) => Object.entries(json[n]).map(([id, t]) => {
    const x = extra[n]?.[id];
    return { id, v: deBase64(t), w: x && deBase64(x.w), b: x?.b ?? 0, h: x?.h };
  });
  return { tipos: leer('tipos'), estampados: leer('estampados'), colores: leer('colores') };
}
const nota = (h, reparto) => (h ? Object.entries(reparto).reduce((a, [c, x]) => a + x * (h[c] ?? 0), 0) : 0);
function ordenar(v, lista, reparto = {}) {
  const p = lista.map((e) => ({ id: e.id, s: 100 * punto(v, e.v) + (e.w ? punto(v, e.w) + e.b : 0) + nota(e.h, reparto) }));
  const max = Math.max(...p.map((x) => x.s));
  const suma = p.reduce((a, x) => a + Math.exp(x.s - max), 0);
  return p.map((x) => ({ id: x.id, p: Math.exp(x.s - max) / suma })).sort((a, b) => b.p - a.p);
}
// reparto: qué parte de la foto ocupa cada color (repartoColor)
export function clasificar(v, etiquetas, reparto) {
  return { tipos: ordenar(v, etiquetas.tipos), estampados: ordenar(v, etiquetas.estampados), colores: ordenar(v, etiquetas.colores, reparto) };
}
// RGBA de 224×224 → entrada de FashionCLIP (por canales, con la media y el contraste que espera)
const MEDIA = [0.48145466, 0.4578275, 0.40821073], CONTRASTE = [0.26862954, 0.26130258, 0.27577711];
export function aEntrada(rgba) {
  const n = 224 * 224, f = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) f[c * n + i] = (rgba[i * 4 + c] / 255 - MEDIA[c]) / CONTRASTE[c];
  return f;
}
