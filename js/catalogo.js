// Catálogo de tipos de prenda.
// formal: 0 deporte · 1 informal · 2 arreglado · 3 fiesta
// abrigo: 0 muy fresco · 1 fresco · 2 medio · 3 muy abrigado
// en: descripción en inglés que entiende el modelo (se convierte en números con herramientas/etiquetas.mjs)

export const CATEGORIAS = {
  arriba: 'Partes de arriba',
  abajo: 'Partes de abajo',
  entero: 'Vestidos y monos',
  abrigo: 'Abrigos y chaquetas',
  zapatos: 'Zapatos',
  bolso: 'Bolsos',
  accesorio: 'Accesorios',
};

export const TIPOS = {
  camiseta:       { nombre: 'Camiseta', cat: 'arriba', formal: 1, abrigo: 1, en: 'a t-shirt' },
  tirantes:       { nombre: 'Top de tirantes', cat: 'arriba', formal: 1, abrigo: 0, en: 'a sleeveless tank top' },
  topFiesta:      { nombre: 'Top de fiesta', cat: 'arriba', formal: 3, abrigo: 0, en: 'a sparkly party top' },
  camisa:         { nombre: 'Camisa', cat: 'arriba', formal: 2, abrigo: 1, en: 'a button-up shirt with collar' },
  blusa:          { nombre: 'Blusa', cat: 'arriba', formal: 2, abrigo: 1, en: 'a women blouse' },
  polo:           { nombre: 'Polo', cat: 'arriba', formal: 1, abrigo: 1, en: 'a polo shirt' },
  jersey:         { nombre: 'Jersey', cat: 'arriba', formal: 1, abrigo: 3, en: 'a knitted sweater' },
  sudadera:       { nombre: 'Sudadera', cat: 'arriba', formal: 1, abrigo: 2, en: 'a hoodie sweatshirt' },
  topDeporte:     { nombre: 'Top deportivo', cat: 'arriba', formal: 0, abrigo: 0, en: 'a sports bra for gym' },
  vaqueros:       { nombre: 'Vaqueros', cat: 'abajo', formal: 1, abrigo: 2, en: 'a pair of denim jeans' },
  pantalon:       { nombre: 'Pantalón de vestir', cat: 'abajo', formal: 2, abrigo: 2, en: 'formal tailored trousers' },
  pantalonCasual: { nombre: 'Pantalón informal', cat: 'abajo', formal: 1, abrigo: 2, en: 'casual cotton pants' },
  leggings:       { nombre: 'Leggings', cat: 'abajo', formal: 0, abrigo: 2, en: 'a pair of leggings' },
  chandal:        { nombre: 'Pantalón de chándal', cat: 'abajo', formal: 0, abrigo: 2, en: 'track pants joggers' },
  corto:          { nombre: 'Pantalón corto', cat: 'abajo', formal: 1, abrigo: 0, en: 'a pair of shorts' },
  minifalda:      { nombre: 'Falda corta', cat: 'abajo', formal: 1, abrigo: 0, en: 'a mini skirt' },
  falda:          { nombre: 'Falda midi o larga', cat: 'abajo', formal: 2, abrigo: 1, en: 'a long midi skirt' },
  vestido:        { nombre: 'Vestido', cat: 'entero', formal: 1, abrigo: 1, en: 'a casual dress' },
  vestidoFiesta:  { nombre: 'Vestido de fiesta', cat: 'entero', formal: 3, abrigo: 0, en: 'an elegant evening party dress' },
  mono:           { nombre: 'Mono', cat: 'entero', formal: 2, abrigo: 1, en: 'a jumpsuit' },
  abrigo:         { nombre: 'Abrigo', cat: 'abrigo', formal: 2, abrigo: 3, en: 'a long wool coat' },
  plumifero:      { nombre: 'Plumífero', cat: 'abrigo', formal: 1, abrigo: 3, en: 'a puffer jacket' },
  blazer:         { nombre: 'Blazer', cat: 'abrigo', formal: 2, abrigo: 1, en: 'a blazer' },
  cazadora:       { nombre: 'Cazadora', cat: 'abrigo', formal: 1, abrigo: 2, en: 'a denim or leather jacket' },
  gabardina:      { nombre: 'Gabardina', cat: 'abrigo', formal: 2, abrigo: 2, en: 'a trench coat' },
  chaquetaPunto:  { nombre: 'Chaqueta de punto', cat: 'abrigo', formal: 1, abrigo: 2, en: 'a knitted cardigan' },
  chaquetaDeporte:{ nombre: 'Chaqueta deportiva', cat: 'abrigo', formal: 0, abrigo: 2, en: 'a sports zip jacket' },
  zapatillas:     { nombre: 'Zapatillas', cat: 'zapatos', formal: 1, abrigo: 1, en: 'casual sneakers' },
  deportivas:     { nombre: 'Zapatillas de deporte', cat: 'zapatos', formal: 0, abrigo: 1, en: 'running sports shoes' },
  botas:          { nombre: 'Botas o botines', cat: 'zapatos', formal: 1, abrigo: 3, en: 'a pair of boots' },
  tacones:        { nombre: 'Tacones', cat: 'zapatos', formal: 3, abrigo: 1, en: 'high heels' },
  sandalias:      { nombre: 'Sandalias', cat: 'zapatos', formal: 1, abrigo: 0, en: 'flat sandals' },
  mocasines:      { nombre: 'Zapatos o mocasines', cat: 'zapatos', formal: 2, abrigo: 1, en: 'leather loafers or formal shoes' },
  bailarinas:     { nombre: 'Bailarinas', cat: 'zapatos', formal: 2, abrigo: 1, en: 'ballet flats' },
  bolso:          { nombre: 'Bolso', cat: 'bolso', formal: 2, abrigo: 1, en: 'a handbag' },
  bolsoFiesta:    { nombre: 'Bolso de mano', cat: 'bolso', formal: 3, abrigo: 1, en: 'a clutch purse' },
  mochila:        { nombre: 'Mochila', cat: 'bolso', formal: 0, abrigo: 1, en: 'a backpack' },
  bufanda:        { nombre: 'Bufanda o pañuelo', cat: 'accesorio', formal: 1, abrigo: 3, en: 'a scarf' },
  gorra:          { nombre: 'Gorra', cat: 'accesorio', formal: 0, abrigo: 1, en: 'a baseball cap' },
  gorro:          { nombre: 'Gorro o sombrero', cat: 'accesorio', formal: 1, abrigo: 2, en: 'a hat or beanie' },
  cinturon:       { nombre: 'Cinturón', cat: 'accesorio', formal: 1, abrigo: 1, en: 'a belt' },
  collar:         { nombre: 'Collar', cat: 'accesorio', formal: 2, abrigo: 1, en: 'a necklace' },
  pendientes:     { nombre: 'Pendientes', cat: 'accesorio', formal: 2, abrigo: 1, en: 'earrings' },
  gafas:          { nombre: 'Gafas de sol', cat: 'accesorio', formal: 1, abrigo: 0, en: 'sunglasses' },
  reloj:          { nombre: 'Reloj', cat: 'accesorio', formal: 1, abrigo: 1, en: 'a wrist watch' },
};

