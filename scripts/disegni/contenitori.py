"""Gli 11 contenitori di DES-6, con varianti di sagoma. Ogni funzione costruisce il soggetto nella scena corrente.
sim = immagine dell'etichetta (nome, coppia (grande, piccola) oppure None = etichetta vuota). Non si lancia da solo."""
from motore import *

CREMA = '#e6dccb'; ORO = '#c9a66b'; SCURO = '#2e2a25'; TERRA = '#a4543a'; CARTA = '#fbf7ef'
def scuri(c, t=.35): return '#%02x%02x%02x' % tuple(round(255 * x) for x in mix(c, '#2a2018', t))
def chiari(c, t=.5): return '#%02x%02x%02x' % tuple(round(255 * x) for x in mix(c, '#fffaf0', t))
def lab(sim, lb, col, fondo=CARTA, **k): return dict(label=etichetta(sim, k.pop('bordo', None) or scuri(col, .25), fondo, (lb[1] - lb[0]) / (lb[3] - lb[2]), **k), lb=lb)

def flacone(col='#6f9fc2', sim=None, tappo=CREMA, v='manico', fondo=CARTA, rough=.32, trans=0, **k):
    """v: manico (approvato), tanica, tondo (shampoo), pompa, dritto (docciaschiuma a tappo largo), piatti, talco, sottile (candeggina)"""
    def corpo(lb, **q): return mat(col, rough, coat=.3, trans=trans, **lab(sim, lb, col, fondo, **k), **q)
    if v == 'manico':
        b = loft([(0, .6, .3, 4), (.02, .66, .35, 4), (.08, .7, .38, 4)] + smooth([(.1, .7, .38, 4), (1.15, .7, .38, 4), (1.4, .62, .36, 3.4, -.06), (1.62, .44, .32, 2.8, -.18), (1.78, .27, .26, 2.2, -.26), (1.86, .24, .24, 2, -.27), (1.95, .24, .24, 2, -.27)]), corpo((-.54, .54, .12, 1.12)))
        h = loft(rnd(-.6, .6, .2, .11, 3, .02), b.data.materials[0]); h.rotation_euler = (pi / 2, math.radians(38), 0); h.location = (.31, 0, 1.34); bpy.context.view_layer.update()
        taglia(b, h); bv = b.modifiers.new('v', 'BEVEL'); bv.width = .03; bv.segments = 4; bv.limit_method = 'ANGLE'; bv.angle_limit = .7
        ribs(1.9, 2.3, .3, mat(tappo, .4), cx=-.27)
    elif v == 'tanica':  # maniglia grande, da bucato
        b = loft(rnd(0, .12, .82, .4, 4, .08)[:7] + smooth([(.1, .82, .4, 4), (1.1, .82, .4, 4), (1.35, .78, .38, 3.6, -.03), (1.62, .6, .34, 3, -.14), (1.8, .36, .29, 2.4, -.26), (1.88, .3, .28, 2, -.28), (1.95, .3, .28, 2, -.28)]), corpo((-.62, .62, .1, 1.05)))
        h = loft(rnd(-.7, .7, .3, .125, 3.4, .02), b.data.materials[0]); h.rotation_euler = (pi / 2, math.radians(42), 0); h.location = (.4, 0, 1.36); bpy.context.view_layer.update()
        taglia(b, h); bv = b.modifiers.new('v', 'BEVEL'); bv.width = .035; bv.segments = 4; bv.limit_method = 'ANGLE'; bv.angle_limit = .7
        ribs(1.9, 2.18, .37, mat(tappo, .4), cx=-.28, k=48)
    elif v == 'sottile':
        b = loft([(0, .48, .32, 3), (.03, .56, .38, 3), (.09, .58, .4, 3)] + smooth([(.1, .58, .4, 3), (1.2, .58, .4, 3), (1.5, .5, .37, 2.6, -.03), (1.8, .26, .26, 2.1, -.12), (1.92, .2, .2, 2, -.13), (2.05, .2, .2, 2, -.13)]), corpo((-.45, .45, .16, 1.1)))
        h = loft(rnd(-.6, .6, .16, .09, 3, .02), b.data.materials[0]); h.rotation_euler = (pi / 2, math.radians(58), 0); h.location = (.22, 0, 1.46); bpy.context.view_layer.update()
        taglia(b, h); bv = b.modifiers.new('v', 'BEVEL'); bv.width = .025; bv.segments = 4; bv.limit_method = 'ANGLE'; bv.angle_limit = .7
        ribs(1.98, 2.3, .25, mat(tappo, .4), cx=-.13)
    elif v == 'tondo':
        loft([(0, .5, .3, 2.4), (.03, .58, .36, 2.4)] + smooth([(.06, .6, .38, 2.4), (.8, .62, .4, 2.4), (1.45, .55, .36, 2.3), (1.72, .34, .28, 2.1), (1.8, .26, .24, 2)]), corpo((-.44, .44, .36, 1.36)))
        loft(smooth([(1.78, .3, .28, 2), (2.0, .29, .27, 2), (2.16, .27, .25, 2), (2.2, .2, .18, 2)]), mat(tappo, .35, coat=.2))
    elif v == 'dritto':
        loft([(0, .42, .25, 3), (.03, .5, .31, 3)] + smooth([(.06, .52, .33, 3), (1.55, .52, .33, 3), (1.68, .46, .3, 3), (1.7, .44, .29, 3)]), corpo((-.42, .42, .3, 1.35)))
        loft(rnd(1.68, 2.2, .5, .32, 3, .06), mat(tappo, .35, coat=.2)); loft(rnd(1.98, 2.0, .505, .325, 3, .008), mat(scuri(tappo, .3), .5))
    elif v == 'pompa':
        loft([(0, .52, .32, 3), (.03, .58, .38, 3)] + smooth([(.06, .6, .4, 3), (1.25, .6, .4, 3), (1.48, .5, .34, 2.6), (1.58, .22, .22, 2), (1.62, .2, .2, 2)]), corpo((-.46, .46, .22, 1.2)))
        w = mat(tappo, .35, coat=.2); ribs(1.56, 1.76, .25, w); cil(.075, 1.7, 2.02, mat('#f2efe8', .3))
        a = loft(smooth([(-.5, .06, .05, 2.4), (-.4, .08, .065, 2.4), (-.1, .13, .1, 2.6), (.2, .17, .12, 2.6), (.24, .1, .09, 2)]), w); a.rotation_euler = (0, pi / 2, 0); a.location = (0, 0, 2.06)
        cil(.17, 2.0, 2.16, w, .04)
    elif v == 'piatti':
        loft([(0, .48, .28, 3), (.03, .54, .33, 3)] + smooth([(.06, .56, .35, 3), (.5, .56, .35, 3), (.95, .47, .31, 2.8), (1.3, .5, .32, 2.6), (1.6, .34, .27, 2.2), (1.75, .2, .2, 2), (1.82, .19, .19, 2)]), corpo((-.42, .42, .12, .92)))
        w = mat(tappo, .35, coat=.2); ribs(1.76, 1.98, .24, w); riv([(1.96, .15), (2.05, .13), (2.12, .07), (2.24, .065), (2.27, .04)], w)
    elif v == 'talco':
        loft([(0, .5, .34, 2.6), (.03, .56, .4, 2.6)] + smooth([(.06, .58, .42, 2.6), (.8, .5, .37, 2.6), (1.5, .55, .4, 2.6), (1.62, .5, .36, 2.4)]), corpo((-.4, .4, .28, 1.3)))
        w = mat(tappo, .35, coat=.2); cil(.42, 1.58, 1.74, w); riv([(1.72, .4), (1.95, .39), (2.08, .33), (2.13, .2), (2.14, .01)], w)

