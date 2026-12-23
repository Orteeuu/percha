// Convierte las descripciones de js/catalogo.js en números (data/etiquetas.json).
// Solo hace falta repetirlo si se cambian los tipos de prenda.
// Uso: node etiquetas.mjs <carpeta del proyecto> <text_model.onnx>   (con @huggingface/transformers y onnxruntime-web)
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { AutoTokenizer } from '@huggingface/transformers';
import * as ort from 'onnxruntime-web/wasm';
ort.env.wasm.numThreads = 1;
const [, , raiz, modelo] = process.argv;
const { TIPOS, ESTAMPADOS, COLORES } = await import(pathToFileURL(raiz + '/js/catalogo.js').href);
const { normalizar, aBase64 } = await import(pathToFileURL(raiz + '/js/vectores.js').href);
const tok = await AutoTokenizer.from_pretrained('Marqo/marqo-fashionSigLIP');
const s = await ort.InferenceSession.create(fs.readFileSync(modelo));
async function numeros(texto) {
  const { input_ids } = tok([texto.toLowerCase()], { padding: 'max_length', truncation: true, max_length: 64 });
  const r = await s.run({ input_ids: new ort.Tensor('int64', input_ids.data, input_ids.dims) });
  return aBase64(normalizar((r.text_embeds ?? r[s.outputNames[0]]).data));
}
const salida = { tipos: {}, estampados: {}, colores: {} };
for (const [id, t] of Object.entries(TIPOS)) salida.tipos[id] = await numeros(t.en);
for (const [id, t] of Object.entries(ESTAMPADOS)) salida.estampados[id] = await numeros(t.en);
for (const [id, t] of Object.entries(COLORES)) salida.colores[id] = await numeros(t.en);
fs.writeFileSync(raiz + '/data/etiquetas.json', JSON.stringify(salida));
console.log('ok', Object.keys(salida.tipos).length, s.inputNames, s.outputNames);
