import { prepararEtiquetas, clasificar } from './clasificar.js';
import { repartoColor } from './color.js';
// Si Safari se queda sin memoria, recarga la página sin avisar. Esta marca lo
// detecta en el siguiente arranque y la app pasa a modo manual.
const MARCA = 'percha-ia-en-curso', APAGADA = 'percha-ia-apagada';
export const falloMemoria = !!localStorage.getItem(MARCA);
if (falloMemoria) {
  localStorage.removeItem(MARCA);
  localStorage.setItem(APAGADA, '1');
}
export const activa = () => !localStorage.getItem(APAGADA);
export const activar = (si) => (si ? localStorage.removeItem(APAGADA) : localStorage.setItem(APAGADA, '1'));

// Salir de la app a mitad de un análisis no es un fallo de memoria.
addEventListener('pagehide', () => localStorage.removeItem(MARCA));

let trabajador, etiquetas, reposo, turno = 0;
const pendientes = new Map();
export const avisos = { progreso: () => {} };

function cerrar(error) {
  trabajador?.terminate();
  trabajador = undefined;
  localStorage.removeItem(MARCA);
  for (const p of pendientes.values()) p.mal(error);
  pendientes.clear();
}
function pedir(datos) {
  clearTimeout(reposo);
  if (!trabajador) {
    trabajador = new Worker(new URL('./ia-worker.js', import.meta.url), { type: 'module' });
    trabajador.onerror = (e) => cerrar(new Error(e.message || 'La IA no ha podido arrancar'));
    trabajador.onmessage = ({ data }) => {
      if (data.tipo === 'progreso') return avisos.progreso(data.valor);
      const p = pendientes.get(data.id);
      pendientes.delete(data.id);
      if (!pendientes.size) {
        localStorage.removeItem(MARCA);
        reposo = setTimeout(() => cerrar(new Error('cerrada')), 45000); // libera la memoria del móvil
      }
      data.tipo === 'error' ? p?.mal(new Error(data.mensaje)) : p?.ok(data);
    };
  }
  localStorage.setItem(MARCA, '1');
  return new Promise((ok, mal) => {
    const id = ++turno;
    pendientes.set(id, { ok, mal });
    trabajador.postMessage({ id, ...datos });
  });
}
export async function analizar(rgba) {
  const leer = (n) => fetch(new URL(`../data/${n}.json`, import.meta.url)).then((r) => r.json());
  etiquetas ??= Promise.all([leer('etiquetas'), leer('entrenado')]).then(([e, x]) => prepararEtiquetas(e, x)).catch((e) => { etiquetas = undefined; throw e; });
  const lista = await etiquetas;
  const { v, ms } = await pedir({ rgba });
  localStorage.setItem('percha-ia-ms', ms);
  return { v, ms, ...clasificar(v, lista, repartoColor(rgba)) };
}