def barattolo(dentro='#b3301c', sim=None, tappo=ORO, v='sugo', st=None, tm=1, **k):
    """vetro con contenuto. dentro: colore, o (colore, colore2, scala[, stiramento]) per i chicchi. v: sugo (approvato), basso, alto, spezie"""
    def cont(): return grani(*dentro) if isinstance(dentro, tuple) else mat(dentro, .45, strati=[(scuri(dentro, .3), 'rumore', 3, .45, .7)])
    dc = dentro[0] if isinstance(dentro, tuple) else dentro; dc = k.pop('bordo', None) or scuri(dc, .2); tp = mat(tappo, .28, metal=1) if tm else mat(tappo, .35, coat=.3)
    W, H = dict(sugo=(.76, 1.72), basso=(.86, 1.3), alto=(.62, 1.95), spezie=(.63, 1.52))[v]; n = W * .8; top = H + .18
    vt = vetro(); loft(smooth([(0, W * .82, W * .82, 2), (.05, W * .95, W * .95, 2), (.2, W, W, 2), (H - .27, W, W, 2), (H - .1, W * .92, W * .92, 2), (H, n, n, 2), (top, n, n, 2)]), vt)
    i = W - .045; pieno = H - (.32 if v != 'spezie' else .2); loft(smooth([(.07, i * .8, i * .8, 2), (.12, i * .95, i * .95, 2), (.25, i, i, 2), (pieno - .1, i, i, 2), (pieno, i * .97, i * .97, 2)]), cont())
    z0, z1 = dict(sugo=(.3, 1.26), basso=(.22, .92), alto=(.45, 1.45), spezie=(.2, 1.16))[v]; r = W + .015; q = min((z1 - z0) / 2 * (1 if v != 'basso' else 1.25), W * .8)
    loft([(z, r, r, 2) for z in (z0, z1)], mat(CARTA, .6, **lab(sim, (-q, q, z0, z1), dc, **k)))
    ribs(H + .04, H + (.36 if v != 'spezie' else .44), n + .07, tp, d=.012, k=48)

