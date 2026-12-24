"""Forme nuove approvate: cura della persona, bucato, pulizia e utilità. Non si lancia da solo."""
from motore import *
from contenitori import scuri, chiari, lab, CREMA, CARTA, TERRA, SCURO, ORO
from forme_nuove_cibo import rametto, rum

BIANCO = '#f5f2ea'
def plastica(c, r=.32, **k): return mat(c, r, coat=k.pop('coat', .35), **k)
def legno(c='#c9985c', c2='#a87440', st=(1, 1, .12)): return mat(c, .55, coat=.1, strati=[(c2, 'onda', 5, .5, 1, st), (chiari(c, .2), 'rumore', 3, .5, .8, st)])
def stoffa(c, c2=None, fine=60, **k): return mat(c, .9, sheen=.4, strati=[(c2 or chiari(c, .25), 'rumore', 5, .45, .75)], rilievo=[('dist', fine, .5), ('rumore', 3, .3)], **k)

# ---------- recipienti ----------
def busta_tappo(col='#8fb3a4', sim='Lotus', tappo=CREMA, **k):
    """ricarica: busta morbida che sta in piedi, con beccuccio"""
    m = mat(col, .3, metal=.08, coat=.5, rilievo=[('rumore', 2, .45)], **lab(sim, (-.52, .52, .24, 1.28), col, **k))
    o = loft(smooth([(0, .66, .3, 3), (.04, .74, .37, 3), (.5, .75, .37, 2.8), (1.1, .74, .28, 3), (1.6, .7, .12, 4), (1.8, .68, .03, 6)]), m, 160)
    for v in o.data.vertices: q = gradino(v.co.z, 1.2, 1.8); v.co.z -= q * .42 * gradino(v.co.x, .1, .68); v.co.z += q * .06 * (v.co.x < 0)
    s = loft([(z, .7, .022, 8) for z in (1.72, 1.92)], mat(scuri(col, .15), .3, coat=.4))
    for v in s.data.vertices: v.co.z -= .44 * gradino(v.co.x, .05, .7)
    w = plastica(tappo); a = cil(.12, 0, .22, w); b = ribs(.12, .5, .21, w); e = spin([a, b], ry=.62, loc=(.42, 0, 1.6))
def bomboletta(col='#7fa3bf', sim='Hibiscus', tappo=CREMA, v='alta', metallo=.35, **k):
    """v: alta, bassa (schiuma), snella (deodorante), grilletto (spray casa), nebulizza (senza tappo)"""
    R, H, zt = dict(alta=(.46, 1.72, 2.22), bassa=(.52, 1.5, 2.0), snella=(.4, 1.75, 2.25), grilletto=(.48, 1.62, 2.1), nebulizza=(.46, 1.85, 2.2))[v]
    A = acciaio('#d3d6da', .2); q = R * .86; lz = min(.62, H * .32); cz = H * .5 + .02
    riv([(0, R - .05), (.03, R + .01), (.08, R + .015), (.12, R - .005)], A); loft([(z, R, R, 2) for z in (.11, H)], mat(col, .28, metal=metallo, coat=.5, **lab(sim, (-q, q, cz - lz, cz + lz), col, **k)))
    riv([(H - .01, R), (H + .02, R + .015), (H + .05, R), (H + .12, R * .8), (H + .16, R * .62), (H + .17, .01)], A); w = plastica(tappo)
    if v in ('alta', 'bassa', 'snella'): riv([(H + .04, R * .93), (H + .07, R * .97), (zt - .1, R * .9), (zt - .02, R * .8), (zt, R * .55), (zt + .005, .01)], w)
    elif v == 'nebulizza': cil(.13, H + .12, H + .24, w); cil(.19, H + .2, H + .38, w, .05); n = cil(.035, 0, .05, mat(SCURO, .4), .01); n.rotation_euler = (pi / 2, 0, .5); n.location = (.1, -.15, H + .3)
    else:
        riv([(H + .04, R * .93), (H + .08, R * .96), (H + .2, R * .8), (H + .32, R * .55), (H + .34, .01)], w); loft(rnd(H + .28, H + .62, .3, .17, 3, .06), w); n = cil(.07, 0, .14, w, .02); n.rotation_euler = (0, -pi / 2, 0); n.location = (-.25, 0, H + .48)
        t = loft(smooth([(0, .06, .1, 3), (.2, .05, .09, 3, .06), (.4, .04, .08, 3, .02)]), mat(TERRA, .4)); t.rotation_euler = (pi, .35, 0); t.location = (-.3, 0, H + .42)
def stick(tipo='stick', col='#8fb3a4', sim='Leafy_green', tappo=None, **k):
    """tipo: rollon (sfera a vista), stick (panetto ovale), burrocacao (stilo girato fuori)"""
    t = tappo or chiari(col, .6)
    if tipo == 'rollon':
        loft([(0, .4, .34, 2.4), (.03, .46, .4, 2.4)] + smooth([(.06, .48, .42, 2.4), (.7, .42, .37, 2.3), (1.3, .5, .44, 2.2), (1.42, .47, .42, 2)]), plastica(col, **lab(sim, (-.36, .36, .22, 1.1), col, **k))); riv([(1.4, .43), (1.46, .44), (1.52, .42), (1.55, .39)], plastica(BIANCO)); sfera(.41, mat('#fbfaf5', .12, coat=1), (0, 0, 1.55))
        c = loft(smooth([(0, .5, .44, 2), (.04, .52, .46, 2), (.5, .5, .44, 2), (.66, .42, .36, 2), (.7, .2, .16, 2), (.705, .01, .01, 2)]), plastica(t)); c.rotation_euler = (0, .0, 0); c.location = (.98, -.25, 0)
    elif tipo == 'stick':
        loft([(0, .5, .27, 2.6), (.03, .55, .31, 2.6)] + smooth([(.06, .56, .32, 2.6), (1.25, .56, .32, 2.6), (1.28, .54, .3, 2.6)]), plastica(col, **lab(sim, (-.42, .42, .2, 1.12), col, **k))); loft([(1.27, .5, .27, 2.6), (1.4, .5, .27, 2.6)], plastica(BIANCO)); loft(smooth([(1.38, .47, .24, 2.6), (1.7, .47, .24, 2.6), (1.84, .42, .2, 2.5), (1.9, .28, .12, 2.4), (1.92, .01, .01, 2)]), mat('#f3f1ea', .5, sss=.4))
        ribs(-.0, .12, .3, plastica(t)); c = loft([(0, .53, .29, 2.6), (.03, .57, .33, 2.6)] + smooth([(.06, .58, .34, 2.6), (.55, .57, .33, 2.6), (.68, .5, .27, 2.6), (.72, .3, .15, 2.4), (.725, .01, .01, 2)]), plastica(t)); c.location = (1.2, -.2, 0)
    else:
        m = plastica(col, **lab(sim, (-.25, .25, .42, 1.12), col, **k)); a = [cil(.3, .22, 1.28, m), ribs(0, .22, .31, plastica(t)), cil(.265, 1.26, 1.4, plastica(BIANCO)), loft(smooth([(1.38, .235, .235, 2), (1.72, .235, .235, 2), (1.95, .16, .22, 2, -.06), (2.02, .06, .1, 2, -.1)]), mat('#f0c4b4', .35, coat=.4, sss=.5))]; b = [cil(.315, 0, 1.0, plastica(t), .07)]; spin(a, loc=(-.35, 0, 0)); spin(b, ry=.0, loc=(.42, -.12, 0))
def profumo(tipo='profumo'):
    if tipo == 'profumo':
        v_ = vetro('#fff6f0', .02); b = loft(rnd(0, 1.35, .82, .36, 5, .1), v_, 160); loft(rnd(.12, 1.05, .7, .25, 5, .08), mat('#e8a58f', .05, trans=.75)); cil(.17, 1.33, 1.5, acciaio('#d8b878', .2)); loft(rnd(1.48, 2.1, .33, .28, 6, .05), mat('#4a3430', .12, coat=1)); loft([(z, .345, .295, 6) for z in (1.5, 1.6)], acciaio('#d8b878', .2)); im = lab('Tulip', (-.4, .4, .2, 1.0), '#c9a06a'); sagoma(rettangolo(.8, .8, .05, cz=.6), .02, mat(CARTA, .5, **im), .005).location.y = -.375; tubo([(.0, -.05, 1.2), (.02, 0, .6), (.05, 0, .15)], .02, vetro())
    else:
        loft([(0, .56, .56, 2), (.03, .64, .64, 2)] + smooth([(.06, .66, .66, 2), (1.3, .66, .66, 2), (1.48, .5, .5, 2), (1.52, .24, .24, 2), (1.6, .22, .22, 2)]), vetro('#eef6fa', .02)); riv([(.1, .55), (.14, .6), (1.18, .6), (1.2, .58)], mat('#7fb0cc', .05, trans=.7)); loft([(z, .675, .675, 2) for z in (.3, 1.1)], mat(CARTA, .6, **lab('Tangerine', (-.4, .4, .3, 1.1), '#4f7f9c'))); ribs(1.56, 2.1, .34, acciaio('#c8ccd2', .2), k=40)
def contagocce(col='#8a4f1f', sim='Droplet', tappo=SCURO, trans=.0, bulbo=None, v='tonda', **k):
    P = dict(tonda=[(0, .46), (.04, .55), (.1, .57), (1.02, .57), (1.2, .46), (1.3, .24), (1.36, .22), (1.44, .22)], snella=[(0, .36), (.04, .43), (.1, .45), (1.2, .45), (1.36, .36), (1.44, .2), (1.5, .19), (1.56, .19)])[v]; H = P[-1][0]; W = P[3][1]
    riv(P, vetro(col, .04) if trans else mat(col, .06, coat=1)); 
    if trans: riv([(.06, W - .1), (.1, W - .05), (.95, W - .05), (.96, W - .06)], mat(trans, .1, coat=.5))
    q = W * .84; loft([(z, W + .012, W + .012, 2) for z in (.16, .16 + 2 * q)], mat(CARTA, .6, **lab(sim, (-q, q, .16, .16 + 2 * q), trans or col, **k))); ribs(H - .08, H + .24, .27, plastica(tappo) if tappo not in (ORO,) else acciaio(ORO)); riv([(H + .22, .17), (H + .28, .18), (H + .6, .165), (H + .72, .1), (H + .74, .01)], mat(bulbo or '#e6dccb', .5))
def salviette(col='#8fb9c9', sim='Droplet', base=None, v='', **k):
    """pacchetto morbido con sportellino e salvietta che esce"""
    m = mat(col, .32, coat=.45, rilievo=[('rumore', 2.2, .4)], **lab(sim, (-.8, .8, -.5, .28), col, k=.95, **k)) ; W, D = 1.25, .75
    q = lambda e, a: math.copysign(abs(a) ** e, a)
    pts = rettangolo(2 * W, 2 * D, .16); o = sagoma(pts, .62, m, .2); gonfia(o, .03, 2, 1); O = [o]; f = mat(scuri(col, .12), .32, coat=.4)
    for s in (-1, 1):
        for i in range(5): O.append(scatola(.022, .05, 1.46, f, .008, 2, (s * (W + .015 + i * .028), 0, -.73)))
        O.append(scatola(.15, .025, 1.44, f, .008, 2, (s * (W + .07), 0, -.72)))
    l = sagoma([(x, z + .43) for x, z in rettangolo(1.25, .5, .16)], .07, plastica(base or CREMA), .03); l.location.y = -.35; O.append(l)
    s = sagoma([(x, z + .43) for x, z in rettangolo(.95, .22, .1)], .03, mat(scuri(base or CREMA, .35), .5), .01); s.location.y = -.392; O.append(s)
    g = griglia(26, 20, lambda u, w: ((u - .5) * (.72 + .3 * w) + .05 * math.sin(w * 5), -.36 - .5 * w * (1 - .3 * w) + .06 * math.sin(u * 13) * w, .42 + .35 * w + .06 * math.sin(u * 7 + 1) * w), mat('#fdfcf8', .9, rilievo=[('dist', 22, .4)]), .015); O.append(g)
    e = spin(O); e.rotation_euler = (math.radians(-48), 0, 0); gira(rz=-14, rx=6)
