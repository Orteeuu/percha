# Percha

App web para el móvil: haces fotos a tu ropa, una IA reconoce cada prenda y la app propone outfits.

- Todo funciona en el móvil. Las fotos no se suben a ningún servidor.
- La primera vez descarga el modelo de IA (unos 80 MB en total).
- No necesita compilarse: son archivos estáticos.

## Probarla en el ordenador

    python -m http.server 8123 --bind 127.0.0.1

Y abrir http://localhost:8123

## Publicar cambios

Subir el número de `VERSION` en `sw.js`; si no, los móviles seguirán usando la versión anterior.

Si se cambian las descripciones de `js/catalogo.js`, hay que regenerar `data/etiquetas.json` y `data/textos.json` con `herramientas/etiquetas.py`.

## Componentes de terceros

- [FashionCLIP](https://huggingface.co/patrickjohncyh/fashion-clip), licencia MIT. En `modelo/`, solo la parte de imagen y comprimida a 4 bits.
- [fitcheck](https://github.com/erenalptunay/fitcheck), de Erenalp Tunay. Sus [pesos](https://huggingface.co/erenalptunay/fitcheck-outfit-transformer) tienen licencia [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): **solo uso no comercial**. En `data/fitcheck.bin`, convertidos a 16 bits; `js/red.js` los ejecuta.
- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.31.1, licencia MIT. Incluido en `vendor/`.
- [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) e [Inter](https://github.com/rsms/inter), licencia OFL 1.1. Incluidas en `fuentes/`.

Está en español y catalán: las frases viven en `js/idioma.js`.

## Cómo elige los outfits

fitcheck puntúa si las prendas combinan, y unas reglas ajustan el plan, el tiempo y los choques de color. En 483 conjuntos reales comparados con prendas al azar, las reglas solas aciertan el 54 %, fitcheck el 76 % y los dos juntos el 77 %.

`data/gustos.json` tiene los looks de "Tu estilo": prendas de `looks/` combinadas a mano, algunas siguiendo tendencias publicadas. Las fotos son de [clothing-dataset](https://github.com/alexeygrigorev/clothing-dataset) (CC0), con el fondo quitado.

## Entrenamiento

`data/entrenado.json` corrige el tipo y el color que da el modelo. Se entrenó con `herramientas/entrenar.py` y unas 4.000 fotos de [Marqo/KAGL](https://huggingface.co/datasets/Marqo/KAGL) (licencia MIT según su ficha). Las fotos no están en este repositorio.