def lattina(col='#c0573f', sim=None, v='conserva', fondo=CARTA, metallo='#c9ccd1', **k):
    """v: conserva, bibita"""
    A = acciaio(metallo)
    if v == 'conserva':
        R = .78; loft([(z, R * 1.0, R, 2) for z in (.09, 1.71)], mat(col, .38, coat=.25, **lab(sim, (-.6, .6, .26, 1.54), col, fondo, **k)))
        for z in (0, 1.68): riv([(z, R - .02), (z + .02, R + .035), (z + .08, R + .04), (z + .12, R + .01)] if z else [(z, R - .02), (z + .03, R + .04), (z + .08, R + .035), (z + .11, R)], A)
        riv([(1.74, R - .03), (1.77, R - .06), (1.75, R - .16), (1.755, R - .3), (1.745, R - .34), (1.755, .01)], A)
        # linguetta
        a = sagoma(cerchio(.17, 32, rz=.24), .03, A, .012, [cerchio(.09, 24, 0, .08)]); a.rotation_euler = (-pi / 2, 0, 0); a.location = (0, -.28, 1.79)
    else:
        R = .56; b = [(.16, R), (1.75, R)]
        loft(smooth([(.0, .4, .4, 2), (.05, .44, .44, 2), (.16, R - .01, R - .01, 2)]), A); loft(smooth([(z, r, r, 2) for z, r in b]), mat(col, .25, metal=.55, coat=.5, **lab(sim, (-.44, .44, .46, 1.46), col, fondo, **k)))
        riv([(1.74, R), (1.84, R - .03), (1.98, .43), (2.02, .42), (2.05, .45), (2.08, .44), (2.06, .4), (2.03, .37), (2.03, .01)], A)
        a = sagoma(cerchio(.1, 32, rz=.17), .03, A, .012, [cerchio(.055, 24, 0, .07)]); a.rotation_euler = (-pi / 2, 0, 0); a.location = (0, -.08, 2.07)

def bottiglia(col='#5f6f22', sim=None, tappo=SCURO, v='olio', trans=0, liquido=None, livello=.86, fondo=CARTA, tm=0, **k):
    """v: olio (approvata), acqua, passata, vino, tonda (cosmetici), farmacia, salsa. trans=1 con liquido = trasparente"""
    P = dict(
        olio=([(0, .42), (.05, .5), (.15, .52), (1.2, .52), (1.45, .38), (1.62, .19), (1.75, .165), (2.05, .165)], (.22, 1.14), .2, (1.86, 2.32)),
        passata=([(0, .5), (.05, .58), (.15, .6), (1.15, .6), (1.4, .5), (1.62, .33), (1.75, .3), (1.95, .3)], (.24, 1.12), .345, (1.86, 2.1)),
        vino=([(0, .4), (.05, .46), (.15, .47), (1.25, .47), (1.5, .36), (1.66, .17), (1.8, .145), (2.25, .145)], (.3, 1.14), .17, (1.72, 2.36)),
        salsa=([(0, .4), (.05, .48), (.15, .5), (.95, .5), (1.2, .38), (1.45, .2), (1.85, .15), (2.0, .15)], (.2, .95), .21, (1.88, 2.16)),
        tonda=([(0, .48), (.05, .56), (.12, .58), (1.35, .58), (1.52, .5), (1.62, .26), (1.7, .24), (1.78, .24)], (.26, 1.24), .3, (1.68, 2.14)),
        farmacia=([(0, .52), (.05, .6), (.12, .62), (1.1, .62), (1.36, .5), (1.52, .27), (1.6, .25), (1.72, .25)], (.22, 1.08), .32, (1.62, 1.98)),
        acqua=([(0, .3), (.03, .42), (.1, .47), (.3, .47), (.34, .445), (.42, .47), (.46, .445), (.54, .47), (1.3, .47), (1.62, .36), (1.85, .16), (1.92, .14), (2.08, .14)], (.62, 1.3), .17, (2.0, 2.22)))
    pr, (z0, z1), rt, (t0, t1) = P[v]; W = max(r for _, r in pr)
    if trans:
        riv(pr, vetro(col, .03 if v != 'acqua' else .06))
        if liquido:
            H = pr[-1][0] * livello; ins = [(z + .05, r - .035) for z, r in pr if z + .05 < H] ; rf = np.interp(H, [p[0] for p in pr], [p[1] for p in pr]) - .035
            riv(ins + [(H, rf)], mat(liquido, .1, trans=.0, coat=.6) if isinstance(liquido, str) else mat(liquido[0], .02, trans=liquido[1]))
    else: riv(pr, mat(col, .06 if v in ('olio', 'vino', 'salsa') else .28, coat=1 if v in ('olio', 'vino', 'salsa') else .3))
    r = W + .012; q = min(W * .8, (z1 - z0) / 2); loft([(z, r, r, 2) for z in (z0, z1)], mat(fondo, .6, **lab(sim, (-q, q, z0, z1), liquido if isinstance(liquido, str) else col, fondo, **k)))
    if v == 'vino': cil(rt, t0, t1, mat(tappo, .4), .02)
    elif v in ('acqua', 'passata', 'tonda', 'farmacia'): ribs(t0, t1, rt, mat(tappo, .3 if tm else .38, metal=tm), k=30, d=.03)
    else: cil(rt, t0, t1, mat(tappo, .3 if tm else .35, metal=tm))