def applicatore(tipo='mascara', col='#2f2b30', c2=ORO, dentro=None):
    """mascara, eyeliner, correttore, lucidalabbra: flaconcino e tappo con lo scovolino accanto"""
    A = acciaio(c2, .22); tr = tipo in ('correttore', 'lucidalabbra'); O = []
    if tr: O += [cil(.24, 0, 1.15, vetro('#ffffff', .03), .05), cil(.195, .06, 1.08, mat(dentro, .35, coat=.5, sss=.2), .04), cil(.15, 1.13, 1.28, vetro())]
    else: O += [cil(.24, 0, 1.2, mat(col, .15, coat=1), .06), cil(.245, 1.08, 1.17, A, .01), cil(.15, 1.18, 1.32, A)]
    spin(O, ry=-.32, loc=(-.55, .1, 0)); q = [cil(.24, 0, .95, mat(col, .15, coat=1), .06), cil(.245, .02, .1, A, .01)]; b = mat('#1b191c', .5)
    q.append(tubo([(0, 0, 0), (0, 0, -.55)], .035, acciaio('#cfd2d6') if not tr else vetro('#fbf7ee'), stondato=False))
    if tipo == 'mascara':
        q.append(cil(.03, -1.15, -.5, b, .01))
        for i in range(26):
            z = -.52 - .62 * i / 25; r = .12 * math.sin(pi * (.14 + .8 * i / 25)) ** .6
            for k in range(14): a = k * 2 * pi / 14 + i * .35; q.append(tubo([(0, 0, z), (r * math.cos(a), r * math.sin(a), z)], .0085, b, ris=4, lisc=2, stondato=False))
    elif tipo == 'eyeliner': q.append(riv([(-1.05, .004), (-.9, .03), (-.7, .05), (-.52, .045)], b))
    else: s = loft(smooth([(-.98, .02, .02, 2), (-.95, .06, .05, 2), (-.75, .1, .07, 2), (-.52, .06, .05, 2)]), mat(dentro, .6, sheen=.4)); q.append(s)
    spin(q, ry=.42, loc=(.42, -.25, 1.2))
def portacipria(tipo='cipria'):
    n = {'cipria': '#3a3236', 'fard': '#c98f86', 'ombretto': '#4a4650'}[tipo]; m = mat(n, .16, coat=1, metal=.1); A = acciaio(ORO, .22)
    if tipo == 'ombretto':
        b = sagoma(rettangolo(2.3, 1.05, .12), .2, m, .05); O = [b]
        for i, c in enumerate(('#d9b48c', '#b5796a', '#7a4f52', '#5d6b7a')): p = sagoma(rettangolo(.46, .72, .05, cx=-.8 + .535 * i), .06, mat(c, .6, sheen=.3, metal=.15 * (i % 2), rilievo=[('dist', 30, .1)]), .02); p.location.y = -.1; O.append(p)
        spin(O, rx=-.95, loc=(0, -.35, .35)); s = sagoma(rettangolo(2.3, 1.05, .12), .14, m, .05); t = sagoma(rettangolo(2.08, .85, .06), .03, mat('#dfe8ee', .02, metal=1), .01); t.location.y = -.075; spin([s, t], rx=-.12 + .3, loc=(0, .22, 1.18)); return
    b = sagoma(cerchio(.95, 90), .22, m, .06); g = sagoma(cerchio(.86, 90), .05, A, .015); g.location.y = -.1; c = '#e2b796' if tipo == 'cipria' else '#d9736a'; p = sagoma(cerchio(.8, 90), .06, mat(c, .75, sheen=.3, rilievo=[('onda', 6, .12, (1, 1, 1)), ('dist', 40, .1)]), .02); p.location.y = -.12; spin([b, g, p], rx=-.98, loc=(0, -.42, .5)); s = sagoma(cerchio(.95, 90), .13, m, .05); t = sagoma(cerchio(.8, 90), .03, mat('#dfe8ee', .02, metal=1), .01); t.location.y = -.07; spin([s, t], rx=.2, loc=(0, .32, 1.55))
    if tipo == 'cipria': d = [loft(rnd(0, .2, .52, .52, 2, .09), stoffa('#f3dccb', fine=30)), sagoma(rettangolo(.75, .1, .04), .02, mat('#c98f7a', .5), .008)]; d[1].rotation_euler.x = -pi / 2; d[1].location.z = .21; spin(d, rx=.55, loc=(.35, -.95, .72), rz=.3)
    else:
        P = [riv([(0, .04), (.05, .09), (.6, .075), (.75, .1)], legno('#5a3a2e', '#3f2720')), riv([(.72, .11), (.98, .14)], A), riv([(.96, .14), (1.2, .27), (1.45, .25), (1.58, .1), (1.6, .01)], mat('#caa58c', .9, sheen=.6, strati=[('#e8c8b0', 'Z', 0, 1.2, 1.6)], rilievo=[('rumore', 16, .6, (1, 1, .1))]))]; spin(P, ry=1.15, rx=.0, loc=(-.75, -1.0, .55))

# ---------- cura della persona ----------
def sfera_bagno():
    def una(c1, c2, loc, r):
        o = sfera(r, mat(c1, .85, strati=[(c2, 'rumore', 1.4, .47, .55), ('#fdf6ee', 'rumore', 9, .62, .72)], rilievo=[('rumore', 14, .5), ('rumore', 5, .3)]), loc, n=6)
        for v in o.data.vertices: v.co *= 1 - .025 * math.exp(-(v.co.z / .03) ** 2)
        o.rotation_euler = (.3, .35, 0)
    una('#d99ab0', '#f2dce2', (-.5, .2, .72), .78); una('#8fb8c4', '#e6f0ee', (.72, -.15, .6), .64); una('#d9c27a', '#f6ecc8', (.0, -.75, .38), .42)
def spazzola():
    p = legno('#b98452', '#94623a'); sh = [(-.0, 1.15), (.38, 1.02), (.5, .55), (.42, .05), (.2, -.25), (.13, -.55), (.12, -1.0), (0, -1.12), (-.12, -1.0), (-.13, -.55), (-.2, -.25), (-.42, .05), (-.5, .55), (-.38, 1.02)]; o = sagoma(sh, .22, p, .09, morbida=True); g = sagoma([(x * .78, (z - .5) * .8 + .5) for x, z in cerchio(.47, 40, 0, .52, .62)], .1, mat('#3a3330', .5), .04); g.location.y = -.13; O = [o, g]; b = mat('#2a2523', .5); k = sfera(.028, mat('#e6dccb', .4), n=2); k.hide_render = True; k['attrezzo'] = 1
    for i in range(-3, 4):
        for j in range(-5, 6):
            x, z = i * .1 + (.05 if j % 2 else 0), .52 + j * .088
            if (x / .33) ** 2 + ((z - .52) / .46) ** 2 < 1: O.append(tubo([(x, -.15, z), (x * 1.12, -.42, z + (z - .52) * .1)], .012, b, ris=4, stondato=False)); c = copia(k, (x * 1.12, -.42, z + (z - .52) * .1)); c.hide_render = False; del c['attrezzo']; O.append(c)
    e = spin(O); e.rotation_euler = (-.3, math.radians(34), .45)
def fascia(tipo='elastici'):
    if tipo == 'elastici':
        for c, x, y, z, r in (('#a4543a', -.5, .3, .75, .55), ('#4f6f8a', .5, .2, .85, .5), ('#d9b36a', .05, -.25, .38, .52), ('#7f9a72', .85, -.3, .22, .42), ('#2e2a2c', -.85, -.35, .2, .44)):
            m = mat(c, .75, sheen=.4, rilievo=[('onda', 10, .5, (1, 1, 1))]); t = tubo([(r * math.cos(a), .03 * math.sin(3 * a), r * math.sin(a)) for a in (i * pi / 8 for i in range(16))], .075, m, True, 14); t.location = (x, y, z); t.rotation_euler = (-.9 + .5 * (y > 0), .2 * x, x * .4); k = tubo([(-.06, 0, r), (.06, 0, r)], .088, acciaio(ORO)); k.location = t.location; k.rotation_euler = t.rotation_euler
        return
    m = stoffa('#c98f8f', '#dcb0ac', 40)
    def f(u, v): a = 2 * pi * u; w = (.32 + .1 * math.cos(a + pi / 2) ** 2) * (1 - .5 * math.exp(-((a - 1.5 * pi) / .16) ** 2)); s = (v - .5) * 2; r = 1 + .06 * (1 - s * s) + .025 * math.sin(a * 9 + s * 3); return (r * math.cos(a), r * .8 * math.sin(a), w * s + .015 * math.sin(a * 13))
    griglia(160, 20, f, m, .05); n = loft(smooth([(-.36, .13, .1, 2.4), (-.2, .2, .13, 2.4), (0, .17, .15, 2.4), (.2, .2, .13, 2.4), (.36, .13, .1, 2.4)]), m); n.location = (0, -.84, 0)
    for s in (-1, 1): b = griglia(30, 20, lambda u, v, s=s: (s * (.05 + u * .75), -.88 - .16 * math.sin(u * pi) * (1 - .6 * abs(v - .5)), (v - .5) * (.18 + .75 * math.sin(u * pi * .62) ** .8) + .03 * math.sin(v * 16) * (1 - u)), m, .05)
    gira(rx=22)
def molletta_capelli():
    """pinza a pettine"""
    m = mat('#8a5230', .18, coat=1, strati=[('#c98a44', 'rumore', 1.4, .48, .62), ('#4a2a1c', 'rumore', 2, .56, .68)])
    for s in (-1, 1):
        for i in range(7):
            x = -.9 + i * .3; tubo([(x, s * .1, 1.15), (x, s * .52, .95), (x * 1.02, s * .62, .5), (x * 1.0, s * .3, .08), (x * .98, -s * .05, -.08)], [.07, .075, .07, .055, .035], m)
        def f(u, v, s=s): x = (u - .5) * 2.05; a = v * 1.6; return (x, s * (.08 + .5 * math.sin(a)), .74 + .46 * math.cos(a) - .0)
        griglia(30, 16, f, m, .1); sagoma(rettangolo(.62, .62, .14), .1, m, .045).location = (0, s * .24, 1.42); 
    for i in range(7): tubo([(-.32 + i * .1 + .1 * k / 8, .1 * math.cos(k * pi / 4), 1.16 + .1 * math.sin(k * pi / 4)) for k in range(9)], .02, acciaio(), ris=6)
    gira(rx=10, rz=-28)
def forcina():
    m = mat('#2c2826', .25, metal=.6, coat=.6)
    def una(x, y, ry, s=1, c=m): p = [(-.13, 0, 0), (-.14, 0, .5), (-.1, 0, .8), (-.17, 0, 1.0), (-.1, 0, 1.2), (-.16, 0, 1.4), (-.14, 0, 1.85), (0, 0, 2.03), (.14, 0, 1.85), (.13, 0, 1.2), (.11, 0, .6), (.15, 0, .08)]; t = tubo(p, .035, c); k = [sfera(.052, c, (-.13, 0, 0), n=3), sfera(.052, c, (.15, 0, .06), n=3)]; spin([t] + k, ry=ry, loc=(x, y, 0), sc=s)
    una(-.75, .1, -.12); una(.0, -.1, .08); una(.6, -.3, .32, 1, mat('#8a5a38', .25, metal=.6, coat=.6)); 
