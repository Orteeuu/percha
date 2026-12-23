import { deBase64, punto } from './vectores.js';
// Compara los números de una foto con los de cada etiqueta y ordena por parecido.
export function prepararEtiquetas(json) {
  const leer = (g) => Object.entries(g).map(([id, t]) => ({ id, v: deBase64(t) }));
  return { tipos: leer(json.tipos), estampados: leer(json.estampados), colores: leer(json.colores) };
}
function ordenar(v, lista) {
  const p = lista.map((e) => ({ id: e.id, s: 100 * punto(v, e.v) }));
  const max = Math.max(...p.map((x) => x.s));
  const suma = p.reduce((a, x) => a + Math.exp(x.s - max), 0);
  return p.map((x) => ({ id: x.id, p: Math.exp(x.s - max) / suma })).sort((a, b) => b.p - a.p);
}
export function clasificar(v, etiquetas) {
  return { tipos: ordenar(v, etiquetas.tipos), estampados: ordenar(v, etiquetas.estampados), colores: ordenar(v, etiquetas.colores) };
}
// RGBA de 224×224 → entrada del modelo (valores entre -1 y 1, por canales)
export function aEntrada(rgba) {
  const n = 224 * 224, f = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) f[c * n + i] = rgba[i * 4 + c] / 127.5 - 1;
  return f;
}