def spruzzino(col='#d9bf5c', sim=None, testa=CREMA, leva=TERRA, v='classico', trans=0, fondo=CARTA, **k):
    """v: classico (approvato), quadro (alto e squadrato), mini (cosmetico, nebulizzatore)"""
    if v == 'mini':
        loft(smooth([(0, .4, .4, 2), (.04, .47, .47, 2), (.12, .49, .49, 2), (1.35, .49, .49, 2), (1.5, .42, .42, 2), (1.6, .22, .22, 2), (1.68, .2, .2, 2)]), mat(col, .28, trans=trans, coat=.3, **lab(sim, (-.38, .38, .3, 1.24), col, fondo, **k)))
        w = mat(testa, .35, coat=.2); ribs(1.6, 1.78, .25, w); cil(.2, 1.76, 1.98, w); cil(.205, 1.97, 2.12, w, .06)
        n = loft(rnd(0, .1, .045, .045, 2, .01), mat(leva, .4)); n.rotation_euler = (0, -pi / 2, math.radians(35)); n.location = (-.14, -.1, 1.99); return
    if v == 'classico': S = [(0, .42, .28, 3.4), (.03, .5, .34, 3.4), (.1, .53, .36, 3.4)] + smooth([(.12, .53, .36, 3.4), (.95, .53, .36, 3.4), (1.2, .44, .32, 2.8), (1.4, .24, .24, 2), (1.55, .2, .2, 2), (1.62, .2, .2, 2)]); lb = (-.42, .42, .16, 1.0)
    else: S = [(0, .44, .28, 5), (.03, .5, .33, 5), (.1, .52, .34, 5)] + smooth([(.12, .52, .34, 5), (.7, .5, .33, 5), (1.22, .5, .33, 5), (1.38, .42, .3, 4), (1.5, .2, .2, 2), (1.62, .2, .2, 2)]); lb = (-.41, .41, .22, 1.18)
    loft(S, mat(col, .3, trans=trans, coat=.3, **lab(sim, lb, col, fondo, **k)))
    w = mat(testa, .38); lv = mat(leva, .4); ribs(1.5, 1.74, .25, w); loft(rnd(1.7, 1.9, .17, .15, 4, .03), w)
    q = loft(smooth([(-.42, .13, .13, 5), (-.3, .15, .15, 4), (.1, .17, .16, 4), (.42, .12, .14, 4), (.46, .09, .1, 3)]), w); q.rotation_euler = (0, pi / 2, 0); q.location = (0, 0, 2.02)
    n = loft(rnd(0, .16, .085, .085, 3, .015), lv); n.rotation_euler = (0, -pi / 2, 0); n.location = (-.4, 0, 2.05)
    t = loft(smooth([(0, .05, .1, 3), (.2, .05, .095, 3, .03), (.42, .045, .08, 3, -.02), (.5, .03, .06, 3, -.05)]), lv); t.rotation_euler = (pi, 0, 0); t.location = (-.26, 0, 1.96)

