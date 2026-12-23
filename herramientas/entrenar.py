"""Entrena la capa que afina tipo y color (data/entrenado.json).

Uso: python entrenar.py <carpeta del proyecto> <emb.npz> <emb.json> <reparto.json> [--guardar]
emb.npz: 'e' = números del modelo por foto. emb.json: etiquetas. reparto.json: repartoColor() por foto.
Aprende solo la diferencia respecto a las etiquetas originales: nota = 100·v·e + v·w + reparto·h + b
"""
import sys, json, base64
sys.stdout.reconfigure(encoding='utf-8')
import numpy as np
raiz, npz, meta, rep = sys.argv[1:5]
E = np.load(npz)['e'].astype(np.float64); M = json.load(open(meta)); R = json.load(open(rep))
et = json.load(open(raiz + '/data/etiquetas.json'))
vec = lambda g: (list(et[g]), np.stack([np.frombuffer(base64.b64decode(t), np.float32) for t in et[g].values()]).astype(np.float64))
COLOR = {'Black':'negro','White':'blanco','Grey':'gris','Grey Melange':'gris','Charcoal':'grisOscuro','Silver':'plateado','Steel':'plateado','Beige':'beige','Skin':'beige','Nude':'beige','Cream':'crema','Off White':'crema','Tan':'camel','Khaki':'caqui','Olive':'caqui','Brown':'marron','Coffee Brown':'marron','Gold':'dorado','Yellow':'amarillo','Mustard':'mostaza','Orange':'naranja','Peach':'melocoton','Red':'rojo','Maroon':'granate','Burgundy':'granate','Pink':'rosa','Rose':'rosa','Magenta':'fucsia','Purple':'morado','Lavender':'lila','Navy Blue':'marino','Blue':'azul','Turquoise Blue':'turquesa','Teal':'turquesa','Green':'verde','Lime Green':'verde'}
TIPO = {'Tshirts':'camiseta','Shirts':'camisa','Skirts':'minifalda','Jeans':'vaqueros','Trousers':'pantalon','Shorts':'corto','Track Pants':'chandal','Leggings':'leggings','Jeggings':'leggings','Tights':'leggings','Sweaters':'jersey','Sweatshirts':'sudadera','Dresses':'vestido','Jumpsuit':'mono','Blazers':'blazer','Casual Shoes':'zapatillas','Sports Shoes':'deportivas','Formal Shoes':'mocasines','Heels':'tacones','Flats':'sandalias','Sandals':'sandalias','Flip Flops':'sandalias','Handbags':'bolso','Clutches':'bolsoFiesta','Backpacks':'mochila','Belts':'cinturon','Scarves':'bufanda','Stoles':'bufanda','Mufflers':'bufanda','Caps':'gorra','Hat':'gorro','Sunglasses':'gafas','Watches':'reloj','Necklace and Chains':'collar','Earrings':'pendientes','Camisoles':'tirantes','Innerwear Vests':'tirantes','Bra':'topDeporte'}
TIPO.pop('Bra')  # ropa interior: no es un top deportivo
# aciertos equivalentes: el tono exacto no está en los datos
IGUAL_C = {'verde':{'verdeOscuro','menta'},'azul':{'celeste'},'rojo':set(),'gris':{'grisOscuro'}}
IGUAL_T = {'camiseta':{'polo'},'minifalda':{'falda'},'vestido':{'vestidoFiesta'},'pantalon':{'pantalonCasual'},'sudadera':{'chaquetaDeporte'},'sandalias':{'bailarinas'}}