def cuffia():
    m = mat('#a9cdd6', .25, coat=.6, trans=.12, sss=.2, strati=[('#d3e6ea', 'rumore', 2.5, .5, .75)], rilievo=[('rumore', 2.5, .3)])
    def f(u, v):
        a = 2 * pi * u; t = v * pi / 2; pl = .05 * math.cos(a * 22) * (1 - v) ** 1.2 + .02 * math.cos(a * 11 + 1) * (1 - v); r = 1.05 * math.cos(t) ** .62 + pl; return (r * math.cos(a), r * .95 * math.sin(a), .3 + 1.05 * math.sin(t))
    griglia(264, 40, f, m, .02)
    def g(u, v): a = 2 * pi * u; r = .98 + .24 * (1 - v) + .055 * math.cos(a * 30) * (1 - v); return (r * math.cos(a), r * .95 * math.sin(a), .31 - .2 * (1 - v) + .04 * math.cos(a * 30 + 1) * (1 - v))
    griglia(360, 8, g, m, .02); tubo([(1.02 * math.cos(a), .97 * math.sin(a), .31) for a in (i * pi / 12 for i in range(24))], .035, plastica('#6f9fb0'), True)
    random.seed(3)
    for i in range(40):
        a, t = random.uniform(-pi, 0), random.uniform(.12, 1.35); r = 1.05 * math.cos(t) ** .62 + .03; d = sfera(.05, plastica(random.choice(['#fdfbf6', '#e6b9b0', '#5f93a5'])), (r * math.cos(a), r * .95 * math.sin(a), .3 + 1.06 * math.sin(t)), (1, 1, 1), 3); d.scale = (1, .5, 1)
    gira(rx=14, ry=-8)
def testina():
    def una(x, y, ry, c):
        w = plastica('#fbfaf6', .28); O = [loft(smooth([(0, .17, .17, 2), (.05, .2, .2, 2), (.5, .19, .19, 2), (.9, .11, .11, 2), (1.5, .085, .085, 2)]), w), loft([(z, .205, .205, 2) for z in (.14, .24)], plastica(c)), riv([(1.42, .12), (1.45, .26), (1.52, .29), (1.68, .29), (1.72, .24)], w)]; O[2].rotation_euler = (pi / 2, 0, 0); O[2].location = (0, 1.42, 1.72); random.seed(1)
        for R, n, cc in ((.05, 5, c), (.11, 11, '#fdfcf8'), (.17, 17, c), (.225, 22, '#fdfcf8')):
            bm = mat(cc, .5)
            for i in range(n): a = 2 * pi * i / n; O.append(tubo([(R * math.cos(a), -.26, 1.72 + R * math.sin(a)), (R * 1.08 * math.cos(a), -.62, 1.72 + R * 1.08 * math.sin(a))], .024, bm, ris=5, stondato=False))
        spin(O, ry=ry, rz=.55, loc=(x, y, 0))
    una(-.5, .15, -.08, '#5f93b8'); una(.45, -.1, .12, '#a4543a')
def filo_interdentale():
    m = plastica('#7fb5ae', .28, **lab('Tooth', (-.42, .42, .18, 1.02), '#4f8f86')); o = sagoma([(x, z + .75) for x, z in rettangolo(1.35, 1.5, .42, 14)], .5, m, .14); w = plastica('#fbfaf6'); l = sagoma([(x, z + 1.62) for x, z in rettangolo(1.2, .3, .12)], .46, w, .08); spin([l], rx=-.0, loc=(0, .02, .12)); scatola(.16, .1, .05, acciaio(), .01, 2, (.2, 0, 1.49)); f = mat('#fdfdfb', .5); tubo([(.2, 0, 1.55), (.35, -.12, 1.62), (.78, -.25, 1.7), (1.0, -.3, 1.35), (.85, -.32, .9), (1.02, -.34, .45), (.92, -.38, .12)], .025, f); gira(rz=-20, rx=6)
def scovolino():
    def uno(c, loc, ry):
        O = [loft(smooth([(0, .1, .07, 2.6), (.05, .15, .09, 2.6), (.6, .13, .08, 2.6), (.95, .08, .07, 2.2), (1.1, .05, .05, 2)]), plastica(c)), tubo([(0, 0, 1.05), (0, 0, 1.95)], .014, acciaio(), ris=6)]; w = mat('#fdfcf8', .6)
        for i in range(34):
            z = 1.24 + .68 * i / 33; r = .15 * (1 - .45 * i / 33)
            for k in range(9): a = k * 2 * pi / 9 + i * .5; O.append(tubo([(0, 0, z), (r * math.cos(a), r * math.sin(a), z + .01)], .0075, w, ris=4, lisc=2, stondato=False))
        for z in (.2, .32, .44): O.append(loft([(q, .152 - .01 * z, .093, 2.6) for q in (z, z + .04)], plastica(scuri(c, .15))))
        spin(O, ry=ry, loc=loc)
    uno('#7fa35f', (-.55, .1, 0), -.12); uno('#d98a4a', (0, -.05, 0), .1); uno('#5f93b8', (.5, -.2, 0), .32)
def pulisci_lingua():
    m = plastica('#6fa79c', .28); O = [loft(smooth([(-1.15, .1, .06, 2.4), (-1.05, .17, .09, 2.4), (-.4, .14, .08, 2.4), (-.05, .1, .07, 2.4), (.12, .13, .06, 2.2), (.2, .2, .05, 2)]), m)]; A = acciaio('#d3d6da', .16)
    O.append(tubo([(-.14, 0, .15), (-.42, 0, .5), (-.44, 0, .85), (-.25, 0, 1.12), (0, 0, 1.2), (.25, 0, 1.12), (.44, 0, .85), (.42, 0, .5), (.14, 0, .15)], .075, m)); O.append(tubo([(-.4, -.05, .62), (-.38, -.13, .88), (-.2, -.16, 1.08), (0, -.17, 1.13), (.2, -.16, 1.08), (.38, -.13, .88), (.4, -.05, .62)], .035, A))
    for z in (-.95, -.85, -.75, -.65): O.append(loft([(q, .165, .092, 2.4) for q in (z, z + .035)], plastica(scuri('#6fa79c', .2))))
    e = spin(O); e.rotation_euler = (-.2, math.radians(38), .5)
def custodia():
    c = '#7f9fc0'; m = mat(chiari(c, .4), .05, trans=.92, coat=.6); m2 = plastica(c, .3); O = [loft([(-1.35, .14, .12, 3), (-1.3, .2, .17, 3)] + smooth([(-1.25, .22, .19, 3), (.1, .22, .19, 3)]), m2), loft(smooth([(.08, .24, .21, 3), (1.0, .24, .21, 3), (1.25, .22, .19, 3), (1.33, .12, .1, 3), (1.34, .01, .01, 3)]), m), loft([(z, .25, .22, 3) for z in (.04, .14)], plastica(scuri(c, .2)))]
    w = plastica('#fbfaf6'); O.append(loft(smooth([(-1.2, .06, .05, 2.4), (.6, .06, .045, 2.4), (.7, .09, .05, 2.6), (1.15, .09, .05, 2.6), (1.2, .04, .03, 2)]), w))
    for i in range(7):
        for j in range(3): O.append(cil(.022, 0, .11, mat(('#d98a6a', '#fdfcf8')[i % 2], .5), .005)); O[-1].rotation_euler.x = pi / 2; O[-1].location = (-.05 + j * .05, -.04, .74 + i * .06)
    for i in range(4): O.append(loft([(z, .232, .2, 3) for z in (-1.05 + i * .1, -1.01 + i * .1)], plastica(scuri(c, .15))))
    e = spin(O); e.rotation_euler = (-.1, math.radians(42), .3)
def dischetti():
    m = mat('#fcfaf4', .95, sss=.2, rilievo=[('rumore', 9, .5), ('dist', 26, .25)])
    random.seed(4)
    for i in range(9): o = cil(.72 + random.uniform(-.015, .015), 0, .125, m, .06); o.location = (random.uniform(-.05, .05) - .35, random.uniform(-.04, .04) + .2, i * .118); gonfia(o, .03, 2.5, i)
    d = sagoma(cerchio(.72, 80), .15, m, .07); gonfia(d, .03, 2.5, 3); r = [sagoma(cerchio(q, 60), .02, mat('#eee9dd', .95), .008, [cerchio(q - .03, 60)]) for q in (.6, .42)]
    for x in r: x.location.y = -.078
    e = spin([d] + r); e.rotation_euler = (-.28, 0, -.25); e.location = (.68, -.62, .68)
def lametta():
    W, H = 2.1, 1.15; fori = [[(-.72, -.07), (.72, -.07), (.72, .07), (-.72, .07)], cerchio(.17, 30, 0), [(-.86, -.2), (-.78, -.2), (-.78, .2), (-.86, .2)], [(.78, -.2), (.86, -.2), (.86, .2), (.78, .2)]]
    fo = [[(-.74, -.06), (-.2, -.06), (-.14, -.16), (.14, -.16), (.2, -.06), (.74, -.06), (.74, -.17), (.86, -.17), (.86, .17), (.74, .17), (.74, .06), (.2, .06), (.14, .16), (-.14, .16), (-.2, .06), (-.74, .06), (-.74, .17), (-.86, .17), (-.86, -.17), (-.74, -.17)]]
    c = [(-.95, H / 2), (-.95, .38), (-1.05, .38), (-1.05, -.38), (-.95, -.38), (-.95, -H / 2), (.95, -H / 2), (.95, -.38), (1.05, -.38), (1.05, .38), (.95, .38), (.95, H / 2)]
    def una(loc, ry, col): m = acciaio(col, .22, strati=[('#eef1f3', 'Z', 0, .43, .45), ('#eef1f3', 'Z', 0, -.43, -.45)]); o = sagoma(c, .03, m, .008, fo); e = spin([o]); e.rotation_euler = (-.2, ry, .15); e.location = loc
    una((-.12, .25, .55), -.5, '#9aa1a8'); una((.12, -.1, -.1), .32, '#b4bac0')
def pennello_barba():
    riv([(0, .3), (.03, .4), (.12, .44), (.3, .4), (.5, .24), (.62, .22), (.8, .34), (.92, .38), (1.0, .36)], mat('#4a2f22', .18, coat=1, strati=[('#7a4c30', 'onda', 2.4, .45, 1, (1, 1, .3))])); riv([(.95, .35), (.98, .37), (1.14, .37), (1.17, .35)], acciaio(ORO)); random.seed(3)
    riv([(1.12, .32), (1.4, .42), (1.75, .52), (1.98, .46), (2.12, .28), (2.16, .01)], mat('#6d5a4c', .9, strati=[('#2f2622', 'Z', 0, 1.62, 1.75), ('#efe6d6', 'Z', 0, 1.86, 1.95)]))
    M = [mat('#b8a68f', .8, strati=[('#3a2f2a', 'Z', 0, 1.62, 1.74), ('#f3ebdc', 'Z', 0, 1.84, 1.94)]), mat('#a3907a', .8, strati=[('#2c2420', 'Z', 0, 1.6, 1.74), ('#e8dcc8', 'Z', 0, 1.86, 1.96)])]
    for i in range(420):
        a = random.uniform(0, 2 * pi); q = math.sqrt(random.uniform(.25, 1)); r0, r1, r2 = .31 * q, .44 * q, .56 * q; H = 2.2 - .28 * q * q; tubo([(r0 * math.cos(a), r0 * math.sin(a), 1.12), (r1 * math.cos(a), r1 * math.sin(a), 1.5), (r2 * math.cos(a), r2 * math.sin(a), H)], [.02, .018, .006], M[i % 2], ris=4, lisc=5)
def cotton_fioc():
    random.seed(5); s = mat('#7fb0c4', .4); w = mat('#fdfcf7', .95, sss=.2, rilievo=[('rumore', 12, .5)])
    for i in range(9):
        a = (i - 4) * .2; y = .1 * (i % 3); O = [tubo([(0, 0, -.05), (0, 0, 2.0)], .035, s, stondato=False)]
        for z, d in ((-.02, 1), (1.98, -1)): o = sfera(1, w, (0, 0, z), (.1, .1, .2), 4); gonfia(o, .15, 2, i); O.append(o)
        spin(O, ry=a, loc=(a * .15, y, 0))
    tubo([(.17 * math.cos(a), .1 + .2 * math.sin(a), .72) for a in (i * pi / 6 for i in range(12))], .035, mat(TERRA, .6), True)