def tubetto(col='#e9e4da', sim=None, tappo='#6fa79c', v='obliquo', fascia=None, fondo=CARTA, metallo=0, **k):
    """v: obliquo (approvato), dritto (in piedi sul tappo largo), fine (contorno occhi)"""
    fascia = fascia or tappo
    if v == 'obliquo':
        m = mat(col, .3, metal=metallo, coat=.4, **lab(sim, (-.37, .37, .86, 1.7), tappo, fondo, **k))
        a = loft([(.36, .2, .2, 2), (.44, .3, .3, 2)] + smooth([(.47, .33, .33, 2), (.6, .36, .35, 2), (1.4, .43, .24, 2.2), (2.1, .5, .05, 3), (2.3, .5, .035, 4)]), m)
        c = ribs(0, .42, .24, mat(tappo, .35)); d = loft(rnd(2.2, 2.38, .51, .045, 6, .02), mat(fascia, .35)); spin([a, c, d], ry=math.radians(-38)); return
    W = .5 if v == 'dritto' else .3; T = .34 if v == 'dritto' else .5; H = 2.25
    q = W * .8; z0 = T + (.28 if v == 'dritto' else .32); z1 = z0 + (1.0 if v == 'dritto' else .8)
    loft([(T - .04, W * .8, W * .66, 2)] + smooth([(T, W * .92, W * .74, 2), (T + .1, W, W * .8, 2), (1.2, W * 1.04, W * .55, 2.2), (H - .15, W * 1.12, W * .1, 3), (H, W * 1.12, W * .07, 4)]), mat(col, .3, metal=metallo, coat=.4, **lab(sim, (-q, q, z0, z1), tappo, fondo, **k)))
    loft(rnd(H - .12, H + .08, W * 1.13, .04, 6, .02), mat(fascia, .35)); loft(rnd(0, T, W * .97, W * .78, 2, .04), mat(tappo, .32, coat=.3))

def pacco(col='#cfae7c', sim=None, fascia=TERRA, v='pasta', fondo=CARTA, lucido=0, **k):
    """v: pasta (approvato), farina (mattoncino di carta piegato), mattone (caffè sottovuoto), pane (busta trasparente col laccio), basso (tovaglioli)"""
    if v == 'pasta':
        m = mat(col, .75 - lucido * .45, coat=lucido * .5, **lab(sim, (-.52, .52, .34, 1.42), col, fondo, **k))
        o = loft([(0, .6, .3, 6), (.03, .66, .35, 6)] + smooth([(.06, .67, .36, 6), (.8, .7, .42, 4.5), (1.5, .67, .34, 5), (1.85, .66, .12, 5), (1.95, .66, .05, 6)]), m, 160)
        for p in o.data.vertices:
            z = p.co.z
            if .1 < z < 1.9: p.co.y *= 1 + .05 * math.sin(9 * p.co.x + 6 * z) * min(1, (1.95 - z))
        loft(rnd(1.88, 2.2, .68, .075, 8, .03), mat(scuri(col, .05), .75 - lucido * .4)); loft(rnd(1.96, 2.06, .7, .095, 8, .02), mat(fascia, .5))
    elif v == 'farina':
        m = mat(col, .8, **lab(sim, (-.5, .5, .32, 1.42), fascia, fondo, **k)); o = loft([(0, .58, .34, 9), (.03, .62, .38, 8)] + smooth([(.06, .63, .4, 8), (1.0, .65, .42, 7), (1.75, .62, .38, 8), (1.82, .6, .36, 8)]), m, 160)
        gonfia(o, .02, 2.2, 1); loft([(1.79, .6, .37, 8), (1.86, .59, .3, 8), (1.93, .585, .2, 8), (1.97, .58, .12, 8)], mat(col, .8)); f = loft(rnd(1.92, 2.04, .59, .15, 7, .03), mat(scuri(col, .06), .8)); f.rotation_euler.x = -.12
        loft([(z, .655, .425, 7) for z in (.1, .2)], mat(fascia, .75)); loft([(z, .648, .412, 7) for z in (1.54, 1.62)], mat(fascia, .75))
        scatola(.26, .02, .3, mat(fascia, .6), .008, loc=(0, -.36, 1.72)).rotation_euler.x = -.35
    elif v == 'mattone':
        m = mat(col, .3, metal=.25, coat=.4, rilievo=[('rumore', 3.5, .35), ('rumore', 11, .15)], **lab(sim, (-.48, .48, .3, 1.36), col, fondo, **k)); o = loft(rnd(0, 1.72, .62, .4, 9, .05), m, 160); gonfia(o, .035, 3, 4)
        loft(rnd(1.68, 1.86, .6, .08, 9, .03), mat(scuri(col, .1), .3, metal=.25)); loft(rnd(1.8, 1.92, .64, .1, 9, .02), mat(fascia, .4))
    elif v == 'basso':
        m = mat(col, .3, coat=.5, rilievo=[('rumore', 4, .25)], **lab(sim, (-.62, .62, .22, 1.24), col, fondo, **k)); a = scatola(1.7, 1.0, 1.45, m, .1, 6); c = scatola(1.71, 1.01, .16, mat(fascia, .35, coat=.4), .04, loc=(0, 0, 1.12)); spin([a, c], rz=math.radians(-20))

