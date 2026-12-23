import { COLORES } from './catalogo.js';
function aLab(r, g, b) {
  const f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const R = f(r), G = f(g), B = f(b);
  const h = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047);
  const y = h(0.2126 * R + 0.7152 * G + 0.0722 * B);
  const z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const paleta = Object.entries(COLORES).map(([id, c]) => ({
  id, lab: aLab(...[1, 3, 5].map((i) => parseInt(c.hex.slice(i, i + 2), 16))),
}));
// La luz cambia mucho la luminosidad de una foto y poco el tono: pesa menos.
const dist = (a, b) => Math.hypot((a[0] - b[0]) * 0.7, a[1] - b[1], a[2] - b[2]);

// Reparto de colores: ignora los píxeles parecidos al borde (el fondo) y da más peso al centro.
export function repartoColor(rgba, n = 224) {
  const borde = [0, 0, 0]; let nb = 0;
  const lab = (x, y) => { const i = (y * n + x) * 4; return aLab(rgba[i], rgba[i + 1], rgba[i + 2]); };
  const bordes = [];
  for (let i = 0; i < n; i += 4) bordes.push(lab(i, 2), lab(i, n - 3), lab(2, i), lab(n - 3, i));
  for (const c of bordes) { nb++; for (let k = 0; k < 3; k++) borde[k] += c[k]; }
  for (let k = 0; k < 3; k++) borde[k] /= nb;
  const contar = (filtrar) => {
    const votos = {}; let total = 0;
    for (let y = 8; y < n - 8; y += 3) for (let x = 8; x < n - 8; x += 3) {
      const c = lab(x, y);
      if (filtrar && dist(c, borde) < 13) continue;
      const d = Math.hypot(x / n - 0.5, y / n - 0.5);
      const peso = Math.max(0.05, 1 - d * 1.7);
      let mejor = paleta[0], md = Infinity;
      for (const p of paleta) { const e = dist(c, p.lab); if (e < md) { md = e; mejor = p; } }
      votos[mejor.id] = (votos[mejor.id] || 0) + peso; total += peso;
    }
    return { votos, total };
  };
  let r = contar(true);
  if (r.total < 180) r = contar(false); // prenda del mismo color que el fondo
  for (const k in r.votos) r.votos[k] /= r.total;
  return r.votos; // { negro: 0.7, blanco: 0.3 }
}
export const colorPrincipal = (rgba) => Object.entries(repartoColor(rgba)).sort((a, b) => b[1] - a[1])[0][0];
