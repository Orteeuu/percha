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