def scatola_(col='#c98a4b', sim=None, v='dritta', coperchio=None, fondo=CARTA, fascia=None, **k):
    """v: dritta (alta, da scaffale), larga (bastoncini, fazzoletti), cubo, bassa, piatta, fustino (coperchio e manico), dispenser"""
    W, D, H = dict(dritta=(1.3, .55, 1.95), larga=(1.95, .6, 1.3), cubo=(1.45, 1.1, 1.45), bassa=(1.7, 1.15, .8), piatta=(1.6, .3, 1.6), fustino=(1.6, 1.0, 1.6), dispenser=(2.1, .75, .85))[v]
    lw, z0, z1 = dict(dritta=(.42, .09, .88), larga=(.4, .1, .9), cubo=(.42, .1, .9), bassa=(.42, .1, .9), piatta=(.44, .06, .9), fustino=(.42, .08, .9), dispenser=(.4, .1, .9))[v]
    m = mat(col, .55, coat=.08, **lab(sim, (-W * lw, W * lw, H * z0, H * z1), col, fondo, k=.86, **k))
    O = [scatola(W, D, H, m, .025, 3)]
    # linguetta del coperchio, giro di colore
    g = mat(fascia or scuri(col, .28), .55)
    if v in ('dritta', 'piatta', 'cubo'): O += [scatola(W + .008, D + .008, H * .055, g, .01, 2, (0, 0, H * .93))]
    if v == 'larga': O += [scatola(.09, D + .008, H - .06, g, .01, 2, (-W / 2 + .1, 0, .03))]
    if v == 'fustino':
        c = mat(coperchio or CREMA, .4, coat=.2); O += [scatola(W + .08, D + .08, .2, c, .05, 4, (0, 0, H - .02))]
        O += [tubo([(-.5, -.0, H + .16), (-.42, 0, H + .4), (0, 0, H + .46), (.42, 0, H + .4), (.5, 0, H + .16)], .045, c)]
    spin(O, rz=math.radians({'larga': -18, 'dritta': -26, 'piatta': -30}.get(v, -24)))

def vasetto(col='#f4f0e8', sim=None, tappo='#9fb9c9', v='yogurt', dentro=None, fondo=CARTA, tm=0, **k):
    """v: yogurt (bicchierino con pellicola), secchiello (ricotta, margarina), crema (vaso basso a vite), alto"""
    if v == 'yogurt':
        loft([(0, .48, .48, 2), (.03, .54, .54, 2)] + smooth([(.06, .56, .56, 2), (1.42, .76, .76, 2), (1.46, .82, .82, 2)]), mat(col, .35, coat=.2, **lab(sim, (-.52, .52, .22, 1.26), tappo, fondo, **k)))
        cil(.83, 1.44, 1.5, mat(col, .35), .02); o = cil(.86, 1.49, 1.54, mat(tappo, .3, metal=.75, rilievo=[('rumore', 9, .3)]), .02); t = cil(.16, 1.495, 1.525, mat(tappo, .3, metal=.75), .01, cx=.78, cy=-.36)
    elif v == 'secchiello':
        loft([(0, .74, .56, 2.8), (.03, .8, .62, 2.8)] + smooth([(.06, .82, .64, 2.8), (.98, .95, .75, 2.8)]), mat(col, .35, coat=.2, **lab(sim, (-.62, .62, .1, .92), tappo, fondo, **k)))
        w = mat(tappo, .35, coat=.3); loft(rnd(.94, 1.14, 1.02, .82, 2.8, .05), w); loft(rnd(1.12, 1.17, .88, .68, 2.8, .02), w)
    elif v == 'crema':
        loft([(0, .8, .8, 2), (.03, .88, .88, 2)] + smooth([(.06, .9, .9, 2), (.7, .9, .9, 2), (.78, .86, .86, 2)]), mat(col, .22, coat=.6, **lab(sim, (-.5, .5, .06, .74), tappo, fondo, k=.86, **k)))
        cil(.94, .77, 1.2, mat(tappo, .25 if tm else .32, metal=tm, coat=.3), .06)
    elif v == 'alto':
        loft([(0, .62, .62, 2), (.03, .7, .7, 2)] + smooth([(.06, .72, .72, 2), (1.15, .72, .72, 2), (1.24, .66, .66, 2)]), mat(col, .22, coat=.6, **lab(sim, (-.52, .52, .12, 1.12), tappo, fondo, **k)))
        ribs(1.2, 1.58, .76, mat(tappo, .25 if tm else .32, metal=tm, coat=.3), k=60, d=.012)