def batuffolo():
    random.seed(4); m = mat('#fdfcf8', 1, sss=.35, raggio=.2, rilievo=[('rumore', 8, .6), ('rumore', 22, .3)])
    for x, y, z, r in ((-.72, .15, .55, .62), (.68, .2, .55, .6), (-.05, -.45, .5, .6), (.02, .25, 1.2, .62)):
        o = sfera(r, m, (x, y, z), (1.1, 1, .92), 6); 
        for v in o.data.vertices: p = v.co; q = 1 + .22 * abs(noise.noise(p * 2.6 / r * .7 + Vector((x * 9, 3, 1)))) + .1 * noise.noise(p * 7) + .05 * noise.noise(p * 16); v.co = p * q
def assorbente(tipo='giorno'):
    L, W, ali, c, c2 = dict(giorno=(1.05, .34, 1, '#fcfaf5', '#d9a7b4'), notte=(1.3, .38, 1, '#f3f2f8', '#6f7fae'), slip=(.85, .33, 0, '#fdfbf4', '#a9c69a'), incontinenza=(1.2, .52, 0, '#f6faf9', '#6fa79c'))[tipo]
    m = mat(c, .85, sss=.2, rilievo=[('dist', 18, .35)]); pt = [(W * (1 + .28 * (abs(math.sin(t)) ** 3)) * math.copysign(abs(math.cos(t)) ** .5, math.cos(t)), L * math.sin(t)) for t in (2 * pi * i / 80 for i in range(80))]
    if tipo == 'notte': pt = [(x * (1 + .28 * gradino(-z, .2, 1.1)), z) for x, z in pt]
    def uno():
        O = [sagoma(pt, .12 if tipo != 'incontinenza' else .26, m, .05)]; yy = .065 if tipo != 'incontinenza' else .135
        if ali: a = sagoma([(-W * 1.9, .26), (-W, .4), (W, .4), (W * 1.9, .26), (W * 1.9, -.26), (W, -.4), (-W, -.4), (-W * 1.9, -.26)], .05, mat(chiari(c2, .55), .7), .02, morbida=True); a.location.y = .02; O.append(a)
        k = sagoma([(x * .72, z * .86) for x, z in pt], .03, mat(c2, .8), .01, [[(x * .72 - .035 * (1 if x > 0 else -1), z * .86 - .035 * (1 if z > 0 else -1)) for x, z in pt]]); k.location.y = -yy; O.append(k)
        for i in range(-2, 3): s = sfera(.045, mat(c2, .8), (0, -yy, i * L * .26), (1, .35, 1.4), 3); O.append(s)
        return O
    e = spin(uno()); e.rotation_euler = (-.3, math.radians(24), .3)
    if tipo in ('slip', 'giorno'): e2 = spin(uno()); e2.rotation_euler = (-.3, math.radians(-14), .1); e2.location = (-.75, .4, .1)
def luna(r): return sagoma([(r * math.cos(a), r * math.sin(a)) for a in (pi / 3 + i * (4 * pi / 3) / 30 for i in range(31))] + [(-.0 + r * .5 + r * .87 * math.cos(a), r * .87 * math.sin(a)) for a in (4.2 - i * 2.1 / 30 for i in range(31))], .08, mat('#d9b36a', .4), .02)
def tampone():
    w = mat('#fcfaf5', .9, sss=.2, rilievo=[('rumore', 9, .4)]); f = mat('#7fa3c4', .7)
    def uno(loc, ry, i):
        o = loft(smooth([(0, .14, .14, 2), (.03, .2, .2, 2), (.1, .23, .23, 2), (.95, .23, .23, 2), (1.15, .19, .19, 2), (1.25, .08, .08, 2), (1.26, .01, .01, 2)]), w)
        for v in o.data.vertices: t = math.atan2(v.co.y, v.co.x); q = 1 - .09 * abs(math.cos(t * 4)) ** 6 * (v.co.z > .08); v.co.x *= q; v.co.y *= q
        c = tubo([(0, 0, .02), (.03, 0, -.25), (.2, -.05, -.5), (.12, -.1, -.8), (.32, -.12, -1.0)], .028, f); spin([o, c], ry=ry, loc=loc)
    uno((-.5, .1, .95), -.3, 0); uno((.45, -.1, 1.0), .22, 1)
def coppetta():
    m = mat('#c9707e', .2, trans=.35, coat=.7, sss=.4, raggio=.2); R = [(.0, .05), (.05, .07), (.3, .055), (.36, .1), (.5, .3), (.8, .52), (1.15, .66), (1.5, .7), (1.56, .74), (1.64, .74), (1.68, .7), (1.64, .66), (1.5, .64), (1.15, .6), (.8, .46), (.55, .24), (.5, .01)]
    S = []; P = [R[0]] + R + [R[-1]]
    for i in range(1, len(P) - 2):
        for k in range(8): t = k / 8; q = [.5 * (2 * P[i][d] + (P[i + 1][d] - P[i - 1][d]) * t + (2 * P[i - 1][d] - 5 * P[i][d] + 4 * P[i + 1][d] - P[i + 2][d]) * t * t + (3 * P[i][d] - P[i - 1][d] - 3 * P[i + 1][d] + P[i + 2][d]) * t ** 3) for d in (0, 1)]; S.append((q[0], max(.01, q[1]), max(.01, q[1]), 2))
    loft(S, m); [tubo([((.71 - .0) * math.cos(a), .71 * math.sin(a), z) for a in (i * pi / 8 for i in range(16))], .018, m, True) for z in (1.36, 1.44)]; gira(rx=16, ry=12)
def matita_trucco():
    def una(c, p, loc, ry, tap=True):
        O = [cil(.13, 0, 1.6, mat(c, .2, coat=.8), .02, 6 * 8), riv([(1.6, .13), (1.62, .128), (1.95, .05)], legno('#dcb881', '#c49a5f'), 3), riv([(1.94, .052), (2.1, .012), (2.11, .001)], mat(p, .5), 3), cil(.133, .08, .2, acciaio(ORO), .01)]; spin(O, ry=ry, loc=loc)
    una('#33404f', '#22262c', (-.45, .1, 0), .5); una('#6d4632', '#4a2d20', (-.05, -.2, .0), .62) ; t = [cil(.15, 0, .7, mat('#33404f', .2, coat=.8), .05), cil(.153, .05, .14, acciaio(ORO), .01)]; spin(t, ry=-1.0, rz=.2, loc=(1.3, -.6, .05))
def lima():
    def una(c, c2, loc, ry): m = mat(c, .95, strati=[(c2, 'dist', 45, .3, .6)], rilievo=[('dist', 45, .8)]); a = sagoma(rettangolo(.42, 2.4, .2, 12), .05, m, .015); b = sagoma(rettangolo(.4, 2.36, .19, 12), .1, mat('#fbf6ea', .7), .01); b.location.y = .06; e = spin([a, b]); e.rotation_euler = (-.1, ry, .3); e.location = loc
    una('#c77f86', '#e2a8aa', (-.2, .15, 0), .75); una('#5f7f92', '#8fa9b8', (.25, -.25, -.05), .38)
def tagliaunghie():
    A = acciaio('#c6cad0', .16)
    def lama(s): return griglia(60, 12, lambda u, v: ((u - .5) * 2.3, (v - .5) * (.5 - .12 * (1 - u)), s * (.05 + .26 * gradino(u, .35, .95) - .22 * gradino(u, .93, 1.0) + .03 * math.sin(u * 3))), A, .05)
    O = [lama(1), lama(-1)]; l = sagoma([(-1.2, 0), (-1.0, .16), (.2, .17), (.75, .12), (.8, 0), (.75, -.12), (.2, -.17), (-1.0, -.16)], .06, acciaio('#aeb4bb', .2), .025, morbida=True); 
    for v in l.data.vertices: v.co.y += 0
    l.rotation_euler = (-pi / 2, 0, 0); e = spin([l], ry=.2, loc=(-.02, 0, .52)); O.append(e); O.append(cil(.07, -.4, .55, A, .02, cx=.62)); O.append(cil(.12, .46, .53, A, .02, cx=.62)); k = tubo([(.16 * math.cos(a) - 1.12 - .15, .16 * math.sin(a), 0) for a in (i * pi / 6 for i in range(12))], .025, A, True); O.append(k)
    e = spin(O); e.rotation_euler = (math.radians(38), math.radians(-32), math.radians(18))
def pinzette():
    A = mat('#b9756a', .22, metal=.75, coat=.5); T = acciaio('#d3d6da', .15)
    for s in (-1, 1):
        o = griglia(8, 70, lambda u, v, s=s: (s * (.04 + .26 * math.sin(v * pi * .92) ** .9 + .0), (u - .5) * (.34 - .22 * v), 2.2 * (1 - v)), A, .05); p = griglia(4, 14, lambda u, v, s=s: (s * (.04 + .26 * math.sin((.86 + v * .14) * pi * .92) ** .9 + .006), (u - .5) * (.36 - .22 * (.86 + v * .14)), 2.2 * (1 - (.86 + v * .14)) ), T, .06)
    loft(rnd(2.05, 2.28, .075, .19, 3, .03), A); e = gira(rx=0); e.rotation_euler = (0, math.radians(35), math.radians(38))
def mascherina():
    m = mat('#9cc3d6', .85, rilievo=[('dist', 34, .25)]); b = mat('#f7f7f3', .8)
    def f(u, v):
        x = (u - .5) * 2; z = (v - .5) * 2; pl = .03 * ((v * 4) % 1) * (0 if v < .1 or v > .9 else 1); d = .5 * (1 - x * x) ** .8 * (1 - .35 * z * z); return (x * 1.12, -d - pl, .78 * z * (.86 + .14 * (1 - x * x)) + .78)
    griglia(60, 80, f, m, .02); 
    for z in (.03, .97): tubo([(x * 1.12, -.5 * (1 - x * x) ** .8 * (1 - .35 * (2 * z - 1) ** 2) - .015, .78 * (2 * z - 1) * (.86 + .14 * (1 - x * x)) + .78) for x in (-.98, -.6, -.2, .2, .6, .98)], .035, b)
    for s in (-1, 1): tubo([(s * 1.1, 0, .14), (s * 1.12, .05, .78), (s * 1.1, 0, 1.42)], .04, b); tubo([(s * 1.1, 0, 1.4), (s * 1.42, .15, 1.45), (s * 1.62, .35, .85), (s * 1.42, .15, .2), (s * 1.1, 0, .16)], .025, b)
    gira(rz=-14, rx=4)
def astuccio_lenti():
    b = plastica('#eaf1f3', .25); sagoma([(x, z) for x, z in rettangolo(1.5, .5, .2)], .2, b, .06).rotation_euler.x = 0
    for o in list(tutti()): o.rotation_euler.x = -pi / 2; o.location.z = .16
    for x, c in ((-.68, '#5f93b8'), (.68, '#8fb98a')): cil(.6, 0, .34, b, .08, cx=x); ribs(.3, .56, .6, plastica(c, .25), d=.03, k=30, cx=x); sagoma(cerchio(.36, 50), .04, plastica(chiari(c, .35), .25), .015).rotation_euler.x = 0; q = bpy.context.collection.objects[-1]; q.rotation_euler.x = -pi / 2; q.location = (x, 0, .57)
    l = sfera(.4, mat('#cfe6f2', .03, trans=.9, coat=1), (0, -.95, .02), n=5)
    for v in l.data.vertices: v.co.z = max(v.co.z, .0) * .8
    k = l.modifiers.new('s', 'SOLIDIFY'); k.thickness = .015; tubo([(.4 * math.cos(a), -.95 + .4 * math.sin(a), .03) for a in (i * pi / 8 for i in range(16))], .013, mat('#8fbdd6', .1, coat=1), True); gira(rx=34, rz=-16)