def entrenar(X, base, y, l2, pasos=500):
    n, d = X.shape; k = base.shape[1]
    vistos = np.array([(y == c).sum() >= 8 for c in range(k)])
    peso = 1 / np.sqrt(np.maximum(np.bincount(y, minlength=k), 1))[y]; peso /= peso.mean()
    Y = np.eye(k)[y]; W = np.zeros((d, k)); b = np.zeros(k); m = [0, 0]; s = [0, 0]
    for t in range(1, pasos + 1):
        z = base + X @ W + b; z[:, ~vistos] = -1e9
        p = np.exp(z - z.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
        g = (p - Y) * peso[:, None] / n; g[:, ~vistos] = 0
        G = [X.T @ g + l2 * W, g.sum(0) + l2 * b]
        for i, (par, gr) in enumerate(((W, G[0]), (b, G[1]))):
            m[i] = .9 * m[i] + .1 * gr; s[i] = .999 * s[i] + .001 * gr * gr
            par -= 0.05 * (1 - t / pasos * .9) * (m[i] / (1 - .9 ** t)) / (np.sqrt(s[i] / (1 - .999 ** t)) + 1e-8)
    # Sumar lo mismo a todas las clases vistas no cambia nada entre ellas, pero sí frente a las
    # que no tienen ejemplos: se centra para no favorecerlas ni hundirlas.
    W[:, vistos] -= W[:, vistos].mean(1, keepdims=True); b[vistos] -= b[vistos].mean()
    return W, b, vistos

def acierto(z, y, ids, igual):
    q = z.argmax(1); ok = np.array([a == b or ids[a] in igual.get(ids[b], ()) for a, b in zip(q, y)])
    return ok, q

salida = {}
rng = np.random.default_rng(0)
for grupo, mapa, campo, igual in (('colores', COLOR, 'baseColour', IGUAL_C), ('tipos', TIPO, 'category3', IGUAL_T)):
    ids, V = vec(grupo)
    f = np.array([j for j, x in enumerate(M) if x[campo] in mapa])
    y = np.array([ids.index(mapa[M[j][campo]]) for j in f]); e = E[f]
    H = np.array([[R[j].get(c, 0) for c in ids] for j in f]) if grupo == 'colores' else np.zeros((len(f), 0))
    X = np.hstack([e * 10, H * 3]); base = 100 * e @ V.T
    o = rng.permutation(len(f)); a, v, t = np.split(o, [int(.65 * len(o)), int(.8 * len(o))])
    # Se elige el freno (l2) mirando el acierto total y también el de cada clase, para no sacrificar las raras.
    def valor(ok, c): return ok.mean() + np.mean([ok[c == k].mean() for k in np.unique(c)])
    mejor = max(((valor(acierto(base[v] + X[v] @ W + b, y[v], ids, igual)[0], y[v]), -l2) for l2 in (1e-4, 3e-4, 1e-3, 3e-3, 1e-2) for W, b, _ in [entrenar(X[a], base[a], y[a], l2, 250)]))
    l2 = -mejor[1]
    av = np.concatenate([a, v]); W, b, vis = entrenar(X[av], base[av], y[av], l2)
    ok0, _ = acierto(base[t], y[t], ids, igual); ok1, q = acierto(base[t] + X[t] @ W + b, y[t], ids, igual)
    por = lambda ok: np.mean([ok[y[t] == c].mean() for c in np.unique(y[t])])
    print(f'{grupo}: {len(av)} para entrenar, {len(t)} de examen, l2={l2:g}\n  antes {ok0.mean():.1%} (media por clase {por(ok0):.1%}) -> después {ok1.mean():.1%} (media por clase {por(ok1):.1%})')
    print('  por clase:', ', '.join(f'{ids[c]} {ok0[y[t]==c].mean():.0%}>{ok1[y[t]==c].mean():.0%}({(y[t]==c).sum()})' for c in np.unique(y[t])))
    d64 = lambda x: base64.b64encode(np.asarray(x, np.float32).tobytes()).decode()
    salida[grupo] = {ids[c]: {'w': d64(W[:E.shape[1], c] * 10), 'b': round(float(b[c]), 4), **({'h': {ids[i]: round(float(W[E.shape[1] + i, c] * 3), 3) for i in range(len(ids))}} if H.shape[1] else {})} for c in range(len(ids)) if vis[c]}
if '--guardar' in sys.argv:
    json.dump(salida, open(raiz + '/data/entrenado.json', 'w')); print('guardado')