def sacchetto(col='#7fa7bf', sim=None, fascia=None, v='busta', dentro=None, lucido=1, fondo=CARTA, **k):
    """v: busta (saldata sopra e sotto), trasparente (si vedono i chicchi: dentro = (c1, c2, scala[, stiramento])), piedi (doypack)"""
    S = [(.12, .72, .02, 5), (.2, .74, .1, 4)] + [(.45, .76, .3, 3), (1.0, .78, .38, 2.8), (1.55, .75, .28, 3), (1.85, .73, .1, 4), (1.94, .72, .02, 5)]
    if v == 'piedi': S = [(0, .66, .3, 3), (.04, .72, .36, 3), (.4, .74, .38, 2.9), (1.0, .75, .34, 2.9), (1.55, .74, .18, 3.4), (1.86, .73, .03, 5)]
    f = fascia or scuri(col, .22); L = (-.55, .55, .5, 1.52) if v == 'busta' else (-.52, .52, .42, 1.36)
    if dentro:
        c1, c2, sc = dentro[:3]; st = dentro[3] if len(dentro) > 3 else None
        b = mat(c1, .42, coat=.8, strati=[(c2, 'cella', sc, .2, .9, st), ('#3a2a1c', 'dist', sc, .6, 1.2, st)], rilievo=[('dist', sc, -.9, st), ('rumore', 2.5, .5)], **lab(sim, L, k.pop('bordo', f), fondo, **k))
    else: b = mat(col, .3 if lucido else .7, metal=.12 * lucido, coat=.5 * lucido, rilievo=[('rumore', 2.4, .55, (1, 1, .7)), ('rumore', 7, .18)], **lab(sim, L, col, fondo, **k))
    o = loft(smooth(S), b, 160)
    for p in o.data.vertices:
        x, y, z = p.co; e = max(gradino(z, 1.45, 1.9), 1 - gradino(z, .15, .5) if v != 'piedi' else 0); p.co.y += e * .035 * math.sin(x * 19 + z * 2); p.co.x *= 1 - .02 * math.sin(z * 9)
    def salda(z0, z1):
        n = 9
        for i in range(n): loft(rnd(z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + .8) / n, .735, .03, 8, .008), mw)
        loft([(z, .73, .018, 8) for z in (z0, z1)], mw)
    mw = mat(f, .3 if lucido else .7, metal=.15 * lucido, coat=.4 * lucido); salda(1.86, 2.1)
    if v != 'piedi': salda(-.06, .16)