def pannolino():
    m = mat('#fbfaf6', .85, sss=.15, rilievo=[('dist', 16, .25), ('rumore', 2.5, .4)]); az = mat('#a8cbd8', .7)
    def f(u, v):
        a = 2 * pi * u; q = math.cos(a); front = -math.sin(a); z = v; w = .82 + .2 * v ** .7 + .05 * math.sin(v * 8); leg = 1 - gradino(abs(q), .45, .92) * (1 - v) ** 1.4 * 1.0; r = w * (1 - .3 * (1 - v) ** 2.6); lift = .62 * gradino(abs(q), .55, .98) * (1 - v) ** 1.2; return (r * 1.08 * q, r * .62 * math.sin(a) + .0, 1.42 * v + lift * (1 - v) + .012 * math.sin(a * 26) * (1 if .9 > v else 0))
    griglia(200, 60, f, m, .07); [tubo([(1.105 * math.cos(a) * r, .64 * math.sin(a) * r, z + .012 * math.sin(a * 30)) for a in (i * 2 * pi / 60 for i in range(60))], .03, az, True) for z, r in ((1.42, 1.0), (1.3, .995))]
    for s in (-1, 1): t = sagoma([(x + s * .62, z + 1.28) for x, z in rettangolo(.5, .26, .07)], .04, az, .015); [setattr(v, 'co', Vector((v.co.x, v.co.y - .66 * math.sqrt(max(.02, 1 - (v.co.x / 1.12) ** 2)) - .07, v.co.z))) for v in t.data.vertices]
    p = griglia(24, 24, lambda u, v: ((u - .5) * .6, -.69 * math.sqrt(1 - ((u - .5) * .6 / 1.1) ** 2) - .055 + .15 * (1 - v) ** 2, .62 + .55 * v), mat('#fbfaf6', .8, **dict(label=etichetta('Baby', nuda=True, k=.95), lb=(-.3, .3, .62, 1.17))), .01); gira(rx=8)
def fialetta():
    def una(loc, rot, s=1):
        v_ = mat('#d7ebf2', .06, trans=.8, coat=.6); O = [loft(smooth([(0, .14, .05, 3), (.06, .2, .07, 3), (.25, .2, .17, 2.4), (1.1, .2, .19, 2), (1.35, .13, .13, 2), (1.42, .07, .07, 2), (1.5, .07, .07, 2)]), v_), loft(smooth([(.28, .16, .13, 2.3), (.8, .16, .15, 2), (.82, .15, .14, 2)]), mat('#9fd0e2', .05, trans=.6)), loft(rnd(1.48, 1.6, .06, .06, 2, .02), v_), sagoma([(x, z + 1.78) for x, z in rettangolo(.42, .4, .1)], .07, mat('#5f9fbc', .3, coat=.4), .025), sagoma([(x, z - .06) for x, z in rettangolo(.38, .22, .05)], .05, v_, .02)]; e = spin(O, *rot, loc=loc, sc=s)
    una((-.5, .15, 0), (0, -.1, 0)); una((.0, 0, 0), (0, .05, 0)); una((.52, -.15, 0), (0, .22, 0))

# ---------- bucato ----------
def capsula_detersivo():
    def una(loc, rot, cc, s=1):
        O = []; tr = mat('#e6f0f4', .06, trans=.75, coat=.8); O.append(sagoma(rettangolo(1.5, 1.3, .22), .04, tr, .012))
        def cusc(pts, c, h):
            o = sagoma(pts, .12, mat(c, .1, coat=1, sss=.3, raggio=.15), .05, morbida=True); cx = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts); R = max(math.hypot(p[0] - cx, p[1] - cz) for p in pts)
            for v in o.data.vertices: d = math.hypot(v.co.x - cx, v.co.z - cz) / R; v.co.y = v.co.y * (1 + h * 0) + math.copysign(h * max(0, 1 - d ** 2.2) ** .5, v.co.y)
            return o
        def blob(cx, cz, rx, rz, c, h, a=0, k=2.6):
            d = disco(lambda t: (rx * math.copysign(abs(math.cos(t)) ** (2 / k), math.cos(t)), rz * math.copysign(abs(math.sin(t)) ** (2 / k), math.sin(t))), mat(c, .08, coat=1, sss=.25, raggio=.2), None, lambda r, t, x, z: h * (1 - r ** 2.4) ** .55, 30, 90, 0); d.location = (cx, -.02, cz); d.rotation_euler.y = a; b = disco(lambda t: (rx * math.copysign(abs(math.cos(t)) ** (2 / k), math.cos(t)), rz * math.copysign(abs(math.sin(t)) ** (2 / k), math.sin(t))), mat(c, .08, coat=1), None, lambda r, t, x, z: -h * .6 * (1 - r ** 2.4) ** .55, 20, 90, 0); b.location = (cx, .02, cz); return [d, b]
        O += blob(0, -.24, .62, .32, cc[0], .34) + blob(-.32, .34, .3, .2, cc[1], .26, .25) + blob(.33, .34, .3, .2, cc[2], .26, -.25); e = spin(O, *rot, loc=loc, sc=s)
    una((-.38, .3, .85), (-.5, -.25, .2), ('#3f7fae', '#f2efe6', '#7fb58a')); una((.45, -.45, .45), (-.6, .3, -.2), ('#5a6fae', '#e8a86a', '#f2efe6'), .98)
def sacchetto_rete():
    random.seed(2); W = lambda z: .85 * (1 - .12 * math.cos(z * 2)) * (1 if z < 1.35 else 1 - .72 * gradino(z, 1.35, 1.75)) * gradino(z + .28, -.05, .35)
    def P(a, z, k=1): return (W(z) * k * math.cos(a), W(z) * k * .62 * math.sin(a), z)
    m = mat('#fbf9f3', .6); Z = [i * .09 for i in range(21)]
    # contenuto: capi delicati
    for (x, z, r, c) in ((-.3, .45, .45, '#d99aa0'), (.32, .5, .42, '#8fb0c6'), (0, .95, .45, '#efe2c4')): o = sfera(r, stoffa(c), (x, 0, z), (1, .85, 1), 5); gonfia(o, .22, 2.4, r * 9)
    n = 34
    for d in (1, -1):
        for i in range(n): a0 = 2 * pi * i / n; tubo([P(a0 + d * z * 1.4, z) for z in Z if z <= 1.71], .0085, m, ris=4, lisc=3, stondato=False)
    b = mat('#7fa3bf', .7); tubo([P(i * pi / 8, 1.72, 1.12) for i in range(16)], .045, b, True); riv([(1.72, W(1.72) + .02), (1.85, W(1.72) + .1), (2.0, W(1.72) + .2)], mat('#fbf9f3', .8, trans=.1), 4).scale = (1, .7, 1); tubo([(.02, -.22, 1.74), (.3, -.32, 1.6), (.38, -.34, 1.25)], .025, b); tubo([(-.02, -.22, 1.74), (-.18, -.34, 1.55), (-.2, -.38, 1.2)], .025, b); z_ = [sfera(.05, b, q, n=3) for q in ((.38, -.34, 1.22), (-.2, -.38, 1.17))]
def molletta_bucato():
    def una(loc, ry, l1, l2, s=1):
        O = []; 
        for d in (-1, 1): p = [(d * .03, 0), (d * .2, .0), (d * .26, .5), (d * .22, 1.1), (d * .3, 1.45), (d * .46, 2.1), (d * .3, 2.12), (d * .1, 1.35), (d * .05, 1.05), (d * .06, .62), (d * .11, .5), (d * .06, .38), (d * .04, .2)]; O.append(sagoma(p if d > 0 else p[::-1], .34, legno(l1, l2), .025))
        A = acciaio('#b8bdc3', .2)
        for i in range(5): O.append(tubo([(.15 * math.cos(a), -.18 + .085 * i, 1.14 + .15 * math.sin(a)) for a in (k * pi / 6 for k in range(12))], .034, A, True))
        O += [tubo([(-.14, -.2, 1.16), (-.28, -.2, .98), (-.27, -.1, .95)], .03, A), tubo([(.14, -.2, 1.16), (.28, -.2, .98), (.27, -.1, .95)], .03, A)]; e = spin(O); e.rotation_euler = (0, ry, .45); e.location = loc; e.scale = (s,) * 3
    una((-.55, .2, 0), -.18, '#d3a468', '#b58248'); una((.55, -.2, 0), .22, '#dcb47c', '#bb8a50')
def stendino():
    b = mat('#f3f1ea', .3, coat=.5); az = plastica('#6f9fb8'); D = .5
    # telaio aperto a X, ali laterali e fili
    for y in (-D, D): tubo([(-.75, y, 0), (.62, y, 1.35)], .045, b); tubo([(.75, y, 0), (-.62, y, 1.35)], .045, b)
    for x, z in ((-.75, .02), (.75, .02), (-.35, .4), (.35, .4)): tubo([(x, -D, z), (x, D, z)], .035, b)
    for y in (-D, D): tubo([(-.7, y, 1.36), (.7, y, 1.36)], .045, b); tubo([(-.72, y, 1.36), (-1.4, y, 1.72)], .04, b); tubo([(.72, y, 1.36), (1.4, y, 1.72)], .04, b)
    for i in range(6): x = -.7 + .28 * i; tubo([(x, -D, 1.36), (x, D, 1.36)], .022, b)
    for s in (-1, 1):
        for i in range(4): k = .15 + .285 * i; tubo([(s * (.72 + .68 * k), -D, 1.36 + .36 * k), (s * (.72 + .68 * k), D, 1.36 + .36 * k)], .022 if i < 3 else .04, b)
        for y in (-D, D): sfera(.075, az, (s * .72, y, 1.36), n=3); sfera(.07, az, (s * .76, y, 0), n=3)
    def panno(x, c, h, w=.4): griglia(20, 40, lambda u, v: (x + .035 * math.sin(u * 9) * abs(v - .5) + (.045 if v > .5 else -.045), -D * .85 + w * 0 + u * D * 1.7, 1.385 - abs(v - .5) * 2 * h), stoffa(c), .025)
    panno(-.42, '#d98f7a', .75); panno(.14, '#f2e2b8', .55); panno(.7, '#8fb58f', .85); gira(rx=16, rz=-34)
def gruccia():
    p = legno('#c08a50', '#99653a', (.15, 1, 1)); m = [(-1.2, 0), (-1.15, -.1), (-.6, .12), (0, .3), (.6, .12), (1.15, -.1), (1.2, 0), (1.1, .1), (.5, .38), (.15, .52), (0, .54), (-.15, .52), (-.5, .38), (-1.1, .1)]
    def una(y, c, s):
        O = [sagoma(m, .17, c, .06, morbida=True), tubo([(-1.05, 0, -.02), (0, 0, -.03), (1.05, 0, -.02)], .05, c), tubo([(0, 0, .5), (0, 0, .72), (.12, 0, .85), (.22, 0, 1.05), (.08, 0, 1.25), (-.14, 0, 1.2), (-.2, 0, 1.05)], .035, acciaio('#b8bdc3', .18))]; e = spin(O, loc=(s, y, 0)); e.rotation_euler = (0, 0, .28); return e
    una(.28, legno('#a8703c', '#7d4e28', (.15, 1, 1)), .12); una(-.1, p, -.05)