export const ESTAMPADOS = {
  liso:      { nombre: 'Liso', en: 'plain solid color clothing' },
  rayas:     { nombre: 'Rayas', en: 'striped clothing' },
  cuadros:   { nombre: 'Cuadros', en: 'checked plaid clothing' },
  flores:    { nombre: 'Flores', en: 'floral print clothing' },
  animal:    { nombre: 'Animal print', en: 'leopard animal print clothing' },
  estampado: { nombre: 'Dibujo o texto', en: 'clothing with a graphic print or logo' },
};

export const COLORES = {
  negro:    { nombre: 'Negro', en: 'a black fashion item', hex: '#1d1d20', neutro: true },
  blanco:   { nombre: 'Blanco', en: 'a white fashion item', hex: '#f7f7f5', neutro: true },
  gris:     { nombre: 'Gris', en: 'a grey fashion item', hex: '#8f9297', neutro: true },
  beige:    { nombre: 'Beige', en: 'a beige fashion item', hex: '#d8c5a4', neutro: true },
  marron:   { nombre: 'Marrón', en: 'a brown fashion item', hex: '#6f4a32', neutro: true },
  marino:   { nombre: 'Azul marino', en: 'a navy blue fashion item', hex: '#22304f', neutro: true },
  azul:     { nombre: 'Azul', en: 'a blue fashion item', hex: '#3f74c4', tono: 215 },
  celeste:  { nombre: 'Azul claro', en: 'a light blue fashion item', hex: '#a9c9e8', tono: 208 },
  verde:    { nombre: 'Verde', en: 'a green fashion item', hex: '#3f8a57', tono: 140 },
  caqui:    { nombre: 'Caqui', en: 'a khaki olive fashion item', hex: '#76774c', neutro: true },
  amarillo: { nombre: 'Amarillo', en: 'a yellow fashion item', hex: '#efc93d', tono: 48 },
  naranja:  { nombre: 'Naranja', en: 'a orange fashion item', hex: '#e5803a', tono: 25 },
  rojo:     { nombre: 'Rojo', en: 'a red fashion item', hex: '#c5303a', tono: 356 },
  granate:  { nombre: 'Granate', en: 'a burgundy maroon fashion item', hex: '#6d2234', tono: 345 },
  rosa:     { nombre: 'Rosa', en: 'a pink fashion item', hex: '#eaa3bd', tono: 338 },
  fucsia:   { nombre: 'Fucsia', en: 'a magenta fuchsia fashion item', hex: '#cf3585', tono: 327 },
  morado:   { nombre: 'Morado', en: 'a purple fashion item', hex: '#7a4f9e', tono: 275 },
};

export const OCASIONES = {
  diario:  { nombre: 'Diario', formal: 1 },
  trabajo: { nombre: 'Trabajo', formal: 2 },
  salir:   { nombre: 'Salir', formal: 2.6 },
  deporte: { nombre: 'Deporte', formal: 0 },
};

export const TIEMPOS = {
  calor:    { nombre: 'Calor', abrigo: 0.4 },
  templado: { nombre: 'Templado', abrigo: 1.5 },
  frio:     { nombre: 'Frío', abrigo: 2.6 },
};
