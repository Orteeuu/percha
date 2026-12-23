// Lee una foto de la cámara o la galería respetando su orientación y la reduce.
export async function leerFoto(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
    const k = Math.min(1, 480 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
    const a = lienzo(w, h), ca = a.getContext('2d');
    ca.fillStyle = '#fff'; ca.fillRect(0, 0, w, h);
    ca.imageSmoothingQuality = 'high';
    ca.drawImage(img, 0, 0, w, h);
    const b = lienzo(224, 224), cb = b.getContext('2d', { willReadFrequently: true });
    cb.imageSmoothingQuality = 'high';
    cb.drawImage(a, 0, 0, 224, 224);
    const r = { foto: a.toDataURL('image/jpeg', 0.8), rgba: cb.getImageData(0, 0, 224, 224).data };
    a.width = b.width = 0; // Safari tarda en soltar la memoria de los lienzos
    return r;
  } finally { URL.revokeObjectURL(url); }
}