def asse_stiro():
    f = mat('#5f8fb0', .85, sheen=.3, strati=[('#f3ecdc', 'cella', 5.5, .78, .8)], rilievo=[('rumore', 3, .2)]); pt = [(-1.35, .3), (-1.42, 0), (-1.35, -.3), (.55, -.33), (1.1, -.2), (1.38, 0), (1.1, .2), (.55, .33)]
    o = sagoma(pt, .14, f, .06, morbida=True); o.rotation_euler = (-pi / 2, 0, 0); o.location.z = 1.45; b = mat('#ecebe6', .3, coat=.5)
    for y in (-.2, .2): tubo([(-.85, y, 0), (.55, y, 1.36)], .04, b); tubo([(.75, y, 0), (-.7, y, 1.36)], .04, b)
    for x in (-.85, .75): tubo([(x, -.35, 0), (x, .35, 0)], .045, b); [sfera(.06, plastica('#a4543a'), (x, y, 0), n=3) for y in (-.35, .35)]
    # ferro da stiro
    w = plastica('#fbfaf6', .22); s = sagoma([(-.36, .2), (-.36, -.2), (.1, -.2), (.45, 0), (.1, .2)], .05, acciaio(), .015, morbida=False); s.rotation_euler = (-pi / 2, 0, 0); q = sagoma([(-.34, .18), (-.34, -.18), (.08, -.18), (.4, 0), (.08, .18)], .2, plastica('#a4543a', .25), .06); q.rotation_euler = (-pi / 2, 0, 0); q.location.z = .11; h = tubo([(-.26, 0, .2), (-.28, 0, .42), (0, 0, .46), (.18, 0, .3), (.2, 0, .18)], .055, w); spin([s, q, h], loc=(-.55, 0, 1.57), sc=1.05); gira(rx=20, rz=-26)
def rullo():
    O = [cil(.3, -.62, .62, mat('#f6f8f8', .35, coat=.5, rilievo=[('onda', 3, .15, (0, 0, 1))]), .02), cil(.24, -.7, .7, plastica('#c0573f'), .03)]; l = griglia(30, 6, lambda u, v: (.3 * math.cos(pi + u * 1.5 - .4) - .12 * (u > .85) * (u - .85) * 6, .302 * math.sin(pi + u * 1.5 - .4) - .12 * (u > .85) * (u - .85) * 6, (v - .5) * 1.24), mat('#e8eef0', .3, coat=.5), .01); O.append(l); r = spin(O, ry=pi / 2, loc=(0, 0, 1.9)); m = plastica('#c0573f'); tubo([(.72, 0, 1.9), (.9, 0, 1.9), (.9, 0, 1.55), (.55, 0, 1.38), (.08, 0, 1.3), (0, 0, 1.1)], .055, m); loft(smooth([(0, .1, .08, 2.4), (.05, .16, .13, 2.4), (.7, .13, .1, 2.4), (1.1, .15, .12, 2.4), (1.22, .08, .07, 2)]), m); e = gira(); e.rotation_euler = (-.1, math.radians(30), math.radians(24))
def pastiglia(tipo='lavastoviglie'):
    def una(loc, rot, c1, c2, c3):
        g = lambda c: mat(c, .75, strati=[('#ffffff', 'cella', 26, .75, .9), (scuri(c, .1), 'cella', 26, .25, .1)], rilievo=[('dist', 26, .35)]); O = [scatola(1.5, 1.05, .22, g(c1), .07, 4), scatola(1.49, 1.04, .2, g(c2), .07, 4, (0, 0, .2)), scatola(1.5, 1.05, .2, g(c1), .08, 4, (0, 0, .38)), sfera(.27, mat(c3, .15, coat=1), (0, 0, .5), (1, 1, .72), 5)]; spin(O, *rot, loc=loc)
    def disc(loc, rot, c1, c2):
        g = lambda c: mat(c, .8, strati=[('#ffffff', 'cella', 24, .75, .9), (scuri(c, .1), 'cella', 24, .25, .1)], rilievo=[('dist', 24, .4)]); O = [cil(.62, 0, .18, g(c1), .06), cil(.615, .16, .36, g(c2), .07)]; spin(O, *rot, loc=loc)
    if tipo == 'lavastoviglie': una((-.3, .45, .05), (0, 0, .25), '#f4f3ec', '#6f9fc2', '#c0453a'); una((.35, -.55, .35), (.75, .15, -.25), '#f4f3ec', '#6f9fc2', '#c0453a')
    else: disc((-.55, .4, 0), (0, 0, 0), '#5fa39c', '#f4f4ee'); disc((.55, .35, 0), (0, 0, 0), '#5fa39c', '#f4f4ee'); disc((0, .4, .37), (0, 0, 0), '#5fa39c', '#f4f4ee'); disc((.05, -.55, .5), (1.05, .2, 0), '#f4f4ee', '#5fa39c')
    gira(rx=22)

# ---------- cucina e stoviglie ----------
def spugna(tipo='abrasiva'):
    c1, c2 = ('#e8c24a', '#3f7a4c') if tipo == 'abrasiva' else ('#8fbfd6', '#f3f1ea'); m = mat(c1, .9, strati=[(scuri(c1, .3), 'dist', 8, .22, .12)], rilievo=[('dist', 8, .9), ('dist', 18, .5)]); s = mat(c2, .95, strati=[(scuri(c2, .3) if tipo == 'abrasiva' else '#d3dfe4', 'rumore', 16, .45, .65)], rilievo=[('rumore', 24, .8)])
    def una(loc, rot):
        if tipo == 'abrasiva': a = scatola(1.9, 1.2, .5, m, .06, 4)
        else: a = sagoma([(x, z * (1 - .16 * math.exp(-(x / .32) ** 2))) for x, z in rettangolo(1.9, 1.2, .25, 10)], .5, m, .06); a.rotation_euler.x = -pi / 2; a.location.z = .25
        if tipo == 'abrasiva': b = scatola(1.9, 1.2, .16, s, .04, 3, (0, 0, .49))
        else: b = sagoma([(x, z * (1 - .16 * math.exp(-(x / .32) ** 2))) for x, z in rettangolo(1.9, 1.2, .25, 10)], .16, s, .05); b.rotation_euler.x = -pi / 2; b.location.z = .57
        spin([a, b], *rot, loc=loc)
    una((-.1, .35, 0), (0, 0, .15)); una((.25, -.45, .5), (.95, .1, -.12)); gira(rx=14, rz=-16)
def paglietta():
    random.seed(4); A = acciaio('#c3c8ce', .2); B = acciaio('#8f969e', .28)
    for i in range(170):
        n = 9; pts = []; a0 = random.random() * 6; ax = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u); R = random.uniform(.72, 1.0); h = random.uniform(-.5, .5)
        for k in range(n): a = a0 + k * .62; r = R * math.sqrt(1 - h * h) * random.uniform(.93, 1.06); p = u * r * math.cos(a) + w * r * math.sin(a) + ax * h * R; pts.append((p.x * 1.1, p.y * .9, max(-.62, p.z * .72)))
        tubo(pts, .013, A if i % 3 else B, ris=4, lisc=6, stondato=False)
    sfera(.8, mat('#6d747b', .5, metal=.7), (0, 0, 0), (1.05, .88, .7), 4)
def spazzola_manico():
    p = legno('#cfa066', '#b07d44'); w = mat('#fbf6e8', .6); O = [loft(smooth([(-1.3, .06, .05, 2), (-1.22, .12, .1, 2), (-.6, .11, .09, 2), (0, .08, .07, 2), (.35, .1, .08, 2)]), p)]; t = cil(.42, 0, .2, p, .07); t.rotation_euler.x = pi / 2; t.location = (0, .05, .68); O.append(t); random.seed(3)
    for r, n in ((.08, 5), (.18, 11), (.28, 17), (.36, 23)):
        for i in range(n):
            a = 2 * pi * i / n
            for _ in range(4): dx, dz = random.uniform(-.03, .03), random.uniform(-.03, .03); O.append(tubo([(r * math.cos(a) + dx, -.13, .68 + r * math.sin(a) + dz), (r * 1.2 * math.cos(a) + dx * 2, -.5, .68 + r * 1.2 * math.sin(a) + dz * 2)], .011, w, ris=4, lisc=2, stondato=False))
    O.append(tubo([(.05 * math.cos(a) * 1.4, 0, -1.38 + .1 * math.sin(a)) for a in (i * pi / 5 for i in range(10))], .02, mat('#c9a56a', .8), True)); e = spin(O); e.rotation_euler = (-.05, math.radians(40), math.radians(38))
def panno(tipo='piatti'):
    """panni piegati: colore, trama e piega diversi per ciascuno"""
    P = dict(piatti=('#e9e2d2', '#b5543a', 'quadri'), strofinaccio=('#f6f1e4', '#4f6f9a', 'righe'), microfibra=('#4fa3b5', '#7cc0cc', 'soffice'), spugna=('#e6c24a', '#d3a92c', 'nido'), pavimenti=('#8a8f92', '#6d7276', 'grezzo'), daino=('#d9a45c', '#c08a40', 'pelle'))[tipo]; c, c2, tr = P
    st = {'quadri': [(c2, 'onda', 1.55, .72, .78, (1, 0, 0)), (c2, 'onda', 1.55, .72, .78, (0, 1, 0))], 'righe': [(c2, 'X', 0, .32, .325), (c, 'X', 0, .42, .425), (c2, 'X', 0, .48, .485), (c, 'X', 0, .52, .525), (c2, 'X', 0, .58, .585), (c, 'X', 0, .68, .685)], 'soffice': [(c2, 'rumore', 8, .45, .7)], 'nido': [(c2, 'dist', 9, .5, .8)], 'grezzo': [(c2, 'rumore', 30, .45, .6), ('#b9bdbf', 'rumore', 22, .62, .7)], 'pelle': [(c2, 'rumore', 2, .45, .75), ('#ecc488', 'rumore', 4, .58, .75)]}[tr]
    ri = {'quadri': [('dist', 45, .3)], 'righe': [('dist', 45, .3)], 'soffice': [('rumore', 40, .8), ('dist', 28, .6)], 'nido': [('dist', 9, .9)], 'grezzo': [('rumore', 34, .9)], 'pelle': [('rumore', 18, .4), ('rumore', 2, .4)]}[tr]
    m = mat(c, .92, sheen=.5 if tr in ('soffice', 'pelle') else .15, rilievo=ri + [('rumore', 2, .3)]); m = mat(c, .92, sheen=.5 if tr in ('soffice', 'pelle') else .15, strati=st, rilievo=ri); bpy.data.materials
    if tipo in ('strofinaccio', 'pelle_'):  # appeso a un gancio
        def f(u, v): s = (u - .5) * 2; w = .1 + .75 * gradino(v, 0, .55); return (s * w, -.14 * math.cos(s * 7.5) * (.3 + .7 * v) - .05, 2.1 - 2.05 * v - .12 * s * s * v)
        def g(u, v): p = f(u, v); return p
        o = griglia(120, 60, f, mat(c, .92, sheen=.15, vcol=True, rilievo=ri), .03); tinta_uv(o, 120, 60, lambda u, v: c2 if any(a < u < b for a, b in ((.07, .13), (.16, .18), (.82, .84), (.87, .93))) or any(a < v < b for a, b in ((.80, .84), (.86, .875))) else c); r = tubo([(0, -.1, 2.05), (-.1, -.1, 2.25), (0, -.1, 2.38), (.1, -.1, 2.25), (0, -.1, 2.05)], .025, mat(c2, .8)); return
    n, W, D, H = {'quadri': (3, 1.7, 1.25, .2), 'soffice': (3, 1.6, 1.3, .26), 'nido': (4, 1.55, 1.3, .13), 'grezzo': (2, 1.9, 1.35, .24), 'pelle': (2, 1.8, 1.3, .17)}[tr]
    for i in range(n):
        for k in (0, 1):  # doppio strato, unito dalla piega davanti
            z = i * H * 1.02 + k * H * .5
            o = scatola(W - .02 * i, D, H * .5, m, H * .22, 4, (0.0, 0, z)); gonfia(o, .02, 2, i * 2 + k)
        cv = loft(rnd(-W / 2 + .01 * i, W / 2 - .01 * i, H * .5, H * .3, 2, .03), m, 40); cv.rotation_euler = (0, pi / 2, 0); cv.location = (0, -D / 2, i * H * 1.02 + H * .5)
    if tr in ('soffice', 'grezzo', 'quadri'): b = [scatola(.2, .02, H * .7, mat(CARTA, .7), .006, 2, (W * .32, -D / 2 - H * .3, H * (n - 1) * 1.02 + H * .1))]
    if tr == 'pelle':  # lembo ondulato sopra
        griglia(50, 40, lambda u, v: ((u - .5) * 1.7 + .05 * math.sin(v * 9), (v - .5) * 1.2 + .05 * math.sin(u * 8), n * H * 1.02 + .03 + .06 * abs(math.sin(u * 5 + v * 3)) * (1 - abs(2 * v - 1) ** 4) ** .5 + .12 * gradino(u + v, 1.55, 2)), m, .035)
    gira(rx=26, rz=-24)
