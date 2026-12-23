import { T } from './idioma.js';
// Burbujas que explican los botones la primera vez.
const marca = (k) => 'percha-guia-' + k;
export const reiniciar = () => ['menu', 'outfit'].forEach((k) => localStorage.removeItem(marca(k)));

const ropa = {
  camiseta: (c) => `<path d="M-30-30l18-8q12 10 24 0l18 8 16 24-16 10-6-8v46h-48v-46l-6 8-16-10z" fill="${c}"/>`,
  falda: (c) => `<path d="M-20-34h40l18 70q-38 12-76 0z" fill="${c}"/>`,
  zapato: (c) => `<path d="M-38-14q10 8 22 0l22 16q26 2 32 14v8h-76z" fill="${c}"/><path d="M-38 24h76v7h-76z" fill="#fff"/>`,
  pantalon: (c) => `<path d="M-24-40h48l6 80h-22l-8-52-8 52h-22z" fill="${c}"/>`,
};
const svg = (caja, dentro) => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="${caja}" aria-hidden="true">${dentro}</svg>`; return t.content.firstChild; };
const en = (x, y, k, d, giro = 0) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${k})">${d}</g>`;
export function perchas(h) {
  const una = (r, c, y) => svg('-50 0 100 150', `<path d="M0 34V26q0-6 5-9a8 8 0 1 0-13-7M0 34L-34 54H34z" fill="none" stroke="var(--oro)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${en(0, y, 1, ropa[r](c))}`);
  return h('div.perchas', { 'aria-hidden': 'true' }, una('camiseta', '#f2a0b5', 88), una('falda', '#c9b3e6', 88), una('pantalon', '#f6c3a4', 92));
}

// pasos: { en: selector del botón (sin él, la burbuja sale centrada), t: título, d: explicación, extra, boton }
export function crearGuia(h) {
  const guia = h('dialog', { id: 'guia', 'aria-label': 'Guía' });
  document.body.append(guia);
  return (nombre, pasos) => {
    if (localStorage.getItem(marca(nombre)) || guia.open) return Promise.resolve();
    const hay = pasos.filter((p) => p && (!p.en || document.querySelector(p.en)));
    if (!hay.length) return Promise.resolve();
    return new Promise((fin) => {
      let n = 0;
      const foco = h('div.foco');
      const coloca = () => {
        const p = hay[n], ultimo = n === hay.length - 1;
        const r = p.en && document.querySelector(p.en)?.getBoundingClientRect();
        if (p.en && !r) return guia.close();
        const c = r || { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0, bottom: innerHeight / 2 };
        const m = r ? 4 : 0;
        Object.assign(foco.style, { left: c.left - m + 'px', top: c.top - m + 'px', width: c.width + 2 * m + 'px', height: c.height + 2 * m + 'px' });
        foco.classList.toggle('nada', !r);
        const debajo = c.top + c.height / 2 < innerHeight / 2;
        const b = h(`div.burbuja.${!r ? 'centro' : debajo ? 'abajo' : 'encima'}`, { 'aria-live': 'polite' }, h('h2', null, p.t), h('p', null, p.d), p.extra?.(coloca),
          h('div.pie', null, h('button', { onclick: () => guia.close() }, ultimo ? '' : 'Saltar'), h('small', null, T('{0} de {1}', n + 1, hay.length)),
            h('button.ok', { onclick: () => { if (ultimo) guia.close(); else { n++; coloca(); } } }, p.boton ?? (ultimo ? 'Entendido' : 'Siguiente'))));
        if (ultimo) b.querySelector('.pie button').hidden = true;
        guia.replaceChildren(foco, b);
        const alto = b.offsetHeight;
        // Si el elemento es muy grande, la burbuja se apoya sobre él en vez de salirse de la pantalla.
        const y = !r ? (innerHeight - alto) / 2 : debajo ? Math.min(c.bottom + 22, innerHeight - alto - 16) : Math.max(16, c.top - alto - 22);
        b.style.top = y + 'px';
        b.style.setProperty('--flecha', Math.max(30, Math.min(b.offsetWidth - 30, c.left + c.width / 2 - b.offsetLeft)) + 'px');
        b.querySelector('.ok').focus({ preventScroll: true, focusVisible: false });
      };
      addEventListener('resize', coloca);
      guia.onclose = () => { removeEventListener('resize', coloca); localStorage.setItem(marca(nombre), '1'); fin(); };
      guia.showModal(); coloca();
    });
  };
}
