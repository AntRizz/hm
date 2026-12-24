"""Rende in 3D i prodotti e i contenitori personali in PNG, saltando quelli già fatti (si può interrompere e rilanciare).
Uso: python3 rendi.py <cartella-noto> <cartella-lavoro> prodotti|personali [parte/parti | id...] [--res 384] [--campioni 64]
Prima: python3 simboli3d.py <cartella-noto> <cartella-lavoro>/simboli. Dopo: python3 rifinisci.py."""
import sys, os, json, time, traceback
import motore as M
from motore import *
import contenitori as C

COLORI = [('panna', '#e9e1d2'), ('azzurro', '#6f9fc2'), ('blu', '#3f5f85'), ('verde', '#7f9f6a'), ('giallo', '#dcb84f'), ('arancio', '#d98c4a'), ('mattone', '#b5543a'), ('rosa', '#d59aa4'), ('viola', '#8f7fb0'), ('marrone', '#8a6242')]
def alt(c): return CREMA2 if c != '#e9e1d2' else '#a4543a'
CREMA2 = '#f0e8da'
PERSONALI = {  # forma → funzione(colore, argomenti dell'etichetta vuota)
    'barattolo': lambda c, **k: C.barattolo(c, None, C.ORO, **k), 'lattina': lambda c, **k: C.lattina(c, None, **k), 'bottiglia': lambda c, **k: C.bottiglia(c, None, C.SCURO, **k),
    'flacone': lambda c, **k: C.flacone(c, None, alt(c), **k), 'spruzzino': lambda c, **k: C.spruzzino(c, None, alt(c), C.TERRA if c != '#b5543a' else '#33404d', **k), 'tubetto': lambda c, **k: C.tubetto(c, None, alt(c), 'dritto', bordo=C.scuri(c, .25), **k),
    'pacco': lambda c, **k: C.pacco(c, None, C.TERRA if c != '#b5543a' else '#33404d', **k), 'scatola': lambda c, **k: C.scatola_(c, None, 'piatta', **k), 'vasetto': lambda c, **k: C.vasetto(CREMA2, None, c, 'alto', **k), 'rotolo': lambda c, **k: C.rotolo(c, None, 'sacchi', C.scuri(c, .2), **k), 'sacchetto': lambda c, **k: C.sacchetto(c, None, **k)}
def main():
    a = sys.argv[1:]; res, camp = 384, 64
    if '--res' in a: i = a.index('--res'); res = int(a[i + 1]); del a[i:i + 2]
    if '--campioni' in a: i = a.index('--campioni'); camp = int(a[i + 1]); del a[i:i + 2]
    CART.update(noto=a[0], simboli=a[1] + '/simboli', etichette=a[1] + '/etichette'); L = []
    for d in ('resi', 'personali', 'etichette'): os.makedirs(f'{a[1]}/{d}', exist_ok=True)
    if a[2] == 'prodotti':
        from prodotti import PRODOTTI; L = [(f'{a[1]}/resi/{i}.png', f) for i, f in PRODOTTI.items()]
    else:
        L = [(f'{a[1]}/personali/{f}-{n}.png', lambda g=g, h=h: g(h)) for f, g in PERSONALI.items() for n, h in COLORI]
        L += [(f'{a[1]}/personali/{f}--{t}.png', lambda g=g, q=q: g('#6f9fc2', fondo=q, cornice=False)) for f, g in PERSONALI.items() for t, q in (('a', '#ff00ff'), ('b', '#00ff00'))]  # per misurare l'etichetta
    r = a[3:]
    if len(r) == 1 and '/' in r[0]: k, n = map(int, r[0].split('/')); L = L[k::n]
    elif r: L = [x for x in L if os.path.basename(x[0])[:-4] in r]
    for p, f in L:
        if os.path.exists(p): continue
        try: t = time.time(); scena(res, camp); f(); inquadra(); rendi(p); print('fatto', os.path.basename(p), round(time.time() - t, 1), flush=True)
        except Exception as e: print('ERRORE', p, repr(e), traceback.format_exc()[-300:].replace('\n', ' | '), flush=True)
if __name__ == '__main__': main()
