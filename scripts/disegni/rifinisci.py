"""Porta i resi e le emoji Noto a 256x256 WebP: ritaglio, grandezza ottica uniforme, centrati e appoggiati a 4 px dal fondo.
Uso: python3 rifinisci.py <cartella-noto> <cartella-lavoro> <app/img> <disegni-600.json> [prodotti|personali|simboli|tutto]
Con "personali" scrive anche <cartella-lavoro>/etichette.json (centro e larghezza dell'etichetta, per forme.js)."""
import sys, os, json
import numpy as np
from PIL import Image, ImageFilter
from emoji import ricolora, vivace
L, BASE, MAX, AREA = 256, 252, 240, 208 * 208
Q = dict(quality=80, method=6, alpha_quality=90)
def ritaglia(im):
    al = im.getchannel('A').point(lambda v: 255 if v > 10 else 0); return im.crop(al.getbbox())
def scala(im, k):
    a = np.asarray(im).astype(np.float32) / 255; a = np.dstack([a[..., :3] * a[..., 3:], a[..., 3]]); W, H = max(1, round(im.width * k)), max(1, round(im.height * k))
    c = np.dstack([np.asarray(Image.fromarray(a[..., i]).resize((W, H), Image.LANCZOS)) for i in range(4)]); al = np.clip(c[..., 3:], 0, 1); return Image.fromarray((np.clip(np.dstack([np.where(al > 1e-3, c[..., :3] / np.maximum(al, 1e-3), 0), al]), 0, 1) * 255 + .5).astype('uint8'), 'RGBA')
def posa(im, g=1):
    """→ (immagine 256, scala, x, y del ritaglio)"""
    b = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox(); c = im.crop(b); w, h = c.size; k = min(MAX / w, MAX / h, (AREA / (w * h)) ** .5) * g; c = scala(c, k); o = Image.new('RGBA', (L, L), (0, 0, 0, 0)); x, y = round((L - c.width) / 2), BASE - c.height; o.alpha_composite(c, (x, y)); return o, k, x - b[0] * k, y - b[1] * k
def solido(im):
    """vetro su fondo chiaro: dà un minimo di corpo alle parti quasi trasparenti chiuse dentro la sagoma"""
    a = np.asarray(im).astype(float); al = a[..., 3] / 255; k = np.where((al > .06) & (al < .95), np.maximum(al, .55 * al + .45 * np.clip(al * 2.2, 0, 1)), al); a[..., 3] = k * 255; return Image.fromarray(a.astype('uint8'), 'RGBA')
def cavolfiore(im):
    """le cime diventano color panna, il gambo in basso a sinistra resta verde chiaro"""
    a = np.asarray(im); H, W = a.shape[:2]; y, x = np.mgrid[0:H, 0:W]; t = np.clip(((x / W) - (y / H) + .28) * 5, 0, 1)[..., None]; c = np.asarray(ricolora(im, 46, .3, 1.55, compatta=.1, gamma=.72)).astype(float); s = np.asarray(ricolora(im, 84, .55, 1.25)).astype(float); o = c * t + s * (1 - t); o[..., 3] = a[..., 3]; return Image.fromarray(np.clip(o, 0, 255).astype('uint8'), 'RGBA')
def salva(im, p):
    a = np.array(im); a[a[..., 3] < 3] = 0; Image.fromarray(a).save(p, 'WEBP', **Q)
def main():
    noto, lav, out, dis = sys.argv[1:5]; cosa = sys.argv[5] if len(sys.argv) > 5 else 'tutto'
    for d in ('p', 'forme', 'simboli'): os.makedirs(f'{out}/{d}', exist_ok=True)
    N = lambda n: Image.open(f'{noto}/{n.replace(" ", "_")}.png').convert('RGBA')
    if cosa in ('prodotti', 'tutto'):
        from prodotti import RICOLORA, GRANDEZZA, PRODOTTI
        import re, unicodedata
        def ident(s): s = ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c)); return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
        mancano = []
        for d in json.load(open(dis)):
            i = ident(d['nome']); g = GRANDEZZA.get(i, 1)
            if i in RICOLORA:
                n, reg, op = RICOLORA[i]; im = N(n)
                if reg == 'cavolfiore': im = cavolfiore(im)
                else:
                    for r in reg: im = ricolora(im, *r)
                if 'schiaccia' in op: a, b = op['schiaccia']; im = im.resize((round(im.width * a), round(im.height * b)), Image.LANCZOS)
            elif d['tipo'] == 'emoji': im = N(d['disegno'])
            else:
                p = f'{lav}/resi/{i}.png'
                if i not in PRODOTTI or not os.path.exists(p): mancano.append(i); continue
                im = solido(Image.open(p).convert('RGBA')); im = vivace(im, 1.32, .22) if PRODOTTI[i].cibo else vivace(im, 1.08, .06)
            salva(posa(im, g)[0], f'{out}/p/{i}.webp')
        print('mancano', len(mancano), mancano[:40])
    if cosa in ('personali', 'tutto'):
        E = {}
        from rendi import PERSONALI, COLORI
        for f in PERSONALI:
            rif = Image.open(f'{lav}/personali/{f}-azzurro.png').convert('RGBA'); _, k, x, y = posa(rif); a, b = (np.asarray(Image.open(f'{lav}/personali/{f}--{t}.png').convert('RGBA').resize(rif.size)).astype(int) for t in 'ab'); m = np.abs(a[..., 0] - b[..., 0]) > 90; ys, xs = np.where(m); xs0, xs1, ys0, ys1 = (np.percentile(q, p) for q, p in ((xs, .3), (xs, 99.7), (ys, .3), (ys, 99.7)))
            E[f] = [float(v) for v in (round(((xs0 + xs1) / 2 * k + x) / L * 100, 1), round(((ys0 + ys1) / 2 * k + y) / L * 100, 1), round(min(xs1 - xs0, ys1 - ys0) * k * .74 / L * 100, 1))]
            for c, _ in COLORI: salva(posa(solido(Image.open(f'{lav}/personali/{f}-{c}.png').convert('RGBA')))[0], f'{out}/forme/{f}-{c}.webp')
        json.dump(E, open(f'{lav}/etichette.json', 'w'), indent=1); print(E)
    if cosa in ('simboli', 'tutto'):
        for i, n in SIMBOLI.items():
            p = f'{lav}/simboli/{n}.png'; im = ritaglia(Image.open(p).convert('RGBA') if os.path.exists(p) else N(n)); k = 124 / max(im.size); im = scala(im, k); o = Image.new('RGBA', (128, 128), (0, 0, 0, 0)); o.alpha_composite(im, ((128 - im.width) // 2, (128 - im.height) // 2)); salva(o, f'{out}/simboli/{i}.webp')
SIMBOLI = dict(fiore='Hibiscus', foglia='foglia', goccia='Droplet', bolle='Bubbles', scintille='Sparkles', stella='stella', cuore='cuore', casa='casa', neonato='Baby', animale='zampa', sole='sole', fiocco='Snowflake', limone='Lemon', mela='Red_apple', pomodoro='Tomato', carota='Carrot', spiga='Sheaf_of_rice', pane='Bread', formaggio='Cheese_wedge', uovo='Egg', carne='Cut_of_meat', pesce='Fish', biscotto='Cookie', tazza='Hot_beverage', dente='Tooth', maglietta='maglia_azzurra')
if __name__ == '__main__': main()