def guanti(tipo='lattice'):
    c = '#e3b73c' if tipo == 'lattice' else '#5a7fb5'; m = mat(c, .38 if tipo == 'lattice' else .3, coat=.4, sss=.25, rilievo=[('rumore', 3, .25)]); 
    def mano(loc, rot, sp):
        O = [loft(smooth([(-1.15, .4, .24, 2.2), (-1.1, .41, .25, 2.2), (-.5, .33, .2, 2.2), (-.25, .33, .19, 2.3), (.1, .45, .19, 2.6), (.42, .46, .17, 2.8), (.55, .4, .12, 2.6), (.6, .2, .05, 2.4)]), m)]
        for x, a, L, r in ((-.33, -.13, .52, .1), (-.11, -.035, .68, .112), (.11, .035, .64, .11), (.32, .14, .48, .095)): O.append(tubo([(x, 0, .38), (x + math.sin(a) * L * .5, -.03, .48 + L * .5), (x + math.sin(a) * L, -.05, .48 + L)], [r * 1.12, r * 1.05, r * .92], m, ris=16))
        O.append(tubo([(.3, 0, -.12), (.5, -.03, .08), (.68, -.05, .38), (.74, -.05, .55)], [.16, .14, .115, .1], m, ris=16)); O.append(tubo([(.405 * math.cos(q), .245 * math.sin(q), -1.13) for q in (i * pi / 8 for i in range(16))], .035, m, True))
        if tipo == 'lattice': O += [tubo([(.37 * math.cos(q) * (1 + .1 * z), .225 * math.sin(q), -.98 + z * .14) for q in (i * pi / 8 for i in range(16))], .012, m, True) for z in range(3)]
        bpy.context.view_layer.update(); q = spin(O, *rot, loc=loc); return O
    A = mano((-.42, .3, 1.2), (0, -.18, .15), 1); B = mano((.52, -.15, 1.05), (0, .3, -.1), 1)
def scolapiatti():
    A = acciaio('#cdd1d6', .2); W, D = 1.25, .62; L = plastica('#5f8a92')
    v = loft(rnd(-.02, .1, W + .1, D + .14, 6, .04), L)
    for z in (.32, .75): tubo([(W * math.copysign(abs(math.cos(a)) ** .35, math.cos(a)), D * math.copysign(abs(math.sin(a)) ** .35, math.sin(a)), z) for a in (i * 2 * pi / 40 + .02 for i in range(40))], .035, A, True)
    for i in range(12): x = -1.1 + .2 * i; tubo([(x, -D, .32), (x, -D * .9, .16), (x, D * .9, .16), (x, D, .75)], .018, A, ris=6)
    for i in range(9): x = -1.05 + .17 * i; tubo([(x, .1, .16), (x, .1, .85)], .018, A, ris=6)
    for i, c in enumerate(('#f6f2e8', '#8fb0c0', '#f6f2e8', '#d9a48c')):
        d = riv([(0, .001), (.0, .42), (.03, .5), (.1, .68), (.13, .72), (.15, .72), (.13, .68), (.07, .5), (.05, .4), (.05, .001)], mat(c, .15, coat=.8), 6); d.rotation_euler = (0, pi / 2 - .12, 0); d.location = (-.98 + .3 * i, 0, .93)
    t = riv([(0, .001), (0, .2), (.05, .24), (.5, .3), (.52, .3), (.5, .27), (.08, .2), (.07, .001)], mat('#a4543a', .2, coat=.8), 6); t.location = (.78, -.1, .75); t.rotation_euler = (pi, 0, 0); m = tubo([(1.06, -.1, .62), (1.28, -.1, .55), (1.26, -.1, .35), (1.02, -.1, .32)], .035, mat('#a4543a', .2, coat=.8)); gira(rx=20, rz=-24)

# ---------- casa ----------
def flacone_wc(col='#5f93b8', sim='Toilet', tappo='#d98a4a', v=1, **k):
    m = mat(col, .3, coat=.35, **lab(sim, (-.48, .48, .16, 1.12), col, **k)); S = [(0, .5, .3, 3.4), (.03, .58, .35, 3.4)] + smooth([(.06, .6, .37, 3.4), (.9, .6, .37, 3.4), (1.25, .55, .34, 3), (1.45, .36, .28, 2.6, .05), (1.55, .26, .24, 2.2, .06)]); loft(S, m)
    # collo piegato
    tubo([(.06, 0, 1.45), (.05, 0, 1.68), (-.08, 0, 1.88), (-.34, 0, 2.0)], [.22, .2, .18, .165], m, ris=20, stondato=False); c = ribs(0, .3, .205, plastica(tappo)); d = riv([(.28, .16), (.36, .12), (.46, .07), (.47, .01)], plastica(tappo)); e = spin([c, d]); e.rotation_euler = (0, math.radians(-64), 0); e.location = (-.3, 0, 1.985)
def tavoletta_wc():
    w = mat('#eef4f6', .1, trans=.35, coat=.6); tubo([(-.05, .18, .7), (-.05, .15, 1.6), (0, 0, 1.98), (.1, -.35, 1.95), (.12, -.42, 1.6)], .055, plastica('#fbfaf6')); g = mat('#5fa8b8', .7, coat=.1, strati=[('#8fd0d8', 'cella', 14, .7, .9)], rilievo=[('dist', 14, .4)]); g2 = mat('#e8c65a', .7, strati=[('#f6e2a0', 'cella', 14, .7, .9)], rilievo=[('dist', 14, .4)])
    sagoma([(x, z + .72) for x, z in rettangolo(1.65, .82, .3, 10)], .3, g, .13); 
    b = sagoma([(x, z + .72) for x, z in rettangolo(1.78, .95, .34, 10)], .4, plastica('#fbfaf6'), .05, [[(x, z + .72) for x, z in rettangolo(1.62, .79, .28, 10)]])
    for x in (-.5, -.17, .17, .5): scatola(.06, .06, .86, plastica('#fbfaf6'), .02, 3, (x, -.2, .29))
    for x in (-.5, .5, 0): pass
    gira(rz=-18, rx=6)
def scopino(tipo='scopino'):
    w = plastica('#fbfaf6', .25); g = plastica('#6f9fb0', .28); s = mat('#fdfcf8', .5); random.seed(3)
    def testa(z0, col=s):
        O = [cil(.07, z0, z0 + .75, w)]
        for i in range(30):
            z = z0 + .72 * i / 29; r = .34 * (1 - .75 * abs(i / 29 - .5) ** 2.5 * 1.4)
            for k in range(26): a = k * 2 * pi / 26 + random.uniform(-.15, .15) + i * .12; O.append(tubo([(0, 0, z), (r * math.cos(a), r * math.sin(a), z + random.uniform(-.03, .03))], .013, col, ris=4, lisc=2, stondato=False))
        return O
    if tipo == 'scopino':
        riv([(0, .42), (.03, .48), (.1, .48), (.85, .42), (.9, .4), (.88, .36), (.7, .36), (.69, .01)], g); O = testa(.42) + [cil(.075, 1.1, 1.75, w), riv([(1.6, .075), (1.72, .13), (2.0, .13), (2.1, .07), (2.11, .01)], g), riv([(1.13, .08), (1.16, .3), (1.2, .33), (1.24, .3), (1.27, .08)], g)]; spin(O, loc=(0, 0, .12), ry=.0)
    else:
        spin(testa(0, s) + [cil(.13, .7, .95, g, .03), cil(.09, .93, 1.12, g, .02)], ry=-.22, loc=(-.42, .15, 0)); spin(testa(0, mat('#a9cbd8', .5)) + [cil(.13, .7, .95, g, .03), cil(.09, .93, 1.12, g, .02)], ry=.3, loc=(.4, -.2, 0))
def tergivetro(tipo='doccia'):
    A = acciaio('#d0d3d8', .18); g = mat('#23262a', .5)
    if tipo == 'doccia': O = [loft(smooth([(-.9, .06, .05, 2.4), (-.85, .1, .08, 2.4), (-.2, .09, .07, 2.4), (.4, .07, .06, 2.4), (.62, .16, .07, 2.6), (.75, .3, .06, 3)]), A), scatola(2.0, .1, .16, A, .03, 3, (0, 0, .72)), scatola(2.05, .028, .2, g, .008, 2, (0, -.02, .84)), tubo([(.09 * math.cos(a), 0, -1.0 + .1 * math.sin(a)) for a in (i * pi / 5 for i in range(10))], .022, A, True)]; e = spin(O); e.rotation_euler = (-.1, math.radians(24), .3)
    else:
        c = plastica('#c0573f', .3); O = [loft(smooth([(-1.35, .07, .06, 2), (-1.28, .12, .11, 2), (-.5, .11, .1, 2), (.1, .09, .08, 2), (.45, .08, .07, 2)]), c), loft(smooth([(.4, .08, .07, 2), (.58, .2, .08, 2.6), (.7, .42, .07, 3)]), c), scatola(1.7, .13, .14, c, .04, 3, (0, 0, .68)), scatola(1.75, .03, .2, g, .008, 2, (0, -.06, .78)), loft(smooth([(-.85, .13, .13, 2.4), (.85, .13, .13, 2.4)]), mat('#e6c24a', .95, strati=[('#b8922c', 'dist', 9, .25, .12)], rilievo=[('dist', 9, .9)]))]; O[-1].rotation_euler.y = pi / 2; O[-1].location = (0, .1, .86); O += [loft([(z, .118, .108, 2) for z in (q, q + .035)], plastica(scuri('#c0573f', .2))) for q in (-1.1, -1.0, -.9, -.8)]; e = spin(O); e.rotation_euler = (-.1, math.radians(-30), -.35)
def paletta():
    m = plastica('#5f93a5', .3); 
    def f(u, v): x = (u - .5) * 2; W = .95 - .22 * v; y = .55 * gradino(abs(x), .82, 1.0) * (.25 + .75 * v) ; return (x * W, -y * .55, -.1 + 1.15 * v)
    o = griglia(70, 40, f, m, .05); r = griglia(60, 14, lambda u, v: ((u - .5) * 2 * .73, -.32 * math.sin(v * pi / 2) * .95 - .0, 1.05 + .16 * math.cos(v * pi / 2) - .1 * v), m, .05); O = [o, r, scatola(1.9, .05, .1, mat('#33404a', .6), .02, 2, (0, 0, -.18)), loft(smooth([(1.05, .2, .07, 2.6), (1.25, .12, .07, 2.4), (1.6, .1, .075, 2.4), (2.15, .12, .08, 2.4), (2.25, .08, .06, 2.2)]), m)]; e = spin(O); e.rotation_euler = (-.55, math.radians(18), .1)
    b = [scatola(1.0, .2, .2, legno('#c9985c', '#a87440', (.12, 1, 1)), .05, 3, (0, 0, .5)), loft(smooth([(0, .07, .06, 2), (.6, .07, .06, 2), (.68, .04, .03, 2)]), legno())]; [bpy.data.objects.remove(x) for x in b]
def frange(x0, z0, n, L, m, R=.5, r=.03, seme=1, piatte=False):
    random.seed(seme); O = []
    for i in range(n):
        a = random.uniform(0, 2 * pi); q = math.sqrt(random.random()); x, y = q * math.cos(a), q * math.sin(a); l = L * random.uniform(.85, 1.08); k = random.uniform(-.06, .06); O.append(tubo([(x * R * .35 + x0, y * R * .3, z0), (x * R * .75 + x0, y * R * .6, z0 - l * .3), (x * R + k + x0, y * R * .8, z0 - l * .7), (x * R * 1.15 - k + x0, y * R * .9, z0 - l)], r, m, ris=6, lisc=8))
    return O
