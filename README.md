# Percha

App web para el móvil: haces fotos a tu ropa, una IA reconoce cada prenda y la app propone outfits.

- Todo funciona en el móvil. Las fotos no se suben a ningún servidor.
- La primera vez descarga el modelo de IA (unos 75 MB en total).
- No necesita compilarse: son archivos estáticos.

## Probarla en el ordenador

    python -m http.server 8123 --bind 127.0.0.1

Y abrir http://localhost:8123

## Publicar cambios

Subir el número de `VERSION` en `sw.js`; si no, los móviles seguirán usando la versión anterior.

Si se cambian las descripciones de `js/catalogo.js`, hay que regenerar `data/etiquetas.json` con `herramientas/etiquetas.mjs`.

## Componentes de terceros

- [Marqo-FashionSigLIP](https://huggingface.co/Marqo/marqo-fashionSigLIP), licencia Apache 2.0. Se descarga de Hugging Face.
- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.31.1, licencia MIT. Incluido en `vendor/`.
- [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) e [Inter](https://github.com/rsms/inter), licencia OFL 1.1. Incluidas en `fuentes/`.

Está en español y catalán: las frases viven en `js/idioma.js`.

## Entrenamiento

`data/entrenado.json` corrige el tipo y el color que da el modelo. Se entrenó con `herramientas/entrenar.py` y unas 4.000 fotos de [Marqo/KAGL](https://huggingface.co/datasets/Marqo/KAGL) (licencia MIT según su ficha). Las fotos no están en este repositorio.