def rotolo(col='#f3efe7', sim=None, v='carta', fascia='#7fa7bf', anima='#b89468', fondo=CARTA, **k):
    """v: carta (rotolo da cucina in piedi), sacchi (rotolo con fascetta), pellicola, alluminio, forno (astuccio lungo con rotolo che esce), nastro, cerotto"""
    if v == 'carta':
        m = mat(col, .85, rilievo=[('dist', 7, .5)]); cil(.72, 0, 2.2, m, .05); loft([(z, .73, .73, 2) for z in (.62, 1.6)], mat(fondo, .6, **lab(sim, (-.52, .52, .62, 1.6), fascia, fondo, **k)))
        cil(.24, 2.16, 2.21, mat(anima, .8), .01); cil(.19, 2.17, 2.215, mat('#4a3826', .9), .005)
        # lembo del foglio
        griglia(6, 20, lambda u, v: (.66 + .16 * u - .02 * u * u, -.32 - .2 * u, .03 + 2.14 * v), m, .012)
    elif v == 'sacchi':
        o = cil(.62, 0, 1.95, mat(col, .32, coat=.4, rilievo=[('onda', 1.6, .15, (0, 0, 3)), ('rumore', 5, .45, (1, 1, .35))]), .06); gonfia(o, .02, 3, 2)
        loft([(z, .645, .645, 2) for z in (.42, 1.5)], mat(fondo, .55, **lab(sim, (-.54, .54, .42, 1.5), fascia, fondo, **k)))
        S = [(r * math.cos(t), r * math.sin(t)) for t, r in ((i * .25, .1 + .0205 * i) for i in range(24))]; s = mat(scuri(col, .45), .5)
        for r in (.17, .29, .41, .52): cv = tubo([(r * math.cos(a), r * math.sin(a), 1.952) for a in (i * pi / 8 for i in range(16))], .012, s, True)
        griglia(8, 20, lambda u, v: (.55 + .22 * u, -.32 - .1 * u + .03 * math.sin(v * 14), .05 + 1.85 * v), mat(col, .32, coat=.4), .012)
    elif v in ('pellicola', 'alluminio', 'forno'):
        m = {'pellicola': mat('#dfeef2', .08, trans=.55, coat=.8), 'alluminio': acciaio('#d6d9de', .2, rilievo=[('rumore', 6, .25)]), 'forno': mat('#c9a06a', .75)}[v]
        L = 2.1; a = cil(.36, -L / 2, L / 2, m, .02); a.rotation_euler = (0, pi / 2, 0); a.location = (0, 0, .36)
        b = cil(.17, -L / 2 - .07, L / 2 + .07, mat(anima, .8), .015); b.rotation_euler = (0, pi / 2, 0); b.location = (0, 0, .36)
        c = cil(.12, -L / 2 - .08, L / 2 + .08, mat('#4a3826', .9), .01); c.rotation_euler = (0, pi / 2, 0); c.location = (0, 0, .36)
        q = loft([(z, .372, .372, 2) for z in (-.42, .42)], mat(fondo, .6)); q.rotation_euler = (0, pi / 2, 0); q.location = (0, 0, .36)
        # foglio che scende davanti
        f = griglia(20, 24, lambda u, w: ((u - .5) * L * .985, -.36 - .02 * math.sin(3 * w) - w ** 2 * .5 + .015 * math.sin(u * 9 + 4 * w) * w, .36 - .36 * min(1, w * 1.25) + .012 * math.sin(u * 13) * w), m, .008)
        # etichetta: gettone sulla fascetta
        e = loft([(z, .3, .3, 2) for z in (0, .02)], mat(fondo, .6))
        p = griglia(30, 16, lambda u, w: ((u - .5) * .78, -.385 * math.cos((w - .35) * 1.9), .36 + .385 * math.sin((w - .35) * 1.9)), mat(fondo, .6)); bpy.data.objects.remove(e)
        im = lab(sim, (-.39, .39, .36 + .385 * math.sin(-.35 * 1.9), .36 + .385 * math.sin(.65 * 1.9)), fascia, fondo, k=.9, **k); p.data.materials[0] = mat(fondo, .6, **im)
        spin(tutti(), rx=math.radians(14), rz=math.radians(-24))
    elif v in ('nastro', 'cerotto'):
        R, r, w = (1, .62, .5) if v == 'nastro' else (.85, .5, .75)
        g = mat(col, .25 if v == 'nastro' else .7, coat=.6 if v == 'nastro' else 0, trans=.0, rilievo=() if v == 'nastro' else [('onda', 9, .2)])
        a = riv([(-w / 2, r + .06), (-w / 2, R - .02), (-w / 2 + .02, R), (w / 2 - .02, R), (w / 2, R - .02), (w / 2, r + .06)], g, 3)
        h = cil(r + .05, -w, w, None); taglia(a, h)
        b = loft([(z, r + .06, r + .06, 2) for z in (-w / 2 - .01, w / 2 + .01)], mat(anima, .8)); h2 = cil(r, -w, w, mat(anima, .8), .01); taglia(b, h2)
        t = griglia(4, 10, lambda u, q: (R * 1.0 * math.sin(0) + .0 + q * .75, -R - .004 + .10 * q * q, (u - .5) * w), g, .012)
        spin([a, b, t, h, h2], rx=math.radians(62), rz=math.radians(0), ry=math.radians(-18))
FORME = dict(flacone=flacone, barattolo=barattolo, lattina=lattina, bottiglia=bottiglia, spruzzino=spruzzino, tubetto=tubetto, pacco=pacco, scatola=scatola_, vasetto=vasetto, sacchetto=sacchetto, rotolo=rotolo)
