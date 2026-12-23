"""Convierte las descripciones de js/catalogo.js en números con FashionCLIP.

Uso: python etiquetas.py <catalogo.json> <text.onnx> <tokenizer.json> <carpeta data>
catalogo.json: {tipos:{id:en}, estampados:{...}, colores:{...}}  (JSON de js/catalogo.js)
Crea etiquetas.json (reconocer prendas) y textos.json (descripción que lee fitcheck).
"""
import sys, json, base64, itertools
import numpy as np, onnxruntime as ort
from tokenizers import Tokenizer
cat, modelo, tok, sal = sys.argv[1:5]
C = json.load(open(cat, encoding='utf-8')); s = ort.InferenceSession(modelo); tk = Tokenizer.from_file(tok)
def numeros(l):
    V = []
    for k in range(0, len(l), 64):
        e = [tk.encode(t).ids for t in l[k:k + 64]]; m = max(map(len, e))
        v = s.run(None, {'input_ids': np.array([i + [49407] * (m - len(i)) for i in e], np.int64), 'attention_mask': np.array([[1] * len(i) + [0] * (m - len(i)) for i in e], np.int64)})[0]
        V.append(v / np.linalg.norm(v, axis=1, keepdims=True))
    return np.concatenate(V)
b64 = lambda x: base64.b64encode(np.asarray(x, np.float32).tobytes()).decode()
json.dump({g: {i: b64(v) for i, v in zip(d, numeros(['a photo of ' + t for t in d.values()]))} for g, d in C.items()}, open(sal + '/etiquetas.json', 'w'))

# Descripción corta como las de una tienda: "pink floral dress". Se guarda descompuesta en
# media + color + estampado + tipo, que ocupa 100 veces menos que todas las combinaciones.
EST = {'liso': '', 'rayas': 'striped ', 'cuadros': 'plaid ', 'flores': 'floral print ', 'animal': 'leopard print ', 'estampado': 'graphic print '}
quita = lambda t, *l: next((t[len(x):] for x in l if t.startswith(x)), t)
tipo = {i: quita(t, 'a pair of ', 'a women ', 'a ', 'an ') for i, t in C['tipos'].items()}
color = {i: quita(t, 'a ').replace(' fashion item', '') for i, t in C['colores'].items()}
G = list(itertools.product(color, EST, tipo)); X = numeros([f'{color[c]} {EST[e]}{tipo[t]}' for c, e, t in G]).reshape(len(color), len(EST), len(tipo), -1)
m = X.mean((0, 1, 2)); a, b, c = X.mean((1, 2)) - m, X.mean((0, 2)) - m, X.mean((0, 1)) - m
R = m + a[:, None, None] + b[None, :, None] + c[None, None]; R /= np.linalg.norm(R, axis=-1, keepdims=True)
print('descripciones', len(G), 'parecido de la versión resumida: medio %.3f, mínimo %.3f' % ((X * R).sum(-1).mean(), (X * R).sum(-1).min()))
json.dump({'media': b64(m), 'colores': dict(zip(color, map(b64, a))), 'estampados': dict(zip(EST, map(b64, b))), 'tipos': dict(zip(tipo, map(b64, c)))}, open(sal + '/textos.json', 'w'))
