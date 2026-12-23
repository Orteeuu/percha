import { CATEGORIAS, TIPOS, ESTAMPADOS, COLORES, OCASIONES, TIEMPOS } from './catalogo.js';
import * as db from './db.js';
import * as ia from './ia.js';
import { leerFoto } from './fotos.js';
import { colorPrincipal } from './color.js';
import { aBase64, deBase64 } from './vectores.js';
import { generar, explicar, queFalta, crearGusto, clave } from './outfits.js';
import { cargarRed, lectorTextos } from './red.js';
import { crearGuia, perchas, reiniciar } from './guia.js';
import { T, IDIOMAS, idioma, ponerIdioma } from './idioma.js';

const TRAZOS = {
  outfits: '<path d="M12 3l1.8 5.2L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/><path d="M19 16v5M16.500 18.500h5"/>',
  armario: '<path d="M10 7a2 2 0 1 1 3 1.700c-.7.4-1 .8-1 1.600L3.500 16c-1 .7-.6 2 .6 2h15.800c1.200 0 1.600-1.300.6-2L12 10.300"/>',
  guardados: '<path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>',
  ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  camara: '<path d="M4 8h3l1.500-2.500h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.500"/>',
  galeria: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.500" cy="9.500" r="1.500"/><path d="M4 18l5-5 3.500 3.500L16 13l5 5"/>',
  no: '<path d="M6 6l12 12M18 6L6 18"/>', otro: '<path d="M4 12a8 8 0 0 1 14-5.300L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.300L4 15M4 20v-5h5"/>',
  candado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  listo: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  abajo: '<path d="M5 9l7 7 7-7"/>',
  borrar: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
};
const icono = (n) => {
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[n]}</svg>`;
  return t.content.firstChild;
};
// Crea elementos sin interpretar HTML: los textos siempre entran como texto, y traducidos.
function h(etq, props, ...hijos) {
  const [t, ...cl] = etq.split('.');
  const e = document.createElement(t);
  if (cl.length) e.className = cl.join(' ');
  for (const [k, v] of Object.entries(props ?? {})) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== 'string') e[k] = v;
    else if (v !== undefined && v !== false) e.setAttribute(k, ['aria-label', 'alt', 'label'].includes(k) ? T(v) : v);
  }
  e.append(...hijos.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false).map((x) => (typeof x === 'string' ? T(x) : x)));
  return e;
}
const $ = (s) => document.querySelector(s);
const vista = $('#vista'), hoja = $('#hoja');
let relojAviso;
function avisar(t) {
  const a = $('#aviso');
  // Un <dialog> abierto tapa todo lo demás: el aviso tiene que ir dentro.
  (hoja.open ? hoja : document.body).append(a);
  a.textContent = T(t); a.classList.add('ver');
  clearTimeout(relojAviso); relojAviso = setTimeout(() => a.classList.remove('ver'), 2800);
}

const E = { seccion: 'outfits', prendas: [], votos: [], guardados: [], ocasion: 'diario', tiempo: 'templado', filtro: '', lista: [], n: 0, fijas: new Set(), vistos: new Set() };
const porId = () => new Map(E.prendas.map((p) => [p.id, p]));
async function cargar() {
  const [p, v, g] = await Promise.all(['prendas', 'votos', 'guardados'].map(db.todos));
  E.prendas = p.sort((a, b) => b.creada - a.creada); E.votos = v; E.guardados = g.sort((a, b) => b.creado - a.creado);
}

/* ---------- Outfits ---------- */
function regenerar(limpiar = true) {
  if (limpiar) E.vistos.clear();
  const m = porId();
  const op = {
    ocasion: E.ocasion, tiempo: E.tiempo, gusto: crearGusto(E.votos, m, ejemplos),
    fijas: [...E.fijas].map((id) => m.get(id)).filter(Boolean),
    vistos: new Set([...E.vistos, ...E.votos.filter((v) => v.valor < 0).map((v) => [...v.prendas].sort().join('|'))]),
  };
  E.lista = generar(E.prendas, op);
  if (!E.lista.length && E.vistos.size) { E.vistos.clear(); op.vistos = new Set(E.votos.filter((v) => v.valor < 0).map((v) => [...v.prendas].sort().join('|'))); E.lista = generar(E.prendas, op); }
  E.n = 0;
}
function siguiente() {
  if (E.lista[E.n]) E.vistos.add(E.lista[E.n].clave);
  if (++E.n >= E.lista.length) regenerar(false);
  pintar();
}
async function votar(o, valor) {
  const v = { id: clave(o.prendas), prendas: o.prendas.map((p) => p.id), valor, creado: Date.now() };
  await db.guardar('votos', v);
  E.votos = [...E.votos.filter((x) => x.id !== v.id), v];
  if (valor > 0) {
    const g = { id: v.id, prendas: v.prendas, ocasion: E.ocasion, tiempo: E.tiempo, creado: v.creado };
    await db.guardar('guardados', g);
    E.guardados = [g, ...E.guardados.filter((x) => x.id !== g.id)];
    avisar('Guardado. Lo tendré en cuenta');
  } else avisar('Entendido, menos como este');
  E.vistos.add(v.id);
  regenerar(false);
  pintar();
}
const chips = (clase, grupo, actual, alElegir) => h(`div.fila${clase}`, null, Object.entries(grupo).map(([id, x]) =>
  h('button.chip', { 'aria-pressed': String(id === actual), onclick: () => alElegir(id) }, x.nombre ?? x)));
const nombre = (p) => `${T(TIPOS[p.tipo].nombre)}, ${T(COLORES[p.color].nombre).toLowerCase()}`;
const tinte = (e, p) => { e.classList.add('tinte'); e.style.setProperty('--c', COLORES[p.color].hex); return e; };
const collage = (prendas, alTocar) => h(`div.collage.n${prendas.length}`, null, prendas.map((p) => {
  const fija = alTocar && E.fijas.has(p.id);
  const img = h('img', { src: p.foto, alt: nombre(p) });
  return tinte(alTocar ? h(`button.pieza${fija ? '.fijada' : ''}`, { 'aria-pressed': String(fija), onclick: () => alTocar(p) }, img, fija && h('span.candado', null, icono('candado'))) : h('div.pieza', null, img), p);
}));
// Deslizar el outfit: a la derecha me gusta, a la izquierda no.
function deslizable(e, alSoltar) {
  let x0 = null, y0, dx = 0, movido = false;
  e.addEventListener('pointerdown', (ev) => { x0 = ev.clientX; y0 = ev.clientY; dx = 0; movido = false; });
  e.addEventListener('pointermove', (ev) => {
    if (x0 === null) return;
    dx = ev.clientX - x0;
    if (!movido && (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(ev.clientY - y0))) return;
    if (!movido) { movido = true; e.style.animation = 'none'; e.setPointerCapture(ev.pointerId); }
    e.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; e.style.opacity = 1 - Math.min(0.6, Math.abs(dx) / 420);
  });
  const fin = (ev) => {
    if (x0 === null) return;
    x0 = null;
    if (movido && ev.type === 'pointerup' && Math.abs(dx) > 90) return alSoltar(dx > 0 ? 1 : -1);
    e.style.transform = e.style.opacity = '';
  };
  e.addEventListener('pointerup', fin); e.addEventListener('pointercancel', fin);
  e.addEventListener('click', (ev) => { if (movido) { ev.stopPropagation(); ev.preventDefault(); movido = false; } }, true);
  return e;
}
const HOY = { diario: 'ir informal', trabajo: 'trabajar', salir: 'salir', deporte: 'hacer deporte' };
const HACE = { calor: 'calor', templado: 'fresco', frio: 'frío' };
function vistaOutfits() {
  const falta = queFalta(E.prendas);
  const cab = h('header', null, h('h1', null, '¿Qué me pongo?'));
  if (falta.length) {
    return [cab, h('div.vacio', null, perchas(h),
      h('h2', null, E.prendas.length ? 'Ya casi está' : 'Llena tu armario'),
      h('p.suave', null, T('Para crear tu primer outfit añade {0}.', new Intl.ListFormat(idioma).format(falta.map((x) => T(x))))),
      h('button.boton', { onclick: abrirAnadir }, icono('camara'), 'Añadir ropa'), botonEstilo())];
  }
  if (!E.lista.length) regenerar();
  const o = E.lista[E.n];
  const cambiar = (k) => (id) => { E[k] = id; localStorage.setItem('percha-' + k, id); regenerar(); pintar(); };
  const elegir = (k, textos, que) => h('label', null, textos[E[k]], icono('abajo'),
    h('select', { 'aria-label': que, onchange: (e) => cambiar(k)(e.target.value) }, Object.entries(textos).map(([id, x]) => h('option', { value: id, selected: id === E[k] }, x))));
  const filtros = [h('h1.frase', null, h('span', null, 'Hoy toca ', elegir('ocasion', HOY, 'Qué vas a hacer')), ' ', h('span', null, 'y hace ', elegir('tiempo', HACE, 'Qué tiempo hace')))];
  if (!o) {
    return [...filtros, h('div.vacio', null, h('h2', null, 'No quedan combinaciones'),
      h('p.suave', null, 'Añade más ropa o suelta las prendas fijadas para ver outfits nuevos.'),
      E.fijas.size > 0 && h('button.boton.dos', { onclick: () => { E.fijas.clear(); regenerar(); pintar(); } }, 'Soltar prendas'))];
  }
  const fijar = (p) => {
    if (E.fijas.has(p.id)) { E.fijas.delete(p.id); avisar('Prenda suelta'); }
    else {
      const cat = TIPOS[p.tipo].cat, m = porId();
      for (const id of E.fijas) {
        const c = TIPOS[m.get(id).tipo].cat;
        if (c === cat || (cat === 'entero' && ['arriba', 'abajo'].includes(c)) || (c === 'entero' && ['arriba', 'abajo'].includes(cat))) E.fijas.delete(id);
      }
      E.fijas.add(p.id); avisar('Fijada: pulsa Otro para cambiar el resto');
    }
    const actual = E.lista[E.n];
    regenerar(false);
    E.lista = [actual, ...E.lista.filter((x) => x.clave !== actual.clave)];
    pintar();
  };
  const redondo = (cl, ic, t, f) => h(`button.redondo${cl}`, { onclick: f }, h('i', null, icono(ic)), t);
  return [...filtros, deslizable(collage(o.prendas, fijar), (v) => votar(o, v)), h('p.motivo', null, explicar(o, E)),
    h('div.acciones', null, redondo('', 'no', 'No me gusta', () => votar(o, -1)), redondo('.si', 'guardados', 'Me gusta', () => votar(o, 1)), redondo('', 'otro', 'Otro', siguiente))];
}

/* ---------- Tu estilo: opinar sobre outfits de ejemplo con ropa real ---------- */
let ejemplos = null;
const opinados = () => new Set(E.votos.map((v) => v.ejemplo).filter((id) => ejemplos?.lista.some((o) => o.id === id)));
const fotoLook = (f) => new URL(`../looks/${f}.jpg`, import.meta.url).href;
const META = 10; // con unos diez votos ya se nota
const irA = (s) => { E.seccion = s; pintar(); vista.scrollTop = 0; };
const hayEstilo = () => ejemplos && opinados().size < ejemplos.lista.length;
const botonEstilo = (clase = '.dos') => hayEstilo() && h(`button.boton${clase}`, { onclick: () => irA('estilo') }, icono('guardados'), opinados().size ? 'Seguir enseñándome tu estilo' : 'Enséñame tu estilo');
async function opinar(o, valor) {
  const v = { id: 'ejemplo-' + o.id, ejemplo: o.id, prendas: [], valor, creado: Date.now() };
  await db.guardar('votos', v);
  E.votos = [...E.votos.filter((x) => x.id !== v.id), v];
  E.lista = [];
  if (opinados().size === META) avisar('¡Ya empiezo a conocer tu estilo!');
  pintar();
}
function vistaEstilo() {
  const ya = opinados(), o = ejemplos?.lista.find((x) => !ya.has(x.id));
  const cab = h('header', null, h('h1', null, 'Tu estilo'), h('span.suave', null, T('{0} de {1}', ya.size, ejemplos?.lista.length ?? 0)));
  if (!o) return [cab, h('div.vacio', null, perchas(h), h('h2', null, 'Ya conozco tu estilo'), h('p.suave', null, 'Lo usaré para proponerte outfits con tu ropa.'), h('button.boton', { onclick: () => irA('outfits') }, 'Ver mis outfits'))];
  const look = collage(o.p.map(([tipo, color, foto]) => ({ tipo, color, foto: fotoLook(foto) })));
  // Las fotos del siguiente se piden ya, para que al opinar salga sin espera.
  for (const [, , foto] of ejemplos.lista.find((x) => x !== o && !ya.has(x.id))?.p ?? []) new Image().src = fotoLook(foto);
  const redondo = (cl, ic, t, v) => h(`button.redondo${cl}`, { onclick: () => opinar(o, v) }, h('i', null, icono(ic)), t);
  return [cab, deslizable(look, (v) => opinar(o, v)), h('p.motivo', null, ya.size < META ? '¿Te pondrías algo así?' : 'Ya tengo una idea. Cuantos más, mejor acierto.'),
    h('div.acciones', null, redondo('', 'no', 'No me gusta', -1), redondo('.si', 'guardados', 'Me gusta', 1),
      h('button.redondo', { onclick: () => irA('outfits') }, h('i', null, icono('listo')), 'Terminar'))];
}

/* ---------- Armario ---------- */
const tinteFoto = (p, e) => { e.style.setProperty('--c', COLORES[p.color].hex); e.querySelector('.foto').classList.add('tinte'); return e; };
function vistaArmario() {
  const cab = h('header', null, h('h1', null, 'Mi armario'), E.prendas.length > 0 && h('span.suave', null, E.prendas.length === 1 ? '1 prenda' : T('{0} prendas', E.prendas.length)));
  if (!E.prendas.length) {
    return [cab, h('div.vacio', null, perchas(h), h('h2', null, 'Aún no hay ropa'),
      h('p.suave', null, 'Extiende cada prenda sobre un fondo liso y con buena luz: se reconoce mejor.'),
      h('button.boton', { onclick: abrirAnadir }, icono('camara'), 'Añadir ropa'))];
  }
  const hay = new Set(E.prendas.map((p) => TIPOS[p.tipo].cat));
  if (E.filtro && !hay.has(E.filtro)) E.filtro = '';
  const cats = { '': 'Todo', ...Object.fromEntries(Object.entries(CATEGORIAS).filter(([k]) => hay.has(k))) };
  return [cab, chips('', cats, E.filtro, (id) => { E.filtro = id; pintar(); }),
    h('div.rejilla', null, E.prendas.filter((p) => !E.filtro || TIPOS[p.tipo].cat === E.filtro).map((p) =>
      tinteFoto(p, h('button.prenda', { onclick: () => editar(p) }, h('span.foto', null, h('img', { src: p.foto, alt: '', loading: 'lazy' })), h('span.nombre', null, TIPOS[p.tipo].nombre), h('span.suave', null, h('i.punto'), COLORES[p.color].nombre)))))];
}

/* ---------- Guardados ---------- */
function vistaGuardados() {
  const m = porId();
  const cab = h('header', null, h('h1', null, 'Guardados'));
  if (!E.guardados.length) return [cab, h('div.vacio', null, perchas(h), h('h2', null, 'Tus favoritos irán aquí'), h('p.suave', null, 'Pulsa Me gusta en un outfit para guardarlo.'), botonEstilo())];
  return [cab, ...E.guardados.map((g) => {
    const prendas = g.prendas.map((id) => m.get(id)).filter(Boolean);
    return h('article.guardado', null, collage(prendas), h('footer', null, `${T(OCASIONES[g.ocasion].nombre)} · ${T(TIEMPOS[g.tiempo].nombre)}`,
      h('button.icono', { 'aria-label': 'Quitar de guardados', onclick: async () => { await db.borrar('guardados', g.id); E.guardados = E.guardados.filter((x) => x.id !== g.id); pintar(); avisar('Quitado de guardados'); } }, icono('borrar'))));
  })];
}

/* ---------- Ajustes ---------- */
const selectorIdioma = (alCambiar) => h('div.idiomas', { role: 'group', 'aria-label': 'Idioma' }, Object.entries(IDIOMAS).map(([id, n]) =>
  h('button.chip', { 'aria-pressed': String(id === idioma), lang: id, onclick: () => { ponerIdioma(id); alCambiar(); } }, n)));
const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const esIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const pasosInstalar = () => h('ol', null, (esIOS
  ? ['Abre esta página en Safari.', 'Pulsa Compartir.', 'Elige Añadir a pantalla de inicio.', 'Ábrela siempre desde el icono.']
  : ['Abre esta página en Chrome.', 'Pulsa el menú de los tres puntos.', 'Elige Añadir a pantalla de inicio o Instalar.']).map((t) => h('li', null, t)));
function vistaAjustes() {
  const ms = localStorage.getItem('percha-ia-ms');
  return [h('header', null, h('h1', null, 'Ajustes')),
    h('section.bloque', null, h('h2', null, 'Idioma'), selectorIdioma(pintar)),
    !instalada() && h('section.bloque', null, h('h2', null, 'Instalar en el móvil'), pasosInstalar(), esIOS && h('p.suave', null, 'Hazlo antes de añadir ropa: el icono y Safari guardan armarios separados.')),
    ejemplos && h('section.bloque', null, h('h2', null, 'Tu estilo'),
      h('p.suave', null, 'Mira estos outfits con ropa real y dime cuáles te gustan. Así acierto más con tu ropa.'),
      botonEstilo(),
      opinados().size > 0 && h('button.boton.nada', { onclick: () => confirmar('¿Empezar de cero?', 'Olvidaré lo que has opinado sobre estos outfits.', 'Empezar de cero', async () => {
        for (const v of E.votos.filter((x) => x.ejemplo !== undefined)) await db.borrar('votos', v.id);
        await cargar(); E.lista = []; irA('estilo');
      }) }, 'Empezar de cero')),
    h('section.bloque', null, h('h2', null, 'Reconocer ropa con IA'),
      h('label.interruptor', null, 'Rellenar la ficha automáticamente', h('input', { type: 'checkbox', checked: ia.activa(), onchange: (e) => { ia.activar(e.target.checked); pintar(); } })),
      h('p.suave', null, 'Funciona dentro de tu móvil. La primera vez descarga unos 80 MB; mejor con wifi.'),
      ms && h('p.suave', null, T('Último análisis: {0} segundos.', (ms / 1000).toFixed(1).replace('.', ',')))),
    h('section.bloque', null, h('h2', null, 'Copia de seguridad'),
      h('p.suave', null, 'Tu armario solo está en este móvil. Guarda una copia para no perderlo si lo cambias o borras la app.'),
      h('button.boton.dos', { onclick: copiar, disabled: !E.prendas.length }, 'Guardar una copia'),
      h('label.boton.nada', null, 'Recuperar una copia', h('input', { type: 'file', accept: '.json,application/json', onchange: recuperar }))),
    h('button.boton.nada', { onclick: () => { reiniciar(); E.seccion = 'outfits'; pintar(); guiar(); } }, 'Ver la guía otra vez'),
    h('section.bloque', null, h('h2', null, 'Privacidad'),
      h('p.suave', null, 'Tus fotos, tu ropa y tus gustos se quedan en este móvil: la app no los envía a nadie. No hay cuentas, anuncios ni seguimiento.'),
      h('p.suave', null, 'Para saber qué combina uso fitcheck, de Erenalp Tunay (licencia CC BY-NC 4.0), y para reconocer la ropa, FashionCLIP.'),
      h('p.suave', null, 'La página y la IA se descargan de GitHub, que puede ver tu dirección IP, como cualquier web.')),
    E.prendas.length > 0 && h('button.boton.mal', { onclick: () => confirmar('¿Borrar todo el armario?', 'Se borrarán las prendas, los outfits guardados y tus gustos. No se puede deshacer.', 'Borrar todo', async () => { await db.vaciar(); await cargar(); E.lista = []; E.fijas.clear(); pintar(); avisar('Armario vacío'); }) }, 'Borrar todo')];
}
function copiar() {
  const datos = JSON.stringify({ app: 'percha', version: 1, prendas: E.prendas.map((p) => ({ ...p, v: p.v ? aBase64(p.v) : null })), votos: E.votos, guardados: E.guardados });
  const archivo = new File([datos], `percha-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
  if (/iPhone|iPad|Android/.test(navigator.userAgent) && navigator.canShare?.({ files: [archivo] })) {
    return navigator.share({ files: [archivo] }).catch((e) => { if (e.name !== 'AbortError') descargarArchivo(archivo); });
  }
  descargarArchivo(archivo);
}
function descargarArchivo(a) {
  const url = URL.createObjectURL(a);
  h('a', { href: url, download: a.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
async function recuperar(ev) {
  const a = ev.target.files[0]; ev.target.value = '';
  if (!a) return;
  try {
    const d = JSON.parse(await a.text());
    if (d.app !== 'percha') throw 0;
    const prendas = d.prendas.filter((p) => typeof p.id === 'string' && Object.hasOwn(TIPOS, p.tipo) && Object.hasOwn(COLORES, p.color) && Object.hasOwn(ESTAMPADOS, p.estampado) && /^data:image\/jpeg;base64,/.test(p.foto))
      .map((p) => { const v = p.v ? deBase64(p.v) : null; return { ...p, creada: Number(p.creada) || 0, v: [512, 768].includes(v?.length) ? v : null }; });
    const ids = new Set([...prendas, ...E.prendas].map((p) => p.id));
    const vale = (x) => typeof x.id === 'string' && Array.isArray(x.prendas) && x.prendas.every((i) => ids.has(i));
    await db.importar({ prendas, votos: d.votos.filter((v) => vale(v) && Math.abs(v.valor) === 1), guardados: d.guardados.filter((g) => vale(g) && Object.hasOwn(OCASIONES, g.ocasion) && Object.hasOwn(TIEMPOS, g.tiempo)) });
    await cargar(); E.lista = []; pintar(); avisar(T('Recuperadas {0} prendas', prendas.length)); ponerAlDia();
  } catch { avisar('Ese archivo no es una copia de Percha'); }
}

/* ---------- Hojas ---------- */
function abrir(...c) {
  hoja.replaceChildren(h('div.hoja', null, c));
  if (!hoja.open) hoja.showModal();
  hoja.scrollTop = 0;
}
const cerrar = () => hoja.close();
hoja.addEventListener('close', () => document.body.append($('#aviso') ?? ''));
hoja.addEventListener('click', (e) => { if (e.target === hoja && !cola.activa) cerrar(); });
hoja.addEventListener('cancel', (e) => { if (cola.activa) e.preventDefault(); });
function confirmar(t, d, b, f) {
  abrir(h('h2', null, t), h('p.suave', null, d), h('button.boton.mal', { onclick: async () => { cerrar(); await f(); } }, b), h('button.boton.dos', { onclick: cerrar }, 'Cancelar'));
}
function abrirAnadir() {
  const entrada = (camara) => h('input', { type: 'file', accept: 'image/*', ...(camara ? { capture: 'environment' } : { multiple: true }), 'aria-label': camara ? 'Hacer una foto' : 'Elegir de la galería',
    onchange: (e) => { const f = [...e.target.files]; if (f.length) procesar(f, camara); } });
  abrir(h('h2', null, 'Añadir ropa'), h('p.suave', null, 'Una prenda por foto, sobre un fondo liso y con buena luz.'),
    esIOS && !instalada() && h('div.bloque', null, h('strong', null, 'Antes, ponla en tu pantalla de inicio'), h('p.suave', null, 'Así no perderás la ropa que añadas ahora.'), pasosInstalar()),
    h('label.boton', null, icono('camara'), 'Hacer una foto', entrada(true)),
    h('label.boton.dos', null, icono('galeria'), 'Elegir de la galería', entrada(false)),
    h('button.boton.nada', { onclick: cerrar }, 'Cancelar'));
}
function ficha(d, extra, botones) {
  const op = (id, t, sel) => h('option', { value: id, selected: sel }, t);
  const tipo = h('select', { onchange: (e) => { d.tipo = e.target.value; } }, Object.entries(CATEGORIAS).map(([c, n]) =>
    h('optgroup', { label: n }, Object.entries(TIPOS).filter(([, t]) => t.cat === c).map(([id, t]) => op(id, t.nombre, id === d.tipo)))));
  const est = h('select', { onchange: (e) => { d.estampado = e.target.value; } }, Object.entries(ESTAMPADOS).map(([id, t]) => op(id, t.nombre, id === d.estampado)));
  const nomColor = h('span.suave', null, COLORES[d.color].nombre);
  const cols = h('div.colores', { role: 'group', 'aria-label': 'Color principal' }, Object.entries(COLORES).map(([id, c]) => {
    const i = h('i'); i.style.background = c.hex;
    return h('button', { type: 'button', 'aria-label': c.nombre, 'aria-pressed': String(id === d.color), onclick: (e) => {
      d.color = id; nomColor.textContent = T(c.nombre);
      for (const b of cols.children) b.setAttribute('aria-pressed', String(b === e.currentTarget));
    } }, i);
  }));
  abrir(extra, h('img.grande', { src: d.foto, alt: 'Foto de la prenda' }), h('label.campo', null, 'Qué es', tipo),
    h('div.campo', null, h('span', null, 'Color ', nomColor), cols), h('label.campo', null, 'Estampado', est), botones);
}

/* ---------- Añadir prendas ---------- */
const cola = { activa: false };
async function procesar(archivos, camara) {
  cola.activa = true;
  let hechas = 0;
  try {
    for (let i = 0; i < archivos.length; i++) {
      const titulo = (x) => (archivos.length > 1 ? T(x + ' {0} de {1}', i + 1, archivos.length) : x);
      const estado = h('p.suave', null, 'Un momento…'), barra = h('progress');
      abrir(h('h2', null, titulo('Mirando la prenda')), barra, estado);
      let f;
      try { f = await leerFoto(archivos[i]); } catch { avisar('No se ha podido abrir esa foto'); continue; }
      const d = { id: db.nuevoId(), foto: f.foto, tipo: 'camiseta', estampado: 'liso', color: colorPrincipal(f.rgba), v: null, creada: Date.now() };
      let nota = 'Rellena la ficha a mano.';
      if (ia.activa()) {
        barra.before(h('img.grande', { src: f.foto, alt: '' }));
        estado.textContent = T('Reconociendo la prenda…');
        ia.avisos.progreso = (p) => {
          if (p < 1) { barra.value = p; estado.textContent = T('Preparando la IA, solo la primera vez: {0} %', Math.round(p * 100)); }
          else { barra.removeAttribute('value'); estado.textContent = T('Reconociendo la prenda…'); }
        };
        try {
          const r = await ia.analizar(f.rgba);
          d.v = r.v; d.tipo = r.tipos[0].id; d.color = r.colores[0].id;
          // En zapatos y complementos confunde logos y adornos con estampados.
          const ropa = !['zapatos', 'bolso', 'accesorio'].includes(TIPOS[d.tipo].cat);
          d.estampado = ropa && r.estampados[0].p > 0.6 ? r.estampados[0].id : 'liso';
          nota = r.tipos[0].p > 0.6 ? 'Comprueba que esté bien.' : 'No estoy del todo segura: revísalo.';
        } catch (e) { console.error(e); nota = 'La IA no ha podido con esta foto. Rellena la ficha a mano.'; }
      }
      const guarda = await new Promise((ok) => ficha(d, [h('h2', null, titulo('Nueva prenda')), h('p.suave', null, nota)],
        h('div.dos-col', null, h('button.boton.nada', { onclick: () => ok(false) }, 'Descartar'), h('button.boton', { onclick: () => ok(true) }, 'Guardar'))));
      if (guarda) { await db.guardar('prendas', d); E.prendas.unshift(d); hechas++; }
    }
  } catch (e) { console.error(e); avisar('No se ha podido guardar. ¿Queda espacio en el móvil?'); }
  cola.activa = false;
  cerrar();
  if (hechas) {
    navigator.storage?.persist?.().catch(() => {});
    E.lista = [];
    if (E.seccion !== 'outfits' || queFalta(E.prendas).length) E.seccion = 'armario';
    pintar();
    avisar(hechas === 1 ? 'Prenda guardada' : T('{0} prendas guardadas', hechas));
    if (camara) abrirAnadir();
  }
}
// La ropa añadida con el modelo anterior tiene otros números: se vuelve a mirar su foto, sin tocar la ficha.
async function ponerAlDia() {
  const viejas = E.prendas.filter((p) => p.v && p.v.length !== 512);
  if (!viejas.length || !ia.activa()) return;
  avisar('Mejorando tus outfits. Tarda un poco');
  try {
    for (const p of viejas) {
      const { v } = await ia.analizar((await leerFoto(await (await fetch(p.foto)).blob())).rgba);
      if (!E.prendas.includes(p)) continue; // borrada mientras tanto
      p.v = v; await db.guardar('prendas', p);
    }
    E.lista = [];
    if (!hoja.open && !$('#guia').open) pintar();
  } catch (e) { console.error(e); } // se reintenta la próxima vez que se abra
}
function editar(p) {
  const d = { ...p };
  ficha(d, h('h2', null, 'Editar prenda'), [
    h('button.boton', { onclick: async () => { await db.guardar('prendas', d); Object.assign(p, d); E.fijas.delete(p.id); E.lista = []; cerrar(); pintar(); avisar('Cambios guardados'); } }, 'Guardar cambios'),
    h('button.boton.mal', { onclick: () => confirmar('¿Borrar esta prenda?', 'También se quitarán los outfits guardados que la llevan.', 'Borrar prenda', async () => {
      await db.borrar('prendas', p.id);
      for (const a of ['guardados', 'votos']) for (const g of E[a].filter((x) => x.prendas.includes(p.id))) await db.borrar(a, g.id);
      await cargar(); E.fijas.delete(p.id); E.lista = []; pintar(); avisar('Prenda borrada');
    }) }, 'Borrar prenda'),
    h('button.boton.nada', { onclick: cerrar }, 'Cancelar')]);
}

/* ---------- Pintar ---------- */
const VISTAS = { outfits: vistaOutfits, armario: vistaArmario, guardados: vistaGuardados, ajustes: vistaAjustes, estilo: vistaEstilo };
const NOMBRES = { outfits: 'Outfits', armario: 'Armario', guardados: 'Guardados', ajustes: 'Ajustes' };
function pintar() {
  const desplazado = [...vista.querySelectorAll('.fila')].map((f) => f.scrollLeft);
  vista.className = ['outfits', 'estilo'].includes(E.seccion) ? 'fija' : '';
  vista.replaceChildren(...VISTAS[E.seccion]().filter(Boolean));
  vista.querySelectorAll('.fila').forEach((f, i) => { f.scrollLeft = desplazado[i] ?? 0; });
  const b = Object.keys(NOMBRES).map((s) => h('button', { 'aria-current': s === E.seccion ? 'page' : undefined, onclick: () => { E.seccion = s; pintar(); vista.scrollTop = 0; } }, icono(s), NOMBRES[s]));
  b.splice(2, 0, h('button.mas', { 'aria-label': 'Añadir ropa', onclick: abrirAnadir }, icono('mas')));
  $('#menu').replaceChildren(...b);
  if (listo && E.seccion === 'outfits') guiaOutfit();
}
/* ---------- Guía ---------- */
let listo = false;
const G = crearGuia(h);
const guiaOutfit = () => !hoja.open && G('outfit', !$('.acciones') ? [] : [
  { en: '.frase', t: 'Dime tu plan', d: 'Toca las palabras de color para cambiar qué vas a hacer y qué tiempo hace.' },
  { en: '.collage', t: 'Este es tu outfit', d: 'Toca una prenda para fijarla y cambiar solo el resto.' },
  { en: '.redondo.si', t: 'Me gusta', d: 'Lo guarda en Guardados y aprende tu estilo. También puedes deslizar el outfit a la derecha.' },
  { en: '.redondo:first-child', t: 'No me gusta', d: 'No te lo volverá a proponer. También puedes deslizar a la izquierda.' },
  { en: '.redondo:last-child', t: 'Otro', d: 'Te enseña una combinación distinta sin opinar sobre esta.' },
  { en: '#menu button:last-child', t: 'Tu estilo', d: 'En Ajustes puedes opinar sobre outfits de ejemplo para que acierte más.' }]);
async function guiar() {
  await G('menu', [
    { t: '¡Hola! Soy tu armario', d: 'Haz fotos a tu ropa y te propongo qué ponerte. Te enseño cómo va en un momento.', extra: (repintar) => selectorIdioma(() => { pintar(); repintar(); }), boton: 'Empezar' },
    // En iPhone el icono y Safari guardan armarios separados: primero, instalar.
    esIOS && !instalada() && { t: 'Ponla en tu pantalla de inicio', d: 'Hazlo antes de añadir ropa, para no perderla.', extra: pasosInstalar },
    { en: 'nav .mas', t: 'Empieza por aquí', d: 'Añade ropa con la cámara o desde tu galería. La IA mira qué prenda es y de qué color.' },
    { en: 'nav button:nth-child(2)', t: 'Tu armario', d: 'Toda tu ropa. Toca una prenda para corregirla o borrarla.' },
    { en: 'nav button:nth-child(1)', t: 'Outfits', d: 'Aquí te propongo qué ponerte. Con algo de arriba, algo de abajo y unos zapatos ya puedo empezar.' },
    { en: 'nav button:nth-child(4)', t: 'Guardados', d: 'Los outfits que te han gustado.' },
    { en: 'nav button:nth-child(5)', t: 'Ajustes', d: 'Cambia el idioma, guarda una copia de tu armario o vuelve a ver esta guía.' }]);
  listo = true;
  if (E.seccion === 'outfits') guiaOutfit();
}

for (const [k, g] of [['ocasion', OCASIONES], ['tiempo', TIEMPOS]]) { const v = localStorage.getItem('percha-' + k); if (v && Object.hasOwn(g, v)) E[k] = v; }
// Si falta algo de esto, los outfits siguen saliendo, solo con las reglas.
const dato = async (n) => { const r = await fetch(new URL('../data/' + n, import.meta.url)); if (!r.ok) throw new Error(n); return r; };
const red = Promise.all([dato('fitcheck.json').then((r) => r.json()), dato('fitcheck.bin').then((r) => r.arrayBuffer()), dato('textos.json').then((r) => r.json())])
  .then(([i, b, x]) => cargarRed(i, b, lectorTextos(x))).catch(console.error);
const gustos = dato('gustos.json').then((r) => r.json()).then((g) => { ejemplos = { media: deBase64(g.media), lista: g.lista.map((o) => ({ ...o, n: deBase64(o.n) })) }; }).catch(console.error);
try { await cargar(); } catch (e) { console.error(e); avisar('No se puede guardar en este navegador. ¿Estás en modo privado?'); }
await Promise.all([red, gustos]);
pintar();
if (ia.falloMemoria) avisar('La IA no cabe en la memoria de este móvil. Puedes rellenar las fichas a mano.');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.error);
guiar().then(ponerAlDia);
