import * as ort from '../vendor/ort.wasm.min.mjs';
import { aEntrada } from './clasificar.js';
import { normalizar } from './vectores.js';

const MODELO = new URL('../modelo/fashionclip-q4.onnx', import.meta.url).href;
const CACHE = 'percha-modelo-v2';
ort.env.wasm.wasmPaths = new URL('../vendor/', import.meta.url).href;
ort.env.wasm.numThreads = 1; // varios hilos necesitan cabeceras que el alojamiento gratuito no siempre da

async function descargar() {
  caches.delete('percha-modelo-v1').catch(() => {}); // el modelo anterior ya no se usa
  const cache = await caches.open(CACHE).catch(() => null);
  const previa = await cache?.match(MODELO);
  if (previa) return new Uint8Array(await previa.arrayBuffer());
  const r = await fetch(MODELO);
  if (!r.ok) throw new Error('descarga');
  const total = Number(r.headers.get('content-length')) || 63.7e6;
  const trozos = [];
  let hecho = 0;
  const lector = r.body.getReader();
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    trozos.push(value);
    hecho += value.length;
    postMessage({ tipo: 'progreso', valor: Math.min(1, hecho / total) });
  }
  const todo = new Uint8Array(hecho);
  let pos = 0;
  while (trozos.length) { const t = trozos.shift(); todo.set(t, pos); pos += t.length; }
  try { await cache?.put(MODELO, new Response(todo)); } catch { /* sin espacio: se descargará otra vez */ }
  return todo;
}

let sesion;
function preparar() {
  sesion ??= descargar()
    .then((b) => ort.InferenceSession.create(b, { executionProviders: ['wasm'], enableCpuMemArena: false }))
    .catch((e) => { sesion = undefined; throw e; });
  return sesion;
}

onmessage = async ({ data }) => {
  try {
    const s = await preparar();
    if (!data.rgba) return postMessage({ tipo: 'fin', id: data.id });
    const t0 = performance.now();
    const x = new ort.Tensor('float32', aEntrada(data.rgba), [1, 3, 224, 224]);
    const r = await s.run({ [s.inputNames[0]]: x });
    const v = normalizar((r.image_embeds ?? r[s.outputNames[0]]).data);
    postMessage({ tipo: 'fin', id: data.id, v, ms: Math.round(performance.now() - t0) });
  } catch (e) {
    postMessage({ tipo: 'error', id: data.id, mensaje: String(e?.message ?? e) });
  }
};