def mocio(tipo='mocio'):
    m = mat('#f3ede0', .95, sheen=.3, strati=[('#d9cdb8', 'rumore', 4, .45, .7)], rilievo=[('onda', 22, .7, (1, 1, 1))]); g = plastica('#4f8f9c', .3)
    if tipo == 'mocio':
        O = frange(0, .92, 130, .9, m, .62, .035) + [riv([(.85, .3), (.9, .33), (1.02, .24), (1.12, .1), (1.3, .08)], g), cil(.06, 1.2, 2.1, plastica('#e8e4da', .3)), riv([(2.0, .06), (2.05, .09), (2.35, .09), (2.4, .03)], g)]; spin(O, ry=.0); gira(ry=10)
    else: O = frange(0, 1.35, 170, 1.35, mat('#8fb6c4', .95, sheen=.3, strati=[('#f3f1ea', 'cella', 5, .6, .65)], rilievo=[('onda', 22, .7, (1, 1, 1))]), .8, .042, 4) + [riv([(1.25, .36), (1.32, .4), (1.45, .34), (1.52, .2), (1.7, .19), (1.72, .16), (1.6, .15)], g)]
def spazzolone():
    p = legno('#c9985c', '#a87440'); random.seed(5); b = scatola(1.9, .5, .24, legno('#c9985c', '#a87440', (.12, 1, 1)), .06, 4, (0, 0, .45)); s = [mat('#b8452f', .6), mat('#d9694a', .6)]; O = [b]
    for i in range(24):
        for j in range(6):
            x, y = -.86 + i * .075, -.19 + j * .076
            for _ in range(2): O.append(tubo([(x, y, .47), (x * 1.06 + random.uniform(-.03, .03), y * 1.35 + random.uniform(-.03, .03), .0)], .017, s[(i + j) % 2], ris=4, lisc=2, stondato=False))
    O.append(riv([(.66, .13), (.72, .14), (.95, .1), (.97, .07)], plastica('#a4543a'))); O.append(cil(.075, .8, 1.95, p, .03)); O[-1].rotation_euler = (0, 0, 0); gira(rz=-22, ry=9)
def piumino():
    random.seed(6); O = [loft(smooth([(-1.35, .06, .06, 2), (-1.28, .1, .1, 2), (-.7, .08, .08, 2), (-.35, .06, .06, 2), (-.2, .09, .09, 2), (-.12, .06, .06, 2)]), legno('#a8703c', '#7d4e28')), tubo([(.0, 0, -1.4), (.07, 0, -1.5), (0, 0, -1.6), (-.07, 0, -1.5), (0, 0, -1.4)], .016, mat('#c9a56a', .8))]; M = [mat(c, .95, sheen=.6) for c in ('#5f8fa8', '#8fb6c8', '#c9dde4')]
    for i in range(520):
        z = random.uniform(-.1, 1.05); a = random.uniform(0, 2 * pi); u = (z + .1) / 1.15; r = .18 + .46 * math.sin(pi * min(1, .12 + u * .84)) ** .7; l = r * random.uniform(.8, 1.08); c, s = math.cos(a), math.sin(a); t = .1 + .35 * u; m = M[i % 3]
        f = foglia(l * 1.15, .2, m, 'ovale', arco=.45, conca=.2, onda=.12, nv=9, nu=5, seme=i); f.rotation_euler = (pi / 2 - .55 - .55 * u, 0, a); f.location = (.03 * -math.sin(a) * -1, -.03 * math.cos(a), z); O.append(f)
    sfera(.34, M[0], (0, 0, .45), (1, 1, 1.7), 4); e = spin(tutti()); e.rotation_euler = (0, math.radians(32), .3)
def piatti_carta():
    random.seed(3); m = mat('#fbf8f0', .7, rilievo=[('dist', 30, .1)]); z = 0
    for i in range(9):
        def f(u, v): a = 2 * pi * u; r = 1.12 * v; h = 0 if v < .62 else .16 * gradino(v, .62, .9); w = .022 * math.cos(a * 36) * gradino(v, .72, .95); return (r * math.cos(a), r * math.sin(a), h + w)
        o = griglia(288, 26, f, m, .012); o.location.z = i * .05; 
    c = tubo([(.88 * math.cos(a), .88 * math.sin(a), 8 * .05 + .125) for a in (i * pi / 16 for i in range(32))], .012, mat('#a4543a', .7), True); gira(rx=30)
    d = griglia(288, 26, lambda u, v: ((1.12 * v) * math.cos(2 * pi * u), -(0 if v < .62 else .16 * gradino(v, .62, .9)) - .022 * math.cos(2 * pi * u * 36) * gradino(v, .72, .95), (1.12 * v) * math.sin(2 * pi * u)), m, .012); t = tubo([(.88 * math.cos(a), -.115, .88 * math.sin(a)) for a in (i * pi / 16 for i in range(32))], .012, mat('#a4543a', .7), True); spin([d, t], rx=-.2, loc=(.0, .95, 1.05))
def bicchieri_carta():
    def uno(loc, n, c, rot=(0, 0, 0)):
        O = []; m = mat(c, .6, coat=.1, strati=[('#fbf6ea', 'Z', 0, .3, .305), (c, 'Z', 0, .42, .425)])
        for i in range(n): q = [riv([(0, .42), (.02, .44), (1.28, .62)], m, 4), tubo([(.625 * math.cos(a), .625 * math.sin(a), 1.29) for a in (k * pi / 16 for k in range(32))], .032, mat('#fbf6ea', .6), True), cil(.585, 1.262, 1.268, mat('#d9cdb8', .8), .002)] if i == n - 1 else [riv([(1.0, .57), (1.28, .62)], m, 2), tubo([(.625 * math.cos(a), .625 * math.sin(a), 1.29) for a in (k * pi / 16 for k in range(32))], .032, mat('#fbf6ea', .6), True)]; [setattr(o, 'location', Vector((0, 0, (n - 1 - i) * -0 + i * .16))) for o in q]; O += q
        O += [riv([(0, .42), (.02, .44), (1.28, .62)], m, 4)] if n > 1 else []; b = cil(.55, 1.0, 1.02, m); bpy.data.objects.remove(b); spin(O, *rot, loc=loc)
    uno((-.45, .2, 0), 5, '#c97a5a'); uno((.72, -.35, 0), 1, '#8fae9c')
def diffusore():
    v_ = vetro('#fff4e6', .03); loft([(0, .52, .52, 2), (.03, .6, .6, 2)] + smooth([(.06, .62, .62, 2), (.75, .62, .62, 2), (.95, .48, .48, 2), (1.05, .24, .24, 2), (1.2, .22, .22, 2)]), v_); riv([(.06, .5), (.1, .56), (.62, .56), (.63, .55)], mat('#d98f4a', .05, trans=.6)); riv([(1.12, .2), (1.14, .26), (1.26, .26), (1.28, .2)], acciaio(ORO)); r = mat('#8a5f3a', .8); loft([(z, .632, .632, 2) for z in (.18, .72)], mat(CARTA, .6, **lab('Lotus', (-.36, .36, .18, .72), '#b08a4a')))
    for a, y in ((-.42, .1), (-.24, -.12), (-.06, .12), (.12, -.1), (.28, .1), (.44, -.05)): tubo([(-a * .5, -y, .2), (a * .2, y * .3, 1.2), (a * 1.7, y, 2.45)], .026, r, stondato=False)
def incenso():
    p = legno('#8a5a38', '#6a4028', (.12, 1, 1)); 
    def f(u, v): x = (u - .5) * 2.5; y = (v - .5) * 2; return (x, y * .26, .07 + .05 * y * y + .28 * gradino(-x, .85, 1.25) ** 1.5)
    griglia(60, 16, f, p, .07); s = [tubo([(-1.05, 0, .28), (-.85, 0, .42)], .02, legno('#dcb881')), tubo([(-1.06, 0, .27), (.75, -.02, 1.18)], .02, legno('#dcb881'), stondato=False), tubo([(-.55, 0, .53), (.72, -.02, 1.165)], .042, mat('#6d4a3a', .95, rilievo=[('rumore', 30, .5)])), sfera(.05, mat('#e8683a', .5, luce=1.5), (.74, -.02, 1.175), n=3)]; f_ = mat('#a9a6ad', .9, alfa=.55)
    tubo([(.75, 0, 1.2), (.86, 0, 1.4), (.7, 0, 1.62), (.9, 0, 1.85), (.78, 0, 2.1), (.92, 0, 2.32)], [.02, .035, .045, .045, .035, .008], f_)
    for i, (x, y) in enumerate(((.2, -.45), (.28, -.55), (.1, -.62))): tubo([(-1.0 + x, y, .05 + .02 * i), (-.45 + x, y, .05 + .02 * i)], .016, legno('#dcb881')); tubo([(-.48 + x, y, .05 + .02 * i), (.95 + x, y + .03, .05 + .02 * i)], .038, mat(('#6d4a3a', '#7a5a7a', '#8a6a42')[i], .95, rilievo=[('rumore', 30, .5)]))
    gira(rx=14, rz=-12)
def spirale():
    g = mat('#4f7f4a', .9, strati=[('#3a6238', 'rumore', 10, .45, .7)], rilievo=[('rumore', 20, .5)]); p = [((.14 + .073 * t) * math.cos(t), (.14 + .073 * t) * math.sin(t), 0) for t in (i * .42 for i in range(31))]; tubo(p, .082, g, ris=8, lisc=10); e = p[-1]; sfera(.085, mat('#e8683a', .5, luce=1.6), e, n=3); A = acciaio('#b8bdc3', .25); tubo([(-.6, .5, -.55), (-.2, .15, -.5), (0, 0, -.3), (0, 0, .12)], .03, A); tubo([(.6, .5, -.55), (.2, .15, -.5), (0, 0, -.3)], .03, A); riv([(-.6, .5), (-.58, .8), (-.5, .86), (-.52, .8), (-.56, .5), (-.56, .001)], mat('#c9ccd1', .25, metal=1)); gira(rx=48)
    q = Vector(e); m = bpy.context.scene; bpy.context.view_layer.update(); f_ = mat('#a9a6ad', .9, alfa=.5); w = Vector((e[0], e[1] * math.cos(math.radians(48)), e[1] * math.sin(math.radians(48)))); tubo([w + Vector(d) for d in ((0, 0, .06), (.08, 0, .28), (-.06, 0, .5), (.1, 0, .72), (0, 0, .95))], [.02, .035, .045, .035, .008], f_)
def accendino():
    b = mat('#c0573f', .12, trans=.35, coat=.7); loft(rnd(0, 1.45, .36, .2, 3, .08), b); loft(rnd(.08, .95, .29, .13, 3, .05), mat('#e8a08a', .05, trans=.6)); A = acciaio('#cdd1d6', .2); loft(rnd(1.42, 1.86, .34, .185, 3, .03), A); g = ribs(-.1, .1, .16, acciaio('#7d838a', .35), k=26, d=.08); g.rotation_euler.x = pi / 2; g.location = (.12, 0, 1.92); loft(rnd(1.84, 1.98, .1, .13, 3, .02, .3), plastica('#2f2c2a')).rotation_euler.y = 0; f = mat('#f2a03a', .6, luce=1.1, strati=[('#5f8fd0', 'Z', 0, 2.05, 1.95), ('#fbe08a', 'Z', 0, 2.1, 2.35), ('#f0802c', 'Z', 0, 2.5, 2.75)]); loft(smooth([(1.98, .03, .03, 2, -.17), (2.1, .1, .1, 2, -.17), (2.25, .13, .13, 2, -.18), (2.5, .08, .08, 2, -.15), (2.72, .02, .02, 2, -.2), (2.76, .002, .002, 2, -.2)]), f); cil(.04, 1.84, 1.98, A, .01, cx=-.17); gira(ry=8, rz=-20)
