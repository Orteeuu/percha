// Almacén local (IndexedDB). Toda la app pasa por aquí, así que conectar
// Supabase más adelante solo obliga a cambiar este archivo.
let conexion;
function abrir() {
  conexion ??= new Promise((ok, mal) => {
    const p = indexedDB.open('percha', 1);
    p.onupgradeneeded = () => {
      p.result.createObjectStore('prendas', { keyPath: 'id' });
      p.result.createObjectStore('votos', { keyPath: 'id' });
      p.result.createObjectStore('guardados', { keyPath: 'id' });
    };
    p.onsuccess = () => ok(p.result);
    p.onerror = () => { conexion = undefined; mal(p.error); };
  });
  return conexion;
}
async function usar(almacenes, modo, fn) {
  const db = await abrir();
  return new Promise((ok, mal) => {
    const t = db.transaction(almacenes, modo);
    const r = fn(t);
    t.oncomplete = () => ok(r?.result);
    t.onabort = t.onerror = () => mal(t.error);
  });
}
export const todos = (a) => usar([a], 'readonly', (t) => t.objectStore(a).getAll());
export const guardar = (a, v) => usar([a], 'readwrite', (t) => { t.objectStore(a).put(v); });
export const borrar = (a, id) => usar([a], 'readwrite', (t) => { t.objectStore(a).delete(id); });
export const vaciar = () => usar(['prendas', 'votos', 'guardados'], 'readwrite', (t) => {
  for (const a of ['prendas', 'votos', 'guardados']) t.objectStore(a).clear();
});
export const importar = (d) => usar(['prendas', 'votos', 'guardados'], 'readwrite', (t) => {
  for (const a of ['prendas', 'votos', 'guardados']) for (const v of d[a]) t.objectStore(a).put(v);
});
export const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
