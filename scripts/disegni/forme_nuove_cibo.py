"""Forme nuove approvate: frutta, verdura, freschi, congelatore e dispensa. Non si lancia da solo."""
from motore import *
from contenitori import scuri, chiari, lab, CREMA, CARTA, TERRA, SCURO

VERDE = '#4f8a35'
def pelle(c, r=.3, sss=.2, **k): return mat(c, r, coat=k.pop('coat', .3), sss=sss, **k)
def gambo(pts, r, c='#6c8a3c', c2='#8fae55'): return tubo(pts, r, mat(c, .6, strati=[(c2, 'rumore', 6, .4, .6)]))
def calice(r, loc, n=5, rot=(0, 0, 0), arco=.5, larg=.42, c1='#3f7a2a', c2='#69a03f'):
    O = []
    for i in range(n):
        f = foglia(r, r * larg, None, 'lancia', arco=arco, conca=.25, c1=c1, c2=c2, nv=14, nu=6, seme=i); f.rotation_euler = (math.radians(72), 0, 2 * pi * i / n); O.append(f)
    return spin(O, *rot, loc=loc)
def rametto(L=.9, n=16, c1='#4c7440', c2='#7ea36a', la=.2):
    """rosmarino"""
    O = [tubo([(0, 0, 0), (.03, 0, L * .5), (0, 0, L)], .018, mat('#7b6a45', .7))]; g = mat(c1, .5, strati=[(c2, 'rumore', 9, .4, .6)]); random.seed(3)
    for i in range(n):
        for s in (-1, 1):
            z = L * (.08 + .9 * i / n); l = la * (1 - .5 * i / n) ; y = random.uniform(-.06, .06)
            O.append(tubo([(0, y * .2, z), (s * l * .5, -.03 + y, z + l * .35), (s * l * .85, -.05 + y, z + l * .9)], [.018, .026, .008], g, lisc=6, ris=6))
    return O

# ---------- frutta ----------
def lampone(col='#c02f4b', c2='#e0607a', verde=True):
    m = mat(col, .32, coat=.35, sss=.35, raggio=.12, strati=[(c2, 'rumore', 1.8, .45, .7)]); base = sfera(.13, m, n=3); base.hide_render = True; base['attrezzo'] = 1; random.seed(5)
    def bacca(loc, rot):
        O = [sfera(.40, mat(scuri(col, .3), .5), (0, 0, .5), (1, 1, 1.05), 4)]
        for k in range(9):
            q = k / 8; z = .06 + .92 * q; R = .47 * math.sin(pi * (.13 + .80 * q ** .9)) ** .75; n = max(1, round(2 * pi * R / .205))
            for i in range(n):
                a = 2 * pi * (i + .5 * (k % 2)) / n + random.uniform(-.08, .08); s = random.uniform(.88, 1.08) ; c = copia(base, (R * math.cos(a), R * math.sin(a), z), sc=s); c.hide_render = False; del c['attrezzo']; O.append(c)
        if verde: O.append(calice(.42, (0, 0, .98), 6, arco=.7))
        else: O.append(calice(.24, (0, 0, .99), 6, arco=.4))
        spin(O, *rot, loc=loc)
    bacca((-.55, 0, 0), (.25, -.35, 0)); bacca((.52, -.1, 0), (.35, .5, .4)); bacca((-.02, .55, .62), (.2, .05, 1)) if verde else bacca((0, .5, .6), (.3, -.2, .8))
def fico():
    pr = [(0, .1), (.05, .3), (.25, .62), (.55, .76), (.85, .66), (1.15, .38), (1.4, .17), (1.6, .1), (1.68, .07)]
    m = pelle('#4b3158', .38, .15, strati=[('#7a8a4a', 'Z', 0, 1.0, 1.75), ('#6d4a78', 'onda', 3.2, .55, 1, (1, 1, .15)), ('#83618c', 'rumore', 3, .5, .75)])
    o = riv(pr, m); 
    for v in o.data.vertices: t = math.atan2(v.co.y, v.co.x); s = 1 + .018 * math.cos(14 * t); v.co.x *= s; v.co.y *= s
    spin([o], ry=-.16, loc=(-.55, .5, 0))
    p2 = smooth([(z, r, r, 2) for z, r in pr], 8); Z = [q[0] for q in p2]; Rr = [q[1] for q in p2]; cz = .62
    def R(t):
        x, z = 0, 0; lo, hi = 0, 1.7
        for _ in range(24):
            md = (lo + hi) / 2; zz = cz + md * math.sin(t)
            if 0 <= zz <= 1.68 and abs(md * math.cos(t)) < np.interp(zz, Z, Rr): lo = md
            else: hi = md
        return lo
    T = {}
    def col(r, t, x, z):
        n = rum(x, z, 0, 5) * .06; q = r + n * .5
        if q > .955: return '#5b3a63'
        if q > .80: return mix('#f0e6c8', '#e9d6a8', (q - .8) * 5)
        c = mix('#a02c40', '#d4606a', .5 + rum(x, z, 3, 7)); d = noise.voronoi(Vector((x * 11, z * 11, 0)))[0][0]
        if d < .22 and .15 < q < .76: c = '#f0dcae'
        return mix(c, '#f0d8c0', gradino(q, .68, .8)) if q > .15 else mix('#7d1f33', c, q / .15)
    f = disco(R, mat('#ffffff', .32, vcol=True, sss=.25, coat=.35, raggio=.08, rilievo=[('dist', 11, -.4)]), col, lambda r, t, x, z: .03 * (1 - r ** 6), 48, 120, 0)
    f.location = (0, 0, cz); b = riv(pr, m)
    for v in b.data.vertices: v.co.y = abs(v.co.y) * .9
    spin([f, b], ry=.3, rx=-.12, rz=.12, loc=(.5, -.5, 0))
def melagrana():
    m = pelle('#b0303a', .38, .2, strati=[('#d8874a', 'rumore', 1.6, .55, .8), ('#8c1f30', 'rumore', 4, .55, .75)], rilievo=[('rumore', 3, .2)])
    def frutto(taglio):
        o = sfera(1, m, (0, 0, .93), (1, 1, .93), 6); O = [o]
        for i in range(6):
            f = foglia(.42, .3, mat('#b5543f', .5, strati=[('#d8a05a', 'Z', 0, .15, .42)]), 'lancia', arco=-.35, conca=.3, nv=12, nu=6); f.rotation_euler = (-.25, 0, pi / 3 * i); f.location = (.16 * math.sin(pi / 3 * i), -.16 * math.cos(pi / 3 * i), 1.8); O.append(f)
        O.append(cil(.2, 1.76, 1.92, mat('#a8423a', .5), .04)); return O
    a = frutto(0); spin(a, ry=-.2, loc=(-.35, .75, .1), sc=1.0)
    def col(r, t, x, z):
        k = (t / (2 * pi) * 5) % 1; pith = min(k, 1 - k) * r * 2.6
        if r > .94: return '#a82c38'
        if r > .86 or r < .1 or pith < .13: return '#f2dfb8'
        return '#b3203a'
    f = disco(lambda t: .93, None, col, lambda r, t, x, z: 0, 60, 150, 0); random.seed(4); O = [f]
    ar = mat('#b0142f', .12, coat=1, sss=.3, raggio=.1, strati=[('#d8405a', 'rumore', 2, .4, .7)]); s0 = sfera(.082, ar, n=3); s0.hide_render = True; s0['attrezzo'] = 1; P = []
    for _ in range(4000):
        r = math.sqrt(random.random()) * .78; t = random.random() * 2 * pi; k = (t / (2 * pi) * 5) % 1
        if r < .14 or min(k, 1 - k) * r * 2.6 < .24: continue
        x, z = r * math.cos(t), r * math.sin(t)
        if all((x - a) ** 2 + (z - b) ** 2 > .0165 for a, b in P): P.append((x, z)); c = copia(s0, (x, -.03 + random.uniform(-.02, .02), z), (random.random(), t, 0), (random.uniform(.9, 1.1), .9, random.uniform(1.0, 1.35))); c.hide_render = False; del c['attrezzo']; O.append(c)
    b = sfera(.94, m, n=6)
    for v in b.data.vertices: v.co.y = abs(v.co.y)
    O.append(b); spin(O, rx=-.35, rz=.25, loc=(.55, -.65, .85), sc=.92)
def papaya():
    def prof(z): return max(0, 1 - ((z - .85) / .85) ** 2) ** .5 * .62 if z < .85 else (.62 * max(0, 1 - ((z - .85) / 1.35) ** 2.2) ** .6)
    H = 2.18; pr = [(H * i / 40, max(.02, prof(H * i / 40))) for i in range(41)]
    sk = pelle('#d9a03a', .38, .2, strati=[('#6f8f3a', 'rumore', 1.2, .5, .75), ('#5d8034', 'Z', 0, 1.6, 2.3)])
    o = loft([(z, r, r, 2) for z, r in pr], sk); spin([o, gambo([(0, 0, 2.1), (.02, 0, 2.3)], .06)], ry=-.5, loc=(-.15, .7, .1))
    def R(t):
        lo, hi = 0, 1.5
        for _ in range(22):
            md = (lo + hi) / 2; z = .95 + md * math.sin(t)
            if 0 < z < H and abs(md * math.cos(t)) < prof(z): lo = md
            else: hi = md
        return lo
    def cav(r, t): return 1 - gradino(r, .38, .6)
    def col(r, t, x, z):
        if r > .97: return '#7d9040'
        c = mix('#ee8a3c', '#f2a24e', .5 + rum(x, z, 0, 3)); return mix(mix(c, '#e8b04c', gradino(r, .85, .97)), '#d9682e', cav(r, t) * .7)
    f = disco(R, mat('#ffffff', .3, vcol=True, sss=.3, coat=.3), col, lambda r, t, x, z: -.22 * cav(r, t), 50, 120, 0); f.location.z = .95; b = loft([(z, r, r, 2) for z, r in pr], sk)
    for v in b.data.vertices: v.co.y = abs(v.co.y) * .8
    sm = mat('#1f2320', .18, coat=1); O = [f, b]; random.seed(2); P = []
    for _ in range(900):
        t = random.random() * 2 * pi; r = math.sqrt(random.random()) * .47; q = R(t); x, z = r * q * math.cos(t), r * q * math.sin(t)
        if all((x - a) ** 2 + (z - b) ** 2 > .0095 for a, b in P): P.append((x, z)); O.append(sfera(.068, sm, (x, .13 * cav(r, 0) - .02, .95 + z), (1, 1, 1.2), 3))
    spin(O, ry=.42, rx=-.2, loc=(.35, -.3, 0))
def pomodorini():
    r = pelle('#c8301f', .16, .25, coat=.9, strati=[('#e0622a', 'rumore', 1.2, .5, .8)]); O = []
    st = [(-.75, 0, 2.05), (-.45, .0, 1.75), (.0, 0, 1.25), (.3, 0, .75), (.45, 0, .3)]; gambo(st, .045, '#5f8a35')
    for (x, z, sx, y) in ((-.75, 1.32, -.2, -.1), (.35, 1.45, .3, .1), (-.42, .78, -.3, -.35), (.78, .82, .3, -.15), (.02, .3, -.2, -.45), (.7, .28, .1, .1)):
        o = sfera(.36, r, (x, y, z), (1.03, 1.03, .95), 5); q = min(st, key=lambda p: (p[0] - x) ** 2 + (p[2] - z - .4) ** 2); gambo([q, ((q[0] + x) / 2, y / 2, (q[2] + z + .5) / 2), (x, y, z + .33)], .025, '#5f8a35'); calice(.27, (x, y - .02, z + .325), 5, (.25, sx * .4, x), .6, .26)

# ---------- verdura ----------
def foglia_sfera(R, az, m, c1, c2, nerv, larg=1.0, su=2.6, apri=.0, onda=.02, orlo=.06, seme=0, base=.12, spess=.05, ruga=0, nu=36, nv=40, bianco=0):
    """foglia avvolta su una sfera, dal torsolo in basso verso l'alto"""
    def f(u, v):
        s = 2 * u - 1; w = larg * (.25 + .75 * math.sin(pi * min(1, .12 + v * .62)) ** .8) * math.sqrt(max(0, 1 - max(0, (v - .55) / .45) ** 2)); ph = base + su * v; a = az + s * w / max(.62, math.sin(min(ph, pi - .5)))
        rr = R * (1 + apri * v ** 3 + orlo * apri * 3 * abs(s) ** 3) + onda * math.sin(s * 9 + v * 11 + seme) * (abs(s) ** 2 + v ** 3) + ruga * rum(s * 2.4, v * 5, seme, 2.4) - .02 * math.exp(-(s * 9) ** 2)
        rr += ruga * .8 * abs(math.sin((v * 8 - abs(s) * 3) * pi)) * .4
        return (rr * math.sin(ph) * math.sin(a), -rr * math.sin(ph) * math.cos(a), R - rr * math.cos(ph))
    o = griglia(nu, nv, f, m, .015)
    def c(u, v):
        s = abs(2 * u - 1); k = abs((v * 6 - s * 2.6) % 1 - .5) * 2; lat = gradino(k, .8 - bianco * .3, 1) * (1 - gradino(s, .55, .95)) * (1 - .4 * v); cen = (1 - gradino(s, .03, .13 + bianco * .16 * (1 - v))) * (1 - .55 * v)
        b = mix(c1, c2, .5 + rum(u * 2, v * 3, seme, 1.6)); b = mix(b, c2, (s ** 4) * .5); return mix(b, nerv, min(1, max(lat * (.5 + bianco), cen)))
    return tinta_uv(o, nu, nv, c)
def cespo(tipo='cappuccio'):
    m = mat('#ffffff', .42, vcol=True, sss=.2, raggio=.08, coat=.15, rilievo=[('rumore', 9, .18)])
    if tipo == 'cavolini':
        for i, (x, y, z, r, a) in enumerate(((-.62, 0, 0, .55, .3), (.6, .1, 0, .56, -.4), (.0, .35, .72, .55, .1), (.05, -.75, .0, .48, .2))):
            O = [sfera(.93, mat('#a9c26a', .5), (0, 0, 1))]
            for j in range(9): O.append(foglia_sfera(.96 + .012 * j, j * 2.4, m, '#7da046', '#a8c46a', '#e0e8b0', .85, 2.75 - .1 * j, .04 + .012 * j, .015, seme=j, nu=20, nv=24))
            spin(O, rx=.35, ry=a * 1.6, loc=(x, y, z), sc=r)
        return
    P = dict(cappuccio=('#8db58a', '#b9d6b4', '#eef2d2', .015, 0, 1.15, .05, 0), iceberg=('#86bb34', '#c6e277', '#eef5cc', .06, .07, 1.15, .16, 0), verza=('#2f6a35', '#6c9a4c', '#cfe0a0', .06, .11, 1.2, .3, .1), radicchio=('#6d1c3c', '#8c2e50', '#f3e6e0', .025, .02, 1.05, .1, .5))[tipo]
    c1, c2, nv_, onda, ruga, larg, apri, bi = P; sfera(.94, mat(c2 if tipo != 'radicchio' else '#7c2445', .5), (0, 0, 1)); O = []
    n = 11 if tipo != 'verza' else 13
    for j in range(n):
        k = j / (n - 1); O.append(foglia_sfera(.95 + .018 * j, 1.1 + j * 2.4, m, mix(c2, c1, k), mix(chiari(c2, .25), c2, k), nv_, larg, 2.85 - .95 * k ** 1.2, apri * (.1 + .9 * k ** 2), onda * (.4 + k), .5, j, ruga=ruga * (.4 + .6 * k), bianco=bi))
    if tipo in ('verza', 'iceberg', 'cappuccio'):  # due foglie esterne aperte davanti
        for a in (-.95, .85, 2.6, -2.7, 0): O.append(foglia_sfera(1.08 + .05 * (a != 0), a, m, c1, mix(c1, c2, .6), nv_, 1.0, 1.7 if a else 1.35, apri * 1.1 + .1, onda * 1.4, .25, a, ruga=ruga, bianco=bi))
    spin(tutti(), rx=.38 if tipo != 'radicchio' else .3, ry=.12)
def legaccio(z, r, m=None, ry=0): return tubo([(r * math.cos(a), r * .8 * math.sin(a), z) for a in (i * pi / 6 for i in range(12))], .035, m or mat('#c9a56a', .8), True)
def mazzo(tipo='spinaci'):
    random.seed(8)
    if tipo == 'prezzemolo':
        g = mat('#7fa84a', .5); L = mat('#3f7f2a', .45, sss=.1, strati=[('#68a63e', 'rumore', 3, .35, .65)]); cr = []
        for k in range(3):  # fogliolina riccia
            def f(u, v, k=k):
                a = (u - .5) * 2.6; r = v * .26 * (1 + .22 * math.cos(a * 9 + k)); return (r * math.sin(a), -.05 * math.sin(a * 14 + k * 2) * v - .06 * v * v, r * math.cos(a))
            q = griglia(36, 6, f, L, .008); q.hide_render = True; q['attrezzo'] = 1; cr.append(q)
        for i in range(26):
            a = random.uniform(-1, 1); y = random.uniform(-.35, .3); H = random.uniform(1.55, 1.85) - .3 * abs(a); x = a * .8
            tubo([(a * .16, y * .3, 0), (a * .2, y * .4, .75), (x, y, H)], [.024, .022, .015], g, lisc=8, ris=6)
            for j in range(11):
                th = random.uniform(-1.9, 1.9); R = random.uniform(.03, .27); c = copia(random.choice(cr), (x + R * math.sin(th), y + random.uniform(-.16, .12), H - .1 + R * math.cos(th)), (random.uniform(-.7, .5), th * .8, random.uniform(-.6, .6)), random.uniform(.75, 1.1)); c.hide_render = False; del c['attrezzo']
        legaccio(.62, .24); return
    P = dict(spinaci=(17, .82, .56, 'cuore', '#24571f', '#3f7d2c', '#9dbd6a', '#8db05a', .075, 0, .8), rucola=(15, 1.45, .52, 'ovale', '#3f8030', '#74ac48', '#cfe0a0', '#9cbb62', .03, .8, .6), bietole=(6, 1.5, .95, 'ovale', '#285f2b', '#4c8a3c', '#f3f3e4', '#f1f0e2', .07, 0, .95))[tipo]
    n, L, W, forma, c1, c2, nerv, gc, onda, lob, P_gl = P; g = mat(gc, .4, sss=.2, coat=.2)
    for i in range(n):
        a = (i / (n - 1) - .5) * 2; a = a * 1.0; y = -.32 + .5 * abs(a) + (.3 * (i % 3) if n > 8 else .35 * (i % 2)); gl = P_gl * (1 + .28 * (i % 3) if tipo == 'spinaci' else 1); th = a * (.62 if tipo != 'bietole' else .5); l = L * (1 - .1 * abs(a)) * random.uniform(.92, 1.05)
        f = foglia(l, W * random.uniform(.9, 1.05), None, forma, arco=.22 + .12 * (i % 3), onda=onda, conca=.12, nerv=nerv, c1=c1, c2=c2, lob=lob, seme=i, nv=70, nu=24)
        bx, bz = (a * .1 + math.sin(th) * gl, math.cos(th) * gl); f.rotation_euler = (.12 - y * .2, th, -a * .45); f.location = (bx, y, bz)
        if tipo == 'bietole':
            s = loft(smooth([(0, .12, .05, 2.5), (gl * .6, .1, .045, 2.5), (gl + .25, .06, .035, 2.2), (gl + l * .45, .015, .015, 2)]), g, 24); s.rotation_euler = (.12 - y * .2, th, 0); s.location = (a * .1, y - .035, 0)
        else: tubo([(a * .07, y * .4, 0), (a * .1 + math.sin(th) * gl * .5, y * .7, gl * .5), (bx, y, bz + .05)], [.035, .032, .025], g, lisc=8)
    legaccio(.42, .26 if tipo != 'bietole' else .33)
def gambi(tipo='sedano'):
    random.seed(2)
    if tipo == 'sedano':
        m = mat('#b5cf78', .38, sss=.3, coat=.25, strati=[('#7fae48', 'Z', 0, .9, 2.0), ('#e6edc4', 'Z', 0, .5, -.05)])
        for i in range(9):
            a = -pi / 2 + (i % 5 - 2) * .5 if i < 5 else -pi / 2 + (i - 6.5) * .6; R = .3 if i < 5 else .12; x, y = R * math.cos(a), R * math.sin(a); H = random.uniform(1.75, 2.05); top = 1.0 + (i % 5 - 2) * .02
            def f(u, v, x=x, y=y, a=a, H=H):
                w = .24 * (1 - .45 * v); s = (u - .5) * 2.5; d = .035 * math.cos(u * 2 * pi * 6) * .35; r = w + d; o = 1 + .7 * v ** 2; cx = x * o; cy = y * o; return (cx + r * math.sin(s) * -math.sin(a) * 1 + (r * math.cos(s) - w) * math.cos(a), cy + r * math.sin(s) * math.cos(a) + (r * math.cos(s) - w) * math.sin(a), H * v)
            o = griglia(48, 20, f, m, .05)
            for k in range(5):
                l = foglia(.42, .3, None, 'ovale', arco=.3, lob=.35, onda=.05, c1='#4f8a32', c2='#86b850', seme=i * 7 + k, nv=24, nu=12); l.location = (x * 1.75 + random.uniform(-.08, .08), y * 1.6 - .02, H - .08 + .06 * k); l.rotation_euler = (random.uniform(-.2, .3), (k - 2) * .55 + x, random.uniform(-.6, .6))
        gira(ry=24); return
    if tipo == 'porro':
        for dx, y, r0, s in ((-.0, 0, -.05, 1), (.42, .32, .1, .96)):
            O = []; m = mat('#f4f2e2', .32, coat=.3, sss=.25, strati=[('#a9cb7c', 'Z', 0, 1.0, 1.6), ('#4f8a4a', 'Z', 0, 1.55, 2.3), ('#dfe5c4', 'onda', 7, .6, 1, (1, 1, .02))])
            O.append(loft(smooth([(0, .1, .1, 2), (.05, .2, .2, 2), (.16, .24, .24, 2), (.4, .2, .2, 2), (1.6, .2, .2, 2), (1.9, .24, .2, 2)]), m))
            for i in range(6):
                sd = (-1) ** i; k = i / 5
                def f(u, v, sd=sd, k=k): w = .2 * (1 - .55 * v ** 2) ; q = (u - .5) * 2; bend = (.18 + .55 * k) * v ** 1.7; return (sd * (.03 + bend * .95) + q * w * (1 - .5 * v), -.16 + .06 * i * .8 + .12 * q * q * (1 - v) - .05 * v, 1.55 + (1.35 - .35 * k) * v - .25 * k * v * v)
                O.append(griglia(12, 24, f, mat('#8fbb6a', .4, sss=.15, coat=.2, strati=[('#3f7a45', 'Z', 0, 1.7, 2.5), ('#5e965a', 'onda', 7, .5, 1, (1, 1, .02))]), .02))
            for i in range(16): a = i * .4; O.append(tubo([(.1 * math.cos(a), .1 * math.sin(a), .04), (.17 * math.cos(a), .17 * math.sin(a), -.08), (.2 * math.cos(a) + random.uniform(-.06, .06), .2 * math.sin(a), -.24)], .009, mat('#e6dcc0', .7), lisc=5, ris=4))
            spin(O, ry=r0, loc=(dx, y, 0), sc=s)
        gira(ry=32); return
    if tipo == 'cipollotto':
        g = mat('#5f9a45', .35, coat=.3, sss=.15, strati=[('#cfe0a4', 'Z', 0, .95, .5), ('#3d7a3a', 'Z', 0, 1.4, 2.4)]); w = mat('#faf8ee', .25, coat=.5, sss=.35, strati=[('#d8e4b4', 'Z', 0, .5, .95), ('#e4dcc8', 'onda', 6, .7, 1, (1, 1, .05))])
        for k, (x, y, t) in enumerate(((-.42, 0, -.13), (.02, -.25, 0), (.45, .02, .13))):
            O = [riv([(0, .04), (.03, .13), (.18, .25), (.36, .23), (.52, .12), (.8, .095), (1.05, .1)], w)]
            for i, b in enumerate((-.32, -.1, .14, .36)): O.append(tubo([(b * .15, 0, .95), (b * .35, .05 * i - .1, 1.45), (b * 1.0, .04 * i - .1, 2.05 - .1 * abs(b)), (b * 1.5, 0, 2.5 - .35 * abs(b))], [.07, .075, .06, .02], g))
            for i in range(12): a = i * .55; O.append(tubo([(.03 * math.cos(a), .03 * math.sin(a), .02), (.1 * math.cos(a), .1 * math.sin(a), -.1), (.13 * math.cos(a), .1 * math.sin(a), -.22)], .008, mat('#e6dcc0', .7), lisc=5, ris=4))
            spin(O, ry=t, loc=(x, y, 0))
        gira(ry=26); return
    if tipo == 'asparagi':
        m = mat('#7ca24a', .4, sss=.2, coat=.2, strati=[('#e4e8cc', 'Z', 0, .55, 0), ('#5c8a3c', 'rumore', 2, .4, .7)]); mp = mat('#6b7f4a', .45, sss=.1, strati=[('#6e4f72', 'rumore', 5, .4, .65)])
        for k, (x, y) in enumerate(((-.5, .1), (-.25, .2), (0, .25), (.25, .2), (.5, .1), (-.38, -.12), (-.12, -.12), (.14, -.14), (.4, -.12), (-.24, -.34), (.02, -.36), (.27, -.33))):
            H = random.uniform(1.95, 2.2); O = [riv([(0, .105), (.02, .12), (1.3, .115), (H - .45, .105), (H - .28, .125), (H - .12, .09), (H, .015)], m, 6, 40)]
            for i in range(17):
                z = H - .5 + .5 * (i / 17) ** .9; a = i * 2.4; r = .115 * (1 - gradino(z, H - .24, H + .06)); f = foglia(.17, .11, mp, 'cuore', arco=-.2, conca=.35, nv=8, nu=6); f.rotation_euler = (-.05, 0, a); f.location = (r * math.sin(a), -r * math.cos(a), z - .02); O.append(f)
            for z, a in ((.6, .3), (1.0, -.5), (1.3, .5)): f = foglia(.16, .1, mp, 'cuore', arco=0, conca=.3, nv=8, nu=6); f.rotation_euler = (0, 0, a); f.location = (.115 * math.sin(a), -.115 * math.cos(a), z); O.append(f)
            spin(O, ry=x * .1, loc=(x * .95, y, 0))
        tubo([(.68 * math.cos(a), .02 + .52 * math.sin(a), .75) for a in (i * pi / 8 for i in range(16))], .05, mat('#b3543a', .6), True); tubo([(.67 * math.cos(a), .02 + .51 * math.sin(a), .86) for a in (i * pi / 8 for i in range(16))], .04, mat('#b3543a', .6), True); gira(ry=22)
def finocchio():
    m = mat('#f4f5e6', .3, coat=.35, sss=.35, raggio=.15, strati=[('#b4cf88', 'Z', 0, .95, 1.6), ('#e3ebcb', 'onda', 3.4, .75, 1, (1, 1, .06))])
    pr = [(0, .34), (.08, .56), (.4, .82), (.75, .8), (1.05, .56), (1.3, .4), (1.45, .36)]; S = smooth([(z, r, r, 2) for z, r in pr]); Z = [q[0] for q in S]; W = [q[1] for q in S]
    loft([(z, r, r * .68, 2) for z, r in zip(Z, W)], m)
    for i, (s, g, z1) in enumerate(((-1, 1.03, 1.42), (1, 1.06, 1.36), (-1, 1.1, 1.05), (1, 1.12, .9))):  # guaine sovrapposte
        def f(u, v, s=s, g=g, z1=z1, i=i):
            b = -.42 + .5 * v ** 1.6 + .12 * i; z = .02 + z1 * v; w = np.interp(z, Z, W) * g; a = -pi / 2 + s * (b + u * (2.3 - b)); q = min(1, u * 9); return (w * math.cos(a), w * .68 * math.sin(a) - .035 * q, z)
        griglia(40, 40, f, m, .035)
    g = mat('#9cc062', .35, coat=.3, sss=.2, strati=[('#6d9c42', 'Z', 0, 1.4, 2.1), ('#c4d99a', 'onda', 7, .6, 1, (1, 1, .05))]); fr = mat('#4f8a33', .5, strati=[('#7db04a', 'rumore', 4, .4, .6)]); random.seed(6)
    for i, (x, th, H) in enumerate(((-.36, -.42, .85), (-.12, -.12, 1.1), (.16, .15, 1.0), (.38, .45, .8))):
        x1, z1 = x + math.sin(th) * H, 1.2 + math.cos(th) * H; tubo([(x * .8, 0, 1.0), (x, 0, 1.3), (x1, 0, z1)], [.2, .15, .1], g, stondato=False)
        if i != 2:
            for k in range(46):
                t = random.uniform(-1.1, 1.1) + th; l = random.uniform(.25, .55); q = random.uniform(.7, 1.05); bx, bz = x + (x1 - x) * q, 1.2 + (z1 - 1.2) * q; tubo([(bx, -.05, bz), (bx + math.sin(t) * l * .6, -.12 + random.uniform(-.1, .2), bz + math.cos(t) * l * .5), (bx + math.sin(t) * l * 1.1, random.uniform(-.2, .2), bz + math.cos(t) * l * .8)], [.016, .016, .007], fr, lisc=5, ris=4)
def zucchina():
    m = mat('#3c6a30', .32, coat=.4, sss=.1, strati=[('#7fa552', 'onda', 3.6, .72, .95, (1, 1, .06)), ('#a8c478', 'dist', 16, .2, .1)])
    def una(loc, ry, s=1):
        o = loft(smooth([(0, .05, .05, 2), (.03, .22, .22, 2), (.2, .31, .31, 2), (1.1, .29, .29, 2, .07), (1.9, .24, .24, 2, .02), (2.15, .17, .17, 2), (2.25, .13, .13, 2)]), m)
        g = loft([(2.18, .15, .15, 1.6), (2.24, .11, .11, 1.4), (2.42, .1, .1, 1.4), (2.44, .06, .06, 1.4)], mat('#a9b878', .6)); return spin([o, g], ry=ry, loc=loc, sc=s)
    una((-.75, .35, .15), .85); una((-.95, -.1, -.35), 1.0, .97)
    def col(r, t, x, z): return '#3c6a30' if r > .95 else mix(mix('#eaf0c0', '#cfe09a', gradino(r, .6, .95)), '#d8e2a4', gradino(rum(math.cos(t) * r * 3, math.sin(t) * r * 3, 0, 3), .1, .4) * (1 if r < .55 else 0))
    for x, z, y, rz in ((.42, -.32, -.75, .3), (.95, -.3, -.5, -.3)):
        d = disco(lambda t: .33, None, col, lambda r, t, x, z: .02 * (1 - r ** 4), 24, 60, .1); d.rotation_euler = (-.5, .2, rz); d.location = (x, y, z)
def zucca():
    m = pelle('#d9782a', .38, .15, strati=[('#c05e1e', 'rumore', 2, .5, .8), ('#e8a050', 'rumore', 5, .6, .8)]); o = sfera(1, m, n=6)
    for v in o.data.vertices:
        t = math.atan2(v.co.y, v.co.x); q = abs(v.co.z); s = 1 - .15 * (1 - abs(math.cos(t * 5 + .4))) ** 1.3 * 1.0; h = math.hypot(v.co.x, v.co.y); v.co.x *= s * 1.12; v.co.y *= s * 1.12; v.co.z = v.co.z * .8 - math.copysign(.24 * math.exp(-(h / .3) ** 2), v.co.z)
    m2 = mat('#8a8a4a', .7, strati=[('#5f6a35', 'onda', 5, .4, .8, (1, 1, .2))]); g = loft(smooth([(.45, .3, .3, 2.6), (.62, .18, .18, 2.6), (.85, .13, .13, 2.6, .05), (1.08, .15, .15, 2.6, .17), (1.1, .1, .1, 2.6, .18)]), m2); gira(rx=16)
def fagiolini():
    random.seed(7); m = mat('#5c9238', .38, coat=.3, sss=.15, strati=[('#86b455', 'rumore', 2.4, .4, .7)])
    for i in range(13):
        k = i / 12 - .5; y = -.35 + .07 * (i % 6); L = random.uniform(1.0, 1.15); b = random.uniform(-.22, .22); th = random.uniform(-.18, .18); O = []
        pts = [(-L, 0, 0), (-L * .85, 0, b * .15), (-L * .4, 0, b * .8), (0, 0, b), (L * .4, 0, b * .75), (L * .9, 0, b * .1), (L * 1.02, 0, -b * .1)]; O.append(tubo(pts, [.02, .06, .075, .078, .075, .06, .03], m)); O.append(tubo([(L * 1.0, 0, -b * .1), (L * 1.1, 0, -b * .2), (L * 1.2, .02, -b * .15 + .03)], [.035, .02, .012], mat('#7d9a4a', .6)))
        spin(O, ry=th + (.0), loc=(k * .1, y, k * .85))
    tubo([(.12 * 1.0 * math.cos(a) * .6, .1 + .62 * math.sin(a), .56 * math.cos(a)) for a in (i * pi / 8 for i in range(16))], .035, mat('#c9a56a', .8), True); gira(ry=-32)
def carciofo():
    m = mat('#6f8f4a', .5, sss=.1, strati=[('#93ad66', 'rumore', 3, .4, .7), ('#6d4a72', 'rumore', 1.5, .6, .8)], rilievo=[('onda', 9, .2, (1, 1, .1))]); sfera(.72, m, (0, 0, .95), (1, 1, 1.05), 5); random.seed(1)
    n = 58
    for i in range(n):
        q = i / (n - 1); ph = .55 + 2.25 * (1 - q) ; ph = pi - (.35 + 2.15 * q); a = i * 2.39996; R = .74 + .05 * q; L = .62 + .18 * q; x, z = R * math.sin(ph), .95 - R * 1.05 * math.cos(pi - ph) * -1
        f = foglia(L, .56 + .16 * q, mat('#ffffff', .5, vcol=True), 'cuore', arco=-.55 if q > .2 else -.7, conca=.42, nv=16, nu=10, punta=2.2, nerv='#8fa760', c1='#66883f', c2='#93ad62', seme=i)
        for j, d in enumerate(f.data.color_attributes['tinta'].data): v = (j // 11) / 16; c = mix('#a8bb7a', '#5f8240', gradino(v, 0, .45)); c = mix(c, '#6d4a62', gradino(v, .72, 1) * .75); d.color = lin(c)
        incl = -(ph - pi / 2) * .92 - .1; e = spin([f], rx=incl - .0); e.location = (0, 0, 0); e2 = spin([e], rz=a); ax = Vector((math.sin(ph) * R, 0, 0)); e.location = (0, -R * math.sin(ph), .95 + R * 1.05 * math.cos(ph) * 1.0)
    g = tubo([(0, 0, .3), (0, 0, 0), (.08, 0, -.5)], .15, mat('#8fa35a', .6, rilievo=[('onda', 8, .3, (1, 1, .1))]), stondato=False); gira(rx=10, ry=14)
def radice(tipo='ravanelli'):
    if tipo == 'ravanelli':
        m = mat('#c22f55', .22, coat=.7, sss=.25, strati=[('#f8f1ea', 'Z', 0, .16, .0), ('#dd5a78', 'rumore', 2, .5, .8)])
        for x, y, s, ry in ((-.55, 0, 1, -.22), (.5, .1, .98, .22), (0, -.45, 1.05, 0)):
            O = [riv([(-.55, .01), (-.35, .018), (-.12, .04), (.02, .18), (.3, .42), (.55, .42), (.75, .25), (.82, .1)], m)]
            for i, a in enumerate((-.45, 0, .42)): f = foglia(.95, .42, None, 'cucchiaio', arco=.18, lob=.25, onda=.05, seme=i + x, c1='#3f7f2e', c2='#74ab48'); f.rotation_euler = (.08 * (i - 1), a, 0); f.location = (a * .1, .03 * i, .95); O.append(f); O.append(tubo([(0, 0, .74), (a * .1, .02 * i, .95), (a * .45, .02 * i, 1.35)], [.045, .035, .02], mat('#a9c878', .4)))
            spin(O, ry=ry, loc=(x, y, 0), sc=s)
    else:
        m = mat('#5c1f3a', .5, coat=.15, sss=.1, strati=[('#7c3350', 'rumore', 3, .4, .7), ('#3f1428', 'onda', 3, .6, 1, (.1, .1, 1))], rilievo=[('rumore', 6, .2)]); O = [riv([(-.62, .01), (-.4, .03), (-.15, .09), (.02, .3), (.35, .68), (.7, .7), (1.0, .42), (1.12, .16)], m)]
        for i, a in enumerate((-.55, -.2, .15, .5)):
            f = foglia(1.15, .62, None, 'ovale', arco=.2, onda=.06, seme=i, c1='#2f6a2f', c2='#5f9a42', nerv='#b83a5c'); f.rotation_euler = (.1 * (i % 2), a, 0); f.location = (math.sin(a) * .55, .05 * i - .1, 1.0 + math.cos(a) * .5); O.append(f); O.append(tubo([(a * .1, 0, 1.05), (math.sin(a) * .5, .05 * i - .1, 1.05 + math.cos(a) * .5), (math.sin(a) * .95, .05 * i - .16, 1.05 + math.cos(a) * 1.0)], [.06, .045, .02], mat('#a02c50', .35, coat=.3)))
        spin(O, loc=(-.2, .1, 0))
        def col(r, t, x, z): k = .5 + .5 * math.cos(r * 21); return '#4a1830' if r > .95 else mix('#7d1840', '#a8325c', k)
        d = disco(lambda t: .46, mat('#ffffff', .25, vcol=True, coat=.6, sss=.2), col, None, 40, 80, .14); d.rotation_euler = (-.35, 0, -.25); d.location = (.62, -.75, .2)

# ---------- latticini e freschi ----------
def cartone(col='#7fa3bf', sim='Glass_of_milk', tappo='#c0573f', v='tetto', base='#f7f3ea', **k):
    """v: tetto (cartone col tetto a spiovente e tappo), mattone (cartoncino basso con tappo)"""
    H, W = dict(tetto=(1.55, .5), mattone=(1.75, .52), panna=(1.2, .62))[v]; D = W * (1 if v != 'mattone' else .72)
    zl = H * .13 + .02; m = mat(base, .42, coat=.15, **lab(sim, (-W * .86, W * .86, zl, min(H * .855, zl + W * 2.0)), col, k.pop('fondo', '#fffdf8'), **k)); b = mat(col, .42, coat=.15); O = [scatola(W * 2, D * 2, H, m, .025, 3), scatola(W * 2.012, D * 2.012, H * .11, b, .02, 3), scatola(W * 2.012, D * 2.012, H * .13, b, .02, 3, (0, 0, H * .87))]
    if v in ('tetto', 'panna'):
        t = W * .85; vs = [(-W, -D, H), (W, -D, H), (W, D, H), (-W, D, H), (-W, -.03, H + t), (W, -.03, H + t), (W, .03, H + t), (-W, .03, H + t)]
        O.append(smussa(mesh(vs, [(0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7), (4, 5, 6, 7)], b, False), .02, 3)); O.append(scatola(W * 2, .07, .2, b, .02, 3, (0, 0, H + t - .02)))
        c = ribs(0, .16, .19, mat(tappo, .35, coat=.3)); c.rotation_euler = (math.atan2(t, D), 0, 0); c.location = (0, -D * .52, H + t * .5); O.append(c)
    else: O.append(scatola(W * 2, D * 2, .03, b, .01, 2, (0, 0, H))); O.append(ribs(H + .02, H + .24, .19, mat(tappo, .35, coat=.3), cx=-W * .35))
    spin(O, rz=math.radians(-24))
def basilico(loc, s=.5, rot=(0, 0, 0)):
    O = []
    for a, l in ((-1.0, 1), (.9, .95), (0, .8)): f = foglia(l, .62 * l, mat('#ffffff', .32, vcol=True, coat=.3, sss=.15), 'ovale', arco=.5, conca=.28, c1='#2f7a2c', c2='#5da544', nerv='#8fc26a', seme=a, nv=24, nu=14); f.rotation_euler = (.5, a, 0); O.append(f)
    return spin(O, *rot, loc=loc, sc=s)
def bianco(**k): return mat('#fbf8ef', .22, coat=.4, sss=.5, raggio=.2, strati=[('#efe8d6', 'rumore', 2, .45, .8)], rilievo=[('rumore', 2.2, .25)], **k)
def mozzarella(bufala=False):
    m = bianco()
    if not bufala:
        o = sfera(.92, m, (-.22, .3, .8), (1, 1, .87), 6); gonfia(o, .05, 1.2, 2)
        for i, (x, y) in enumerate(((.62, -.35), (.95, -.75))):
            d = disco(lambda t: .74 + .02 * math.sin(3 * t + i), m, None, lambda r, t, x, z: .02 * rum(x, z, i, 3) + .03 * (1 - r ** 5), 24, 80, .17); d.rotation_euler = (-1.0 + .15 * i, 0, .15); d.location = (x, y, .32 - .12 * i)
        basilico((-.3, -.45, 1.3), .62, (-.5, 0, .3))
    else:
        g = mat('#6f93ad', .18, coat=.8); R = lambda z: .55 + .62 * math.sqrt(max(0, z) / .85); b = loft([(z, R(z) * 1.0, R(z), 2) for z in (0, .02, .06, .12, .2, .3, .42, .55, .7, .85)] + [(z, R(z) - .05, R(z) - .05, 2) for z in (.85, .8, .7)], g); cil(.6, -.08, .04, g)
        cil(1.1, .6, .72, mat('#eef0ea', .1, coat=1, sss=.3), .02)
        for x, y, z, r in ((-.42, .1, .85, .52), (.48, .15, .85, .5), (.02, -.45, .82, .47)): gonfia(sfera(r, m, (x, y, z), (1, 1, .9), 5), .04, 1.5, r * 9)
        basilico((.05, -.25, 1.25), .55, (-.4, 0, .2)); gira(rx=14)
def carne(c='#b8404a', gr='#ecc9bd', fino=3.5, soglia=(.6, .72), st=None): return mat(c, .3, coat=.45, sss=.25, raggio=.08, strati=[(scuri(c, .15), 'rumore', 1.7, .5, .8), (gr, 'rumore', fino, *soglia, st)], rilievo=[('rumore', 5, .3)])
def vassoio(col='#2f3a38', W=1.2, D=.85, h=.3):
    a = loft([(0, W * .88, D * .85, 5), (.03, W * .92, D * .9, 5), (h, W, D, 5), (h + .03, W + .08, D + .08, 5), (h, W + .09, D + .09, 5)], mat(col, .4, coat=.2)); loft([(h - .1, W - .06, D - .06, 5), (h - .02, W - .04, D - .04, 5)], mat(scuri(col, .1), .6)); return a
def vaschetta(tipo):
    random.seed(3)
    if tipo == 'stracchino':
        vassoio('#7fa9c4', 1.05, .9, .34); o = scatola(1.75, 1.45, .5, mat('#fbf8ee', .2, coat=.5, sss=.5, raggio=.2, strati=[('#f0e8d2', 'rumore', 1.5, .45, .8)], rilievo=[('rumore', 1.8, .35)]), .16, 6, (0, 0, .28))
        s = foglia(1.0, .5, mat('#fbf8ee', .2, coat=.5, sss=.5), 'ovale', arco=.8, conca=.25); s.rotation_euler = (1.35, .9, 0); s.location = (.2, -.5, .85); bpy.data.objects.remove(s)
        c = foglia(.95, .5, None, 'ovale'); bpy.data.objects.remove(c); basilico((-.1, -.2, .8), .5, (-.9, 0, .2)); gira(rx=30, rz=-14); return
    if tipo == 'macinato':
        vassoio('#efece4', 1.15, .85, .3); m = carne('#b8343a', '#ecb9ad', 6, (.58, .66))
        for i in range(230):
            a = random.random() * 2 * pi; r = math.sqrt(random.random()); x, y = 1.0 * r * math.cos(a), .7 * r * math.sin(a); z = .28 + .42 * (1 - r * r) ** .7 * random.uniform(.75, 1.05); b = random.uniform(0, pi); l = random.uniform(.12, .26); dx, dy = l * math.cos(b), l * math.sin(b)
            tubo([(x - dx, y - dy, z - .04), (x + .04 * random.uniform(-1, 1), y + .05, z + .03), (x + dx, y + dy, z - .05)], .058, m, lisc=5, ris=6)
        gira(rx=30, rz=-14)
    if tipo == 'spezzatino':
        vassoio('#2f3a38', 1.15, .85, .3); m = carne('#9c2a30', '#e8bfae', 2.6, (.6, .68))
        for x, y, z, s in ((-.7, .35, .3, .5), (-.1, .4, .3, .52), (.5, .38, .3, .5), (.85, -.05, .28, .42), (-.78, -.25, .3, .48), (-.2, -.3, .3, .5), (.38, -.35, .3, .48), (-.4, .05, .68, .48), (.2, .08, .7, .5)):
            o = scatola(s, s * .95, s * .85, m, .09, 5, (x, y, z)); o.rotation_euler = (random.uniform(-.15, .15), random.uniform(-.15, .15), random.uniform(-.7, .7)); gonfia(o, .04, 3, x)
        gira(rx=30, rz=-14)
    if tipo == 'tacchino':
        vassoio('#4f6b5a', 1.2, .85, .3); 
        for i in range(4):
            x = -.55 + i * .36
            def R(t, i=i): return (.62 + .05 * math.sin(2 * t + i) + .03 * math.sin(5 * t)) * (1.0 if True else 1)
            d = disco(R, mat('#ffffff', .28, vcol=True, coat=.4, sss=.35, raggio=.1), lambda r, t, x, z, i=i: mix(mix('#efb9a8', '#e8a594', .5 + rum(x * 1.0, z * 4, i, 2)), '#f8e4d6', gradino(rum(x * 1.2, z * 5, i + 4, 2.2), .15, .4) * .6), lambda r, t, x, z, i=i: .05 * math.sin(3 * x + i) + .03 * (1 - r ** 6), 30, 90, .09); d.rotation_euler = (-1.0, 0, .08 * i - .1); d.location = (x, .0 - .03 * i, .45 + .06 * i)
        e = rametto(.75, 12); spin(e, rx=-1.0, ry=1.0, loc=(-.2, -.45, .75)); gira(rx=32, rz=-12)
def spicchio(tipo='parmigiano'):
    P = dict(parmigiano=dict(c='#eed08a', c2='#f7e3ae', cr='#c08a3a', A=.75, h=1.05, st=[('#fbf0cc', 'dist', 9, .25, .1), ('#dcb868', 'rumore', 3, .5, .8)], ril=[('dist', 6, .5), ('rumore', 9, .5)]),
             pecorino=dict(c='#f6ecd0', c2='#efe0b8', cr='#4a3a2e', A=.95, h=.85, st=[('#e8d8ac', 'rumore', 2.5, .5, .8), ('#e4d2a2', 'dist', 7, .12, .07)], ril=[('rumore', 5, .3)]),
             gorgonzola=dict(c='#f7f0da', c2='#efe6c6', cr='#c9a878', A=.85, h=1.0, st=[('#5f7f78', 'rumore', 3.2, .57, .66), ('#3f6660', 'rumore', 5, .62, .7)], ril=[('rumore', 4, .5)]))[tipo]
    A, h, R = P['A'], P['h'], 2.0; n = 28; v = []; m = mat(P['c'], .5, sss=.25, raggio=.12, strati=P['st'], rilievo=P['ril'])
    ar = [(-A / 2 + A * i / n) for i in range(n + 1)]; giu = [(0, 0)] + [(R * math.sin(a), R * math.cos(a)) for a in ar]
    def pr(R0, R1, z0, z1, m):
        if R0 == 0: b = [(0, 0)] + [(R1 * math.sin(a), R1 * math.cos(a)) for a in ar]
        else: b = [(R0 * math.sin(a), R0 * math.cos(a)) for a in ar] + [(R1 * math.sin(a), R1 * math.cos(a)) for a in ar[::-1]]
        k = len(b); V = [(x, y, z0) for x, y in b] + [(x, y, z1) for x, y in b]; F = [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))] + [(i, i + k, (i + 1) % k + k, (i + 1) % k) for i in range(k)]
        return mesh(V, F, m, False)
    a = smussa(pr(0, R - .06, .03, h - .03, m), .03, 3); cm = mat(P['cr'], .45, coat=.25, strati=[(scuri(P['cr'], .3), 'rumore', 5, .45, .7)] + ([('#7a4f1e', 'dist', 14, .16, .1)] if tipo == 'parmigiano' else []))
    c = smussa(pr(R - .07, R, 0, h, cm), .02, 3); O = [a, c]
    if tipo != 'parmigiano': O += [smussa(pr(0.02, R - .03, z, z + .04, mat(P['cr'] if tipo == 'pecorino' else '#d9bd90', .5, strati=[(chiari(P['cr'], .3), 'rumore', 4, .5, .7)])), .01, 2) for z in (0, h - .04)]
    if tipo == 'gorgonzola': bpy.data.objects.remove(O.pop())
    if tipo == 'pecorino': pass
    if tipo == 'parmigiano':
        for x, y, z, s in ((.3, -1.1, .0, .3), (-.12, -.75, 0, .19), (.78, -1.5, 0, .16)): o = sfera(s, m, (x, y, z + s * .5), (1.1, .9, .75), 3); gonfia(o, s * .8, 2.2, x); O.append(o)
    for o in O:
        if tipo != 'parmigiano' or o in O[:2]: o.rotation_euler.z = math.radians(-112)
    gira(rx=16)
def provola():
    m = mat('#e8c070', .32, coat=.5, sss=.3, raggio=.15, strati=[('#c98a3c', 'rumore', 1.6, .5, .8), ('#b87a30', 'Z', 0, .35, -.1)], rilievo=[('rumore', 2, .2)]); o = riv([(0, .1), (.04, .4), (.3, .8), (.75, .88), (1.15, .62), (1.38, .3), (1.46, .22), (1.55, .3), (1.72, .36), (1.9, .27), (1.97, .05)], m); gonfia(o, .04, 1.4, 3)
    c = mat('#b89a62', .85, rilievo=[('onda', 14, .5)]); 
    for z in (1.43, 1.48): tubo([(.245 * math.cos(a), .245 * math.sin(a), z) for a in (i * pi / 6 for i in range(12))], .035, c, True)
    tubo([(.0, -.26, 1.46), (.35, -.3, 1.6), (.5, -.1, 2.0), (.25, 0, 2.35), (-.1, -.05, 2.2), (-.1, -.25, 1.5)], .03, c)
    for a in (-.6, 0, .6, 1.2, -1.2): tubo([((np.interp(z, [0, .04, .3, .75, 1.15, 1.38], [.1, .4, .8, .88, .62, .3]) + .015) * math.sin(a), -(np.interp(z, [0, .04, .3, .75, 1.15, 1.38], [.1, .4, .8, .88, .62, .3]) + .015) * math.cos(a), z) for z in (.02, .15, .3, .5, .75, .95, 1.15, 1.3, 1.42)], .018, c)
def petto_pollo():
    m = mat('#eeb9a4', .25, coat=.45, sss=.4, raggio=.15, strati=[('#f6d8c8', 'rumore', 1.6, .5, .72, (.5, 1, 2.6)), ('#e29a88', 'rumore', 1.6, .52, .8)], rilievo=[('onda', 1.5, .2, (.35, 1, 1.3)), ('rumore', 4, .15)])
    def fil(loc, rot, s, k):
        o = sfera(1, m, n=6)
        for v in o.data.vertices:
            x, y, z = v.co; u = (x + 1) / 2; w = .78 * (1 - .62 * u ** 1.6) + .08 * math.sin(3 * u); v.co = (x * 1.25, y * .38 * (1 - .4 * u), z * w + .16 * math.sin(u * 2.6 + k) * 1)
        gonfia(o, .07, 1.3, k); return spin([o], *rot, loc=loc, sc=s)
    fil((-.1, .45, 1.15), (-.2, -.5, .1), 1, 1); fil((.15, -.15, .65), (-.3, -.22, -.05), 1.0, 2.2); O = rametto(1.0, 14); spin(O, ry=1.15, rx=-.2, loc=(-.55, -.75, .45))
def salsiccia(tipo='salsiccia'):
    if tipo == 'salsiccia':
        m = mat('#b5544a', .22, coat=.7, sss=.3, strati=[('#e6b0a0', 'rumore', 6, .56, .66), ('#8f3a34', 'rumore', 2.5, .5, .8)], rilievo=[('rumore', 5, .25)]); c = mat('#e8dcc0', .8)
        P = [((-1.05, 0, 1.55), (-.75, -.05, 1.95), (0, -.08, 2.05), (.75, -.05, 1.85), (1.02, 0, 1.45)), ((1.02, 0, 1.3), (.75, -.12, .92), (0, -.2, .88), (-.75, -.12, 1.05), (-1.05, 0, .82)), ((-1.05, 0, .68), (-.75, -.2, .28), (0, -.3, .15), (.75, -.2, .3), (1.1, -.05, .65))]
        for p in P: tubo(p, [.1, .27, .3, .27, .1], m)
        for a, b in ((P[0][4], P[1][0]), (P[1][4], P[2][0])): tubo([a, tuple((x + y) / 2 for x, y in zip(a, b)), b], .06, m); q = [(x + y) / 2 for x, y in zip(a, b)]; [tubo([(q[0] + .09 * math.cos(t), .09 * math.sin(t), q[2] + dz) for t in (i * pi / 4 for i in range(8))], .022, c, True) for dz in (-.025, .025)]
        for e in (P[0][0], P[2][4]): tubo([(e[0] - .06, e[1] - .06, e[2] - .02), (e[0], e[1] - .13, e[2] + .02), (e[0] + .07, e[1] - .05, e[2] + .03)], .025, c); tubo([e, (e[0] * 1.08, e[1], e[2] - .14)], .04, m)
    else:
        m = mat('#c4633c', .2, coat=.8, sss=.3, strati=[('#d98452', 'rumore', 1.5, .4, .7)])
        for x, y, z, b in ((0, .35, .62, .1), (.05, -.02, .3, .12), (0, -.35, -.02, .14), (.02, .1, .92, .09)):
            tubo([(-1.05 + x, y, z + b), (-.5 + x, y - .03, z), (.5 + x, y - .03, z), (1.05 + x, y, z + b)], [.2, .235, .235, .2], m)
            for s in (-1, 1): tubo([(s * 1.2 + x, y, z + b * 1.15), (s * 1.3 + x, y, z + b * 1.3)], [.045, .02], m)
        gira(ry=-24, rx=10)
def arrosto():
    m = mat('#8a4a28', .38, coat=.4, sss=.1, strati=[('#c07a40', 'rumore', 1.6, .5, .75), ('#4f2614', 'rumore', 3.5, .55, .75)], rilievo=[('rumore', 3, .7), ('rumore', 9, .3)]); L = 1.25
    o = loft(smooth([(-L, .3, .28, 2), (-L + .06, .55, .5, 2), (-L + .3, .7, .64, 2.2), (0, .74, .68, 2.2), (L - .1, .72, .66, 2.2), (L, .7, .64, 2.2)]), m); sp = [-.85, -.42, 0, .42, .85]
    for v in o.data.vertices: k = min(abs(v.co.z - s) for s in sp); f = 1 - .09 * math.exp(-(k / .07) ** 2); v.co.x *= f; v.co.y *= f
    gonfia(o, .06, 1.8, 2); c = mat('#eadfc6', .8); O = [o]
    for s in sp: O.append(tubo([(.715 * math.cos(a), .655 * math.sin(a), s) for a in (i * pi / 8 for i in range(16))], .028, c, True))
    O.append(tubo([(0, -.72, z) for z in (-1.1, -.6, 0, .6, 1.1)], .028, c))
    d = disco(lambda t: .67 + .02 * math.sin(3 * t), mat('#ffffff', .35, vcol=True, coat=.3, sss=.2), lambda r, t, x, z: mix(mix('#d49a7c', '#c28266', .5 + rum(x, z, 0, 4)), '#7d4426', gradino(r, .82, .98)), None, 30, 80, 0); d.rotation_euler = (pi / 2, 0, 0); d.scale = (1, .93, 1); d.location = (0, 0, L + .015); O.append(d); e = spin(O, ry=math.radians(68), rz=.0); bpy.context.view_layer.update()
    e.rotation_euler = (0, math.radians(82), math.radians(-32)); r = rametto(1.1, 15); spin(r, ry=1.35, rx=-.4, loc=(-.75, -.85, -.55))
def fetta(R, col, onda=.1, seme=0, sp=.035, rug=None):
    return disco(R, mat('#ffffff', .3, vcol=True, coat=.4, sss=.3, raggio=.06), col, lambda r, t, x, z: onda * (math.sin(x * 3.2 + seme) * .6 + math.sin(z * 2.6 + x * 1.7 + seme * 2)) * (.3 + .7 * r), 44, 150, sp)
def fette(tipo):
    if tipo == 'cotto':
        R = lambda t: (.95 * math.cos(t) * (1 + .1 * math.sin(t)), .78 * math.sin(t) + .08 * math.cos(2 * t))
        def col(r, t, x, z): c = mix('#eda6a0', '#f3bfb6', .5 + rum(x, z, 1, 3)); s = gradino(math.sin(x * 2.2 + z * 5 + rum(x, z, 2, 2) * 3), .93, 1); c = mix(c, '#f8dcd2', s * .7); return mix(c, '#fbf0e2', gradino(r, .87, .9)) if math.sin(t) > -.35 else c
        P = [((-.45, .25, 1.45), -.25), ((.4, .05, 1.1), .1), ((-.2, -.2, .72), -.1)]
    elif tipo == 'crudo':
        R = lambda t: (1.15 * math.cos(t) * (1 + .2 * math.sin(t)), .62 * math.sin(t) + .16 * math.cos(2 * t))
        def col(r, t, x, z): c = mix('#a5323c', '#c4565a', .5 + rum(x * .6, z * 2, 1, 3)); c = mix(c, '#efc0b4', gradino(rum(x * .8, z * 3, 5, 1.8), .22, .34)); return mix(c, '#fbeedd', gradino(r, .70 + .1 * math.cos(t * 3), .78 + .1 * math.cos(t * 3))) if math.sin(t) > 0 else mix(c, '#7c2028', gradino(r, .93, 1))
        P = [((-.25, .3, 1.5), -.3), ((.25, .05, 1.05), .12), ((-.1, -.2, .6), -.08)]
    elif tipo == 'mortadella':
        random.seed(5); Q = [(random.uniform(-.85, .85), random.uniform(-.85, .85), random.uniform(.05, .085), random.uniform(0, 1.5)) for _ in range(34)]; Q2 = [(random.uniform(-.8, .8), random.uniform(-.8, .8)) for _ in range(9)]; R = lambda t: .9
        def col(r, t, x, z):
            if r > .975: return '#b8655c'
            for a, b, s, k in Q:
                dx, dz = x - a, z - b; u = dx * math.cos(k) + dz * math.sin(k); w = dz * math.cos(k) - dx * math.sin(k)
                if max(abs(u), abs(w)) < s and r < .93: return '#fbf0e6'
            for a, b in Q2:
                if ((x - a) / .06) ** 2 + ((z - b) / .045) ** 2 < 1: return '#8fa04a'
            return mix('#e79c98', '#eeb0a8', .5 + rum(x, z, 0, 6))
        P = [((-.5, .3, 1.5), .0), ((.5, .1, 1.2), .5), ((-.12, -.2, .75), 1.1)]
        O = []
        for i, (l, a) in enumerate(P): d = disco(R, mat('#ffffff', .3, vcol=True, coat=.4, sss=.3, raggio=.06), col, lambda r, t, x, z, i=i: .06 * (math.sin(x * 3 + i) + math.sin(z * 3)) * r, 110, 260, .04); d.location = l; d.rotation_euler = (-.12, a * .35, 0)
        return
    elif tipo == 'bresaola':
        R = lambda t: .62 + .03 * math.sin(3 * t)
        def col(r, t, x, z): c = mix('#7a1c28', '#96303a', .5 + rum(x, z, 1, 4)); c = mix(c, '#c27a78', gradino(rum(x, z, 7, 3.2), .28, .36) * .8); return mix(c, '#4a1018', gradino(r, .92, 1))
        P = [((-.62, .3, 1.6), 0), ((.55, .3, 1.6), 1), ((-.95, .1, .85), 2), ((.05, 0, 1.0), .5), ((.98, .1, .82), 1.5), ((-.4, -.25, .4), 2.2), ((.6, -.25, .38), .7)]
    elif tipo == 'salmone':
        R = lambda t: (1.2 * math.cos(t) * (1 - .12 * math.sin(2 * t)), .55 * math.sin(t) * (1 + .15 * math.cos(t)))
        def col(r, t, x, z): c = mix('#ea7a48', '#f09a68', .5 + rum(x, z, 1, 3)); k = math.sin((x * .9 + 2.2 * abs(z) + .12 * rum(x, z, 2, 2)) * 13); return mix(mix(c, '#f9d3b4', gradino(k, .72, .98) * .85), '#d8602f', gradino(r, .95, 1) * .5)
        P = [((-.2, .3, 1.5), -.25), ((.2, .05, 1.05), .15), ((-.1, -.2, .6), -.12)]
    for i, (l, a) in enumerate(P): d = fetta(R, col, .13 if tipo in ('crudo', 'salmone') else .07, i * 1.7); d.location = l; d.rotation_euler = (-.12, a * (1 if tipo != 'bresaola' else .2), 0)
    if tipo == 'salmone': spin(rametto(.9, 14, '#5c8a4a', '#8fb870', .16), ry=1.2, loc=(.05, -.5, .35)); return
def salame_i(tipo='salame'):
    L = 1.35 if tipo == 'salame' else .95; W = .5 if tipo == 'salame' else .68; c = mat('#d8c49a', .8); nd = tipo != 'salame'
    m = mat('#e6dccb', .75, strati=[('#c4a488', 'rumore', 2.2, .45, .7), ('#9c6a58', 'rumore', 4, .58, .72)], rilievo=[('rumore', 4, .5)]) if not nd else mat('#a33a24', .4, coat=.3, strati=[('#c8602f', 'rumore', 2, .45, .7), ('#7a2416', 'rumore', 5, .55, .7)], rilievo=[('rumore', 3, .5)])
    o = loft(smooth([(-L, .06, .06, 2), (-L + .06, W * .55, W * .55, 2), (-L + .3, W * .95, W * .95, 2), (0, W, W, 2), (L - .2, W * .97, W * .97, 2), (L - .19, W * .97, W * .97, 2)]), m); gonfia(o, .035, 2, 1); O = [o]
    sp = [-.95, -.5, -.05, .4, .85] if not nd else [-.6, -.2, .2, .55]
    for s in sp: O.append(tubo([(W * 1.02 * math.cos(a), W * 1.02 * math.sin(a), s + .02 * math.sin(3 * a)) for a in (i * pi / 8 for i in range(16))], .024, c, True))
    for a in (0, pi / 2, pi, -pi / 2): O.append(tubo([(W * k * math.cos(a), W * k * math.sin(a), z) for k, z in ((.35, -L + .02), (.99, -L + .32), (1.03, 0), (1.0, L - .22))], .024, c))
    O.append(tubo([(0, 0, -L), (0, 0, -L - .14)], .05, c)); O.append(tubo([(0, 0, -L - .12), (.18, 0, -L - .3), (0, 0, -L - .48), (-.18, 0, -L - .3), (0, 0, -L - .13)], .022, c))
    random.seed(9); Q = [(random.uniform(-.5, .5), random.uniform(-.5, .5), random.uniform(.018, .045)) for _ in range(80 if not nd else 0)]
    def col(r, t, x, z):
        if r > .95: return '#d9c8b0' if not nd else '#8a2f1c'
        for a, b, s in Q:
            if (x - a) ** 2 + ((z - b) * 1.3) ** 2 < s * s: return '#f6e4d4'
        return mix('#9c2f32', '#b84a46', .5 + rum(x, z, 0, 5)) if not nd else mix('#c23f1e', '#df6a30', .5 + rum(x, z, 0, 7))
    fm = mat('#ffffff', .35, vcol=True, coat=.3, sss=.2, rilievo=[('rumore', 9, .6)] if nd else ()); d = disco(lambda t: W * .97, fm, col, (lambda r, t, x, z: .05 * rum(x, z, 0, 6) * (1 - r)) if nd else None, 60, 160, 0); d.rotation_euler = (pi / 2, 0, 0); d.location = (0, 0, L - .185); O.append(d); e = spin(O); e.rotation_euler = (0, math.radians(68), math.radians(-38)); e.location = (-.1, .3, 0)
    if not nd:
        for x, y, z, rz in ((.55, -1.0, -.62, .25), (.95, -1.15, -.72, -.05)): q = disco(lambda t: W * .97, fm, col, None, 60, 160, .05); q.rotation_euler = (-.55, 0, rz); q.location = (x, y, z)
def trancio_salume(tipo):
    if tipo == 'speck': W, H, D = 1.9, 1.0, .9
    else: W, H, D = 2.0, .95, .8
    cr = mat('#4a241a', .55, strati=[('#7a3f28', 'rumore', 3, .45, .7), ('#241410', 'rumore', 7, .55, .7)], rilievo=[('rumore', 6, .7)]) if tipo == 'speck' else mat('#3a2f28', .7, strati=[('#6b5444', 'cella', 14, .5, .9), ('#1f1a17', 'dist', 14, .5, .9)], rilievo=[('dist', 14, -.9)])
    def sag(t):
        x = W / 2 * math.copysign(abs(math.cos(t)) ** .62, math.cos(t)); z = H / 2 * math.copysign(abs(math.sin(t)) ** .62, math.sin(t))
        if tipo != 'speck': z *= .62 + .38 * (x / W + .5) * 1.25; z += .1 * math.cos(x * 1.5)
        else: z *= .92 + .1 * math.sin(x * 2)
        return x * 1.0, z + .05 * math.sin(x * 3)
    pts = [sag(2 * pi * i / 100) for i in range(100)]; o = sagoma(pts, D, cr, .07); gonfia(o, .02, 3, 1)
    def col(r, t, x, z):
        k = z / H + .5 + .07 * math.sin(x * 2.6) + .04 * rum(x, z, 0, 3)
        if tipo == 'speck': c = mix('#9a2f34', '#b84a48', .5 + rum(x * .7, z * 2, 0, 3)); c = mix(c, '#f6e2cf', gradino(k, .74, .77)); c = mix(c, '#f3d9c6', gradino(math.sin(k * 16 + x), .86, .97) * (1 if k < .7 else 0)); return mix(c, '#6a2a22', gradino(r, .93, .99))
        c = mix('#f8e8d8', '#f3dccb', .5 + rum(x, z, 0, 3)); c = mix(c, '#c05a58', gradino(k, .42, .45) * (1 - gradino(k, .56, .6))); c = mix(c, '#cf7a72', (gradino(k, .68, .7) * (1 - gradino(k, .74, .76))) * gradino(x, -.6, 0)); return mix(c, '#5a4438', gradino(r, .95, 1))
    def rg(t): x, z = sag(t); return (x * .965, z * .955)
    d = disco(rg, mat('#ffffff', .32, vcol=True, coat=.35, sss=.3), col, lambda r, t, x, z: .015 * rum(x, z, 0, 4), 70, 200, 0); d.location.y = -D / 2 - .05; e = spin([o, d]); e.rotation_euler = (0, 0, math.radians(-30)); gira(rx=16, ry=-6)
def trancio_pesce(tipo):
    P = dict(salmone=('#ea7748', '#f2966a', '#f8d2b6', '#aab4ba', '#5f6d74', '#b9c0c4'), merluzzo=('#f6efe2', '#fbf8f0', '#d8c9b4', '#a3a78f', '#5f6450', '#b5b7a2'), tonno=('#9c2030', '#b43a46', '#d98a8c', '#3f4f63', '#27323f', '#4a5a6e'))[tipo]; c1, c2, li, sk, sk2, bd = P
    if tipo == 'tonno':  # trancio di lombo: triangolo morbido, anelli e parte scura
        def R(t): r = .92 + .13 * math.cos(3 * (t - pi / 2)) + .04 * math.cos(2 * t); return (r * math.cos(t) * 1.14, r * math.sin(t) * .98)
    else:
        def R(t): s = math.sin(t); c = math.cos(t); g = .55 * math.exp(-((t - 1.5 * pi) / .2) ** 2); r = 1.0 - g; return (r * c * .95 * (1 - .1 * s), r * s * .98)
    def col(r, t, x, z):
        c = mix(c1, c2, .5 + rum(x, z, 0, 2.5))
        if tipo == 'tonno':
            d = math.hypot(x * .9, z + .95) + .05 * rum(x, z, 3, 2); k = math.sin(d * 21); c = mix(c, li, gradino(k, .8, 1) * .75); c = mix(c, '#5a1019', (1 - gradino(math.hypot(x * .8, z + .75), .22, .36)) * .9); return mix(c, bd, gradino(r, .965, .98))
        d = math.hypot(abs(x) - .42, z - .12); k = math.sin(d * 24 + abs(x) * 5 + .5 * rum(x, z, 4, 3)); c = mix(c, li, gradino(k, .78, .98) * .8); c = mix(c, mix(li, '#ffffff', .3), (1 - gradino(abs(x), .015, .035)) * gradino(-z, -.8, .2)); c = mix(c, '#f7e6d6', 1 - gradino(math.hypot(x, z - .1), .09, .13)); return mix(c, bd, gradino(r, .955, .975))
    m = mat('#ffffff', .26, vcol=True, coat=.5, sss=.35, raggio=.1, rilievo=[('rumore', 5, .2)]); pts = [R(2 * pi * i / 180) for i in range(180)]; o = sagoma(pts, .5, mat(sk, .25, metal=.4, strati=[(sk2, 'Z', 0, .3, 1), ('#dfe4e6' if tipo != 'tonno' else '#5a6d80', 'dist', 16, .3, .1)]) if tipo != 'tonno' else mat(c1, .28, coat=.5, sss=.3, strati=[(c2, 'rumore', 2, .5, .75), (scuri(c1, .3), 'rumore', 3, .55, .75)]), .05); d = disco(lambda t: tuple(.985 * q for q in R(t)), m, col, lambda r, t, x, z: .04 * (1 - r ** 6), 90, 260, 0); d.location.y = -.25; O = [o, d]
    if tipo == 'merluzzo': b = basilico((.62, -.45, -.95), .55, (-.3, .5, 0))
    e = spin(O); e.rotation_euler = (-.42, 0, -.42)
def cozze(tipo='cozza'):
    c_ = tipo == 'cozza'; A, B, H = (.6, .95, .42) if c_ else (.95, .78, .5)
    def guscio(col, sg, ruv=1):  # curve di crescita: ovali tangenti alla cerniera
        def f(u, v):
            t = 2 * pi * u; v = v ** .8; x = A * v * math.sin(t); z = B * v * (1 - math.cos(t))
            if c_: x *= .55 + .45 * min(1, z / B / 1.15); 
            p = math.hypot(x / (A * ((.55 + .45 * min(1, z / B / 1.15)) if c_ else 1)), z / B - 1); y = H * math.sqrt(max(0, 1 - p ** 2.4)) + (.014 * math.sin(v * 95) * ruv if not c_ else .004 * math.sin(v * 80) * ruv)
            if c_: x += .16 * math.sin(z * 1.5)
            return (x, sg * y, z)
        o = griglia(90, 90, f, mat('#ffffff', .2 if c_ else .38, vcol=True, coat=.8 if c_ else .3), .03); return tinta_uv(o, 90, 90, col)
    if c_: est = lambda u, v: mix(mix('#161c2b', '#33456a', gradino(rum(math.sin(2 * pi * u), v * 6, 0, 1.5), -.1, .4)), '#6a6f88', gradino(math.sin(v * 80), .8, 1) * .3); ins = lambda u, v: mix(mix('#d3dae6', '#f2f3f5', .5 + rum(u, v, 1, 2)), '#33406a', gradino(v, .86, .97))
    else: est = lambda u, v: mix(mix('#ead9b8', '#c4a47c', gradino(math.sin(v * 48), .3, .95) * .8), '#8a6448', gradino(rum(math.sin(2 * pi * u) * 2, v * 4, 2, 1.6), .12, .4) * .75); ins = lambda u, v: mix('#fbf5ea', '#e2c8ba', gradino(v, .8, 1))
    def aperta(loc, rot, s):
        a = guscio(est, 1); b = guscio(ins, 1, 0); b.scale = (.98, .9, .99); d = guscio(est, 1); d2 = guscio(ins, 1, 0); d2.scale = (.98, .9, .99)
        for o in (b, d2):
            for v in o.data.vertices: v.co.y -= .012
        c = '#e2853a' if c_ else '#f0c8a0'; mo = sfera(1, mat(c, .2, coat=.8, sss=.4, strati=[(scuri(c, .18), 'rumore', 3, .5, .7)]), (.1 if c_ else 0, .14, B * 1.02), (.34, .16, .55) if c_ else (.58, .17, .4), 5); gonfia(mo, .12, 3, 1)
        A1 = spin([a, b, mo]); A2 = spin([d, d2], rx=.0, rz=pi); A2.rotation_euler = (1.95, 0, 0); spin([A1, A2], *rot, loc=loc, sc=s)
    def chiusa(loc, rot, s): spin([guscio(est, 1), guscio(est, -1)], *rot, loc=loc, sc=s)
    if c_: aperta((-.42, .3, .1), (-.2, -.42, .15), .95); chiusa((.55, -.2, -.1), (.1, .55, -.2), .9); chiusa((-.95, -.8, -.2), (.2, 1.25, .1), .82)
    else: aperta((-.35, .4, .25), (-.25, -.25, .15), .95); chiusa((.95, -.25, -.05), (.0, .25, -.25), .82); chiusa((-.35, -.9, -.45), (.0, -.35, .2), .78)
def nido():
    random.seed(4); m = mat('#eccb78', .5, sss=.3, raggio=.06, strati=[('#f5e0a4', 'rumore', 3, .45, .7)])
    for k in range(3):
        cx, cy, cz, s = ((-.72, .2, 0, .82), (.72, .25, 0, .82), (0, -.55, .05, .9))[k]
        for i in range(30):
            c = bpy.data.curves.new('n', 'CURVE'); c.dimensions = '3D'; c.extrude = .058; c.bevel_depth = .012; c.bevel_resolution = 1; c.twist_mode = 'Z_UP'; q = c.splines.new('BEZIER'); n = random.randint(7, 9); q.bezier_points.add(n); a0 = random.random() * 6; R0 = random.uniform(.38, .78); ph = random.random() * 6; tl = random.uniform(-.25, .25)
            for j, b in enumerate(q.bezier_points): a = a0 + j * .86; R = R0 + .13 * math.sin(a * 1.7 + ph); z = .16 + .3 * (i / 30) + .32 * (1 - ((R - .58) / .35) ** 2) * .5 + .1 * math.sin(a * 2.3 + ph) + tl * math.sin(a) * .5; b.co = (R * math.cos(a), R * math.sin(a), max(.06, z)); b.handle_left_type = b.handle_right_type = 'AUTO'; b.tilt = random.uniform(-.5, .5)
            o = bpy.data.objects.new('n', c); bpy.context.collection.objects.link(o); c.materials.append(m); o.location = (cx, cy, cz); o.scale = (s,) * 3
    gira(rx=26)
def gnocchi():
    m = mat('#f1dfb0', .5, sss=.35, raggio=.1, strati=[('#e6c98c', 'rumore', 3, .5, .75), ('#fbf3dc', 'rumore', 8, .55, .7)]); b = sfera(1, m, n=6)
    for v in b.data.vertices: x, y, z = v.co; k = 1 - .13 * (.5 + .5 * math.cos(x * 15)) * gradino(-y + .5 * z, -.3, .3); v.co = (math.copysign(abs(x) ** .8, x) * .52, y * .36 * k, z * .34 * k - .06 * math.exp(-(x * 2.5) ** 2) * (z > 0))
    b.hide_render = True; b['attrezzo'] = 1; random.seed(12)
    for x, y, z in ((-.95, .3, 0), (-.1, .45, 0), (.85, .35, 0), (-.55, -.25, .0), (.4, -.2, 0), (1.15, -.3, 0), (0, -.85, 0), (-.95, -.75, 0), (.85, -.85, 0), (-.5, .2, .52), (.42, .2, .52), (-.05, -.35, .55), (-.02, .05, 1.02)): c = copia(b, (x * .82, y * .8, z + .3), (random.uniform(-.2, .2), random.uniform(-.3, .3), random.uniform(-.6, .6))); c.hide_render = False; del c['attrezzo']
    gira(rx=18)
def panetto(tipo='tofu'):
    if tipo == 'tofu':
        m = mat('#f6f0de', .35, coat=.2, sss=.45, raggio=.2, strati=[('#eadfc4', 'rumore', 2, .5, .8)], rilievo=[('rumore', 6, .2), ('dist', 12, -.12)]); scatola(1.7, 1.15, .95, m, .07, 5, (-.1, .4, 0))
        for x, y, r, z in ((-.35, -.75, .3, 0), (.42, -.85, -.2, 0), (.98, -.35, .5, 0)): scatola(.5, .5, .48, m, .05, 4, (x, y, z)).rotation_euler.z = r
        spin([foglia(.55, .28, None, 'ovale', arco=.4, seme=1), ], rx=-.8, ry=.6, loc=(-.2, .1, .98)); gira(rx=20, rz=-24)
    else:
        m = mat('#c9b878', .45, coat=.25, sss=.35, raggio=.15, strati=[('#b3a35f', 'rumore', 1.7, .5, .8)], rilievo=[('rumore', 4, .15)]); o = scatola(1.75, 1.45, 1.35, m, .12, 6)
        p = sagoma(rettangolo(1.4, .95, .12), .3, None, .02); p.location = (0, -.85, .675); q = sagoma(rettangolo(1.25, .8, .1), .5, None, .02); taglia(p, q); q.location = (0, -.85, .675)
        a = sagoma(cerchio(.28, 40, 0, 0, .2), .06, m, .025); a.rotation_euler.y = .5; a.location = (-.2, -.735, .6); bpy.data.objects.remove(a)
        for k in (p,): k['attrezzo'] = 1; k.hide_render = True
        r = sagoma(rettangolo(1.42, .98, .12), .05, m, .02, [rettangolo(1.3, .86, .08)]); r.location = (0, -.725, .675)
        # rametto d'ulivo in rilievo
        tubo([(-.42, -.735, .45), (-.05, -.735, .72), (.4, -.735, .98)], .022, m)
        for x, z, a in ((-.28, .5, 1.5), (-.12, .72, -.35), (.08, .66, 1.45), (.18, .92, -.4), (.34, .82, 1.35)): f = sagoma([(.0, 0), (.05, .09), (.055, .17), (.03, .27), (0, .32), (-.03, .27), (-.055, .17), (-.05, .09)], .05, m, .02, morbida=True); f.rotation_euler.y = a; f.location = (x, -.73, z)
        gira(rx=10, rz=-22)
def spremi(col='#c23b26', sim='Tomato', tappo=None, v='dritto', **k):
    t = tappo or scuri(col, .1); m = mat(col, .25, coat=.5, sss=.1, **lab(sim, (-.44, .44, .26, 1.2), col, **k))
    if v == 'dritto': loft([(0, .48, .36, 2.4), (.03, .55, .43, 2.4)] + smooth([(.06, .57, .45, 2.4), (.7, .53, .42, 2.4), (1.4, .57, .44, 2.4), (1.6, .46, .38, 2.2), (1.66, .4, .34, 2)]), m); w = mat(t, .3, coat=.4); loft(rnd(1.62, 1.8, .42, .36, 2, .05), w); riv([(1.78, .3), (1.86, .17), (2.2, .07), (2.26, .05)], w)
    else:  # capovolto, in piedi sul tappo
        loft([(.34, .44, .34, 2.4)] + smooth([(.36, .5, .38, 2.4), (.6, .56, .42, 2.4), (1.6, .58, .42, 2.4), (2.05, .5, .34, 2.4), (2.2, .3, .2, 2.2), (2.22, .05, .04, 2)]), mat(col, .25, coat=.5, sss=.1, **lab(sim, (-.44, .44, .6, 1.6), col, **k))); loft(smooth([(0, .5, .4, 2.4), (.04, .53, .42, 2.4), (.3, .5, .39, 2.4), (.36, .46, .36, 2.4)]), mat(t, .3, coat=.4))
def ghiacciolo():
    def uno(c1, c2, loc, ry):
        m = mat(c1, .12, trans=.25, coat=.8, sss=.4, raggio=.25, strati=[(c2, 'Z', 0, .95, 1.4), ('#fff6ec', 'rumore', 6, .66, .8)], rilievo=[('rumore', 5, .2)]); o = loft([(.5, .4, .15, 4), (.52, .43, .18, 4)] + smooth([(.55, .45, .2, 4), (1.7, .45, .2, 3.5), (2.0, .38, .18, 2.6), (2.15, .22, .12, 2.2), (2.18, .05, .04, 2)]), m)
        for v in o.data.vertices: v.co.y *= 1 - .28 * (math.exp(-((abs(v.co.x) - .18) / .07) ** 2)) * (1 - gradino(v.co.z, 1.65, 1.9)) * gradino(v.co.z, .6, .75)
        s = sagoma(rettangolo(.2, .95, .1, cz=.2), .07, mat('#dcb881', .7, strati=[('#c49a5f', 'onda', 5, .5, 1, (1, 1, .1))]), .025); spin([o, s], ry=ry, loc=loc)
    uno('#c8405a', '#e88a4a', (-.42, .25, .1), -.22); uno('#4f8f4a', '#d8c84a', (.42, -.15, 0), .2)

# ---------- dispensa ----------
def crosta(c='#cf9348', c2='#9c5a24', c3='#e8c487', sc=2, **k): return mat(c, .5, coat=.2, sss=.1, strati=[(c3, 'rumore', sc * 1.6, .52, .75), (c2, 'rumore', sc, .55, .78)], rilievo=[('rumore', 7, .4), ('rumore', 2.5, .3)], **k)
def grissini():
    random.seed(4); m = crosta('#dba860', '#a8682c', sc=3)
    for i in range(16):
        a = i * 2.4; q = .34 * math.sqrt(i / 15); x, y = q * math.cos(a), q * .8 * math.sin(a); H = random.uniform(2.55, 2.95); t = x * .5; b = random.uniform(-.03, .03)
        pts = [(x * .9 + t * (abs(z - .45)) * 1.1 + b * math.sin(z * 9), y, z * H - .02 * i) for z in (0, .2, .4, .6, .8, 1)]; tubo(pts, [.07 * random.uniform(.85, 1.3) for _ in pts], m)
    c = mat('#fbf4e4', .7, strati=[('#b5543a', 'Z', 0, .98, .985), ('#fbf4e4', 'Z', 0, 1.08, 1.085), ('#b5543a', 'Z', 0, 1.42, 1.425), ('#fbf4e4', 'Z', 0, 1.52, 1.525)]); loft([(z, .45, .38, 2) for z in (.88, 1.62)], c); gira(ry=20)
def anello(tipo='taralli'):
    if tipo == 'taralli':
        m = mat('#cf9a54', .32, coat=.5, strati=[('#b0702f', 'rumore', 1.7, .5, .8), ('#e6c188', 'rumore', 4, .55, .75)], rilievo=[('rumore', 4, .3)]); random.seed(3)
        for x, y, z, rx, rz in ((-.62, .25, .72, .25, .2), (.62, .2, .78, -.15, -.25), (0, -.25, .42, -.1, .05), (.02, .5, 1.45, .1, .1), (-1.0, -.35, .15, -.7, .3), (1.0, -.4, .15, -.75, -.3)):
            pts = [(.42 * math.cos(a) * 1.08, .06 * math.sin(a / 2), .42 * math.sin(a)) for a in (.25 + i * (2 * pi - .3) / 11 for i in range(12))]; O = [tubo(pts, [.13] + [.17] * 10 + [.14], m)]; spin(O, rx=rx, rz=rz, ry=random.random() * 6, loc=(x * .8, y, z + .3))
        return
    m = mat('#b5793a', .7, strati=[('#d9ab6c', 'rumore', 3, .45, .7), ('#7d4a1e', 'rumore', 6, .55, .72)], rilievo=[('dist', 9, .9), ('rumore', 12, .9)]); mb = crosta('#9c6028', '#6e3d16')
    for x, y, z, rx, ry in ((-.25, .5, 1.05, -.25, .1), (.25, -.15, .72, -.42, .3)):
        def f(u, v):
            a = 2 * pi * u; b = 2 * pi * v; cb, sb = math.cos(b), math.sin(b); r = .62 + .34 * cb; y_ = -.26 * sb if sb < 0 else -.09 * sb ** .5 ; return (r * math.cos(a), y_ * 1.0 * (1 if sb < 0 else 1) + (.05 * rum(r * math.cos(a), r * math.sin(a), 0, 7) if sb > 0 else 0), r * math.sin(a))
        o = griglia(120, 40, f, m); o.data.materials.append(mb)
        for p in o.data.polygons: p.material_index = 1 if p.center.y > .02 else 0
        spin([o], rx=rx, ry=ry, loc=(x, y, z))
def focaccia():
    m = mat('#dba14c', .38, coat=.45, sss=.15, strati=[('#b5702a', 'rumore', 1.8, .48, .72), ('#f0cd86', 'rumore', 3.5, .55, .75)], rilievo=[('rumore', 5, .35)]); random.seed(2); B = [(-.75 + .5 * i + random.uniform(-.08, .08), -.5 + .5 * j + random.uniform(-.08, .08)) for i in range(4) for j in range(3)]
    def f(u, v):
        x, y = (u - .5) * 2, (v - .5) * 2; q = max(0, 1 - abs(x) ** 7) ** .3 * max(0, 1 - abs(y) ** 7) ** .3; X, Y = x * 1.15, y * .85; z = .36 * q + .05 * rum(X, Y, 0, 2.5) * q - sum(.17 * math.exp(-((X - a) ** 2 + (Y - b) ** 2) / .012) for a, b in B); return (X, Y, max(0, z))
    griglia(90, 70, f, m); scatola(2.28, 1.68, .2, crosta('#c98a42', '#9c5a24'), .08, 5, (0, 0, -.06)); s = mat('#fbfaf5', .15, trans=.3, coat=.5)
    for i in range(26): x, y = random.uniform(-1, 1), random.uniform(-.7, .7); scatola(.055, .055, .05, s, .008, 2, (x, y, .36 + .05 * rum(x, y, 0, 2.5))).rotation_euler = (random.random(), random.random(), random.random())
    g = mat('#4f7443', .5)
    for i in range(20):
        x, y, a = random.uniform(-.95, .95), random.uniform(-.65, .65), random.uniform(0, pi); tubo([(x, y, .37), (x + .09 * math.cos(a), y + .09 * math.sin(a), .43), (x + .19 * math.cos(a), y + .19 * math.sin(a), .41)], [.016, .022, .008], g, lisc=5, ris=6)
    gira(rx=36, rz=-22)
def scatoletta(tipo='tonno', col='#5b84a5', sim='Fish'):
    A = acciaio('#cfd2d6', .2); a, b, e, h = dict(tonno=(1.0, 1.0, 2, .55), sgombro=(1.3, .78, 2.4, .42), sardine=(1.25, .85, 6, .42), carne=(1.05, .72, 4.5, 1.0))[tipo]
    P = lambda z, d: (z, a + d, b + d, e); loft([P(.05, 0), P(h - .05, 0)], mat(col, .32, coat=.4, metal=.2))
    for z in (0, h - .07): loft([P(z, -.02), P(z + .015, .03), P(z + .055, .03), P(z + .07, 0)], A)
    if tipo == 'sardine':  # aperta: si vedono i pesci, il coperchio è arrotolato dietro
        loft([P(h, -.02), P(h + .01, -.06), P(h - .02, -.08), P(h - .16, -.09)], A); loft([P(h - .17, -.09), P(h - .1, -.09)], mat('#c98f22', .1, coat=1))
        random.seed(3); m = mat('#d3dadd', .3, metal=.25, coat=.6, strati=[('#3f5e70', 'Y', 0, -.02, .07), ('#8fa6b0', 'dist', 14, .3, .1)])
        for i in range(5):
            y = -.56 + .37 * (i - .5) if i else 0; o = loft(smooth([(-1.08, .03, .05, 2), (-1.02, .1, .1, 2), (-.6, .15, .17, 2), (.2, .13, .16, 2), (.72, .05, .07, 2), (.8, .04, .08, 2), (1.02, .02, .17, 2)]), m, 32); o.rotation_euler = (0, pi / 2 * (1 if i % 2 else -1), 0); o.location = (0, y, h - .03); O_ = sfera(.03, mat('#15181c', .2, coat=1), ((-.9 if i % 2 else .9) * (1 if i % 2 else 1), y - .03, h + .09), n=3)
            if not i: bpy.data.objects.remove(o); bpy.data.objects.remove(O_); continue
        for r in (.2, .15, .1): c = cil(r, -1.1, 1.1, A, .01); c.rotation_euler = (0, pi / 2, 0); c.location = (0, b - .05 + 0, h + .2)
        gira(rx=38, rz=-16); return
    top = mat('#e0e2e5', .3, metal=.9, label=etichetta(sim, scuri(col, .2), CARTA, a / b if tipo != 'tonno' else 1, tonda=tipo in ('tonno',), k=.78), lb=(-a * .74, a * .74, -b * .74, b * .74), retro=True)
    # l'etichetta sta sul coperchio: costruito in piedi e poi steso
    d = loft([(z, a - .07, b - .07, e) for z in (0, .012)], None); 
    t = sagoma([(x, z) for x, z in (((a - .06) * math.copysign(abs(math.cos(q)) ** (2 / e), math.cos(q)), (b - .06) * math.copysign(abs(math.sin(q)) ** (2 / e), math.sin(q))) for q in (2 * pi * i / 120 for i in range(120)))], .03, top, .008); bpy.data.objects.remove(d); t.rotation_euler = (-pi / 2, 0, 0); t.location = (0, 0, h + .008)
    q = sagoma(cerchio(.15, 30, rz=.2), .035, A, .014, [cerchio(.09, 24, 0, .03, .12)]); q.rotation_euler = (-pi / 2, 0, 0); q.location = (a * .0, -b * .82, h + .03)
    if tipo == 'carne': pass
    gira(rx=44 if tipo != 'carne' else 30, rz=-14)
def bustina(col='#d9b04a', sim='Droplet', fascia=None, v='alta', lucido=1, **k):
    W, H = dict(alta=(.75, 1.95), larga=(1.0, 1.35), quadra=(.9, 1.6))[v]; f = fascia or scuri(col, .22); m = mat(col, .32 if lucido else .75, metal=.15 * lucido, coat=.45 * lucido, rilievo=[('rumore', 2, .4)], **lab(sim, (-W * .8, W * .8, H * .5 - W * .8 - (.06 if v == 'alta' else 0), H * .5 + W * .8 - (.06 if v == 'alta' else 0)) if v != 'larga' else (-W * .8, W * .8, .24, H - .24), col, **k))
    def f1(s):
        def g(u, w): x, z = (u - .5) * 2, (w - .5) * 2; h = .13 * max(0, 1 - x ** 6) ** .8 * max(0, 1 - z ** 6) ** .8; return (x * W, -s * (h + .012), (z * .5 + .5) * H)
        return griglia(50, 60, g, m)
    O = [f1(1), f1(-1)]; mw = mat(f, .35 if lucido else .75, metal=.15 * lucido, coat=.4 * lucido)
    for z0 in (H - .02, -.14):
        for i in range(6): O.append(scatola(W * 2, .035, .022, mw, .008, 2, (0, 0, z0 + i * .027)))
        O.append(scatola(W * 2, .022, .16, mw, .005, 2, (0, 0, z0)))
    O.append(sagoma([(W, H + .02), (W - .1, H + .07), (W, H + .12)], .06, mat('#fffdfa', .8), .001)); bpy.data.objects.remove(O.pop()); e = spin(O); e.rotation_euler = (-.1, math.radians(8), math.radians(-14))
def panettone():
    m = crosta('#a9612a', '#6e3614', '#cf9450', 1.6); o = loft(smooth([(.95, .86, .86, 2), (1.1, .95, .95, 2), (1.4, .98, .98, 2), (1.75, .8, .8, 2), (1.95, .5, .5, 2), (2.05, .15, .15, 2), (2.06, .01, .01, 2)]), m); gonfia(o, .07, 1.8, 2)
    for a in (.4, .4 + pi / 2): tubo([(math.cos(a) * x, math.sin(a) * x, 2.06 - .55 * x * x - .02) for x in (-.72, -.4, 0, .4, .72)], [.03, .075, .09, .075, .03], mat('#e6bd7c', .6, rilievo=[('rumore', 9, .6)]))
    random.seed(8); p = [mat('#3a1c18', .4, coat=.4), mat('#d98a2c', .2, coat=.8, sss=.4)]
    for i in range(26): a, r = random.uniform(-pi, 0), random.uniform(.3, .95); z = 2.03 - .5 * r * r if r < .8 else random.uniform(1.15, 1.6); r2 = r if r < .8 else (.97 if z < 1.45 else .9); sfera(random.uniform(.045, .07), p[i % 2], (r2 * math.cos(a), r2 * math.sin(a), z), n=3)
    def f(u, v): a = 2 * pi * u; r = .84 + .09 * v + .014 * math.cos(a * 40); return (r * math.cos(a), r * math.sin(a), 1.12 * v)
    griglia(320, 10, f, mat('#8a3b2a', .6, strati=[('#d9b36a', 'Z', 0, .16, .165), ('#8a3b2a', 'Z', 0, .24, .245), ('#d9b36a', 'Z', 0, .86, .865), ('#8a3b2a', 'Z', 0, .94, .945)]), .015); cil(.82, 0, .05, mat('#8a3b2a', .6)); gira(rx=10)
def barretta(tipo='torrone'):
    random.seed(6)
    if tipo == 'torrone': m = mat('#fbf5e6', .45, sss=.3, strati=[('#efe4ca', 'rumore', 3, .5, .8)], rilievo=[('rumore', 5, .3)]); car = mat('#f3ead4', .7, strati=[('#c9a45a', 'X', 0, -.12, -.115), ('#f3ead4', 'X', 0, -.3, -.305)]); W, D, H = 2.4, .72, .5
    else: m = mat('#c08a44', .4, coat=.4, strati=[('#e8cf9a', 'cella', 8, .5, .9), ('#7d4a20', 'cella', 8, .2, .05)], rilievo=[('dist', 8, -1), ('rumore', 6, .5)]); car = mat('#8c9a5a', .3, metal=.15, coat=.5, rilievo=[('rumore', 3, .5)]); W, D, H = 2.4, .85, .42
    O = [scatola(W, D, H, m, .05, 4)]
    if tipo == 'torrone':
        al = mat('#a86a34', .5, strati=[('#8a5024', 'onda', 8, .5, 1, (.2, 1, 1))]); ai = mat('#f1dfba', .5)
        for i in range(26): x = random.uniform(.0, 1.15); f = i % 2; o = sfera(.1, ai if i % 3 else al, (x, -D / 2 if f else random.uniform(-.3, .3), random.uniform(.1, .42) if f else H), (1.35, .8, .7) if not f else (1.35, .35, .75), 3); o.rotation_euler.y = random.random() * 3 if f else 0; O.append(o)
        for i in range(9): O.append(sfera(.1, ai if i % 3 else al, (W / 2, random.uniform(-.3, .3), random.uniform(.1, .4)), (.35, 1.2, .8), 3))
    else:
        for i in range(60): x = random.uniform(-.1, 1.15); f = i % 2; O.append(sfera(.085, mat(random.choice(['#e2bd7a', '#f0dcae', '#c98a3c', '#7a2f2a', '#e6c78e']), .45, coat=.2), (x, -D / 2 if f else random.uniform(-.38, .38), random.uniform(.06, .38) if f else H), (1.3, .5 if f else 1, .8 if f else .5), 3))
    def f(u, v):  # involucro, con bordo strappato
        a = 2 * pi * v + pi / 4; e = 7; c, s = math.cos(a), math.sin(a); y = (D / 2 + .035) * math.copysign(abs(c) ** (2 / e), c); z = H / 2 + (H / 2 + .035) * math.copysign(abs(s) ** (2 / e), s); x1 = .02 + .07 * math.sin(a * 5) + .05 * math.sin(a * 11); return (-W / 2 - .06 + u * (x1 + W / 2 + .06), y * (1 + .1 * u ** 8), z + (z - H / 2) * .15 * u ** 8)
    O.append(griglia(30, 120, f, car, .015)); O.append(scatola(.28, D + .05, .03, car, .01, 2, (-W / 2 - .17, 0, H / 2)))
    for i in range(6): O.append(scatola(.02, D + .06, .05, car, .008, 2, (-W / 2 - .07 - i * .04, 0, H / 2 - .01)))
    if tipo != 'torrone': O.append(sfera(.01, m))
    e = spin(O); e.rotation_euler = (0, 0, math.radians(24)); gira(rx=26, ry=-20)
def noce():
    m = mat('#b8895a', .6, strati=[('#8f6238', 'rumore', 3, .45, .7), ('#d4ab7c', 'rumore', 6, .55, .75)], rilievo=[('bordo', 2.6, .5, (1, 1, .55)), ('rumore', 5, .4)])
    def g(o):
        for v in o.data.vertices: p = v.co.copy(); t = math.atan2(p.x, p.z); k = .16 * abs(rum(p.x, p.y, p.z, 2.1)) - .1 * abs(rum(p.x, p.y, p.z, 4.2)); b = .09 * math.exp(-(p.x / .06) ** 2); v.co = p * (1 + k * .9 + (b if o.get('int') is None else 0)); v.co.z *= 1.12 + (.06 if p.z > .9 else 0)
        return o
    g(sfera(.85, m, (-.42, .45, .92), n=6)).rotation_euler = (.1, -.25, .5)
    h = sfera(.82, m, n=6); g(h)
    for v in h.data.vertices: v.co.y = abs(v.co.y)
    r = disco(lambda t: .84 + .03 * math.sin(2 * t + pi / 2), mat('#e3c698', .6), None, lambda r, t, x, z: -.16 * (1 - gradino(r, .8, .9)), 30, 100, 0); k = mat('#c98f4e', .45, coat=.2, strati=[('#8a5426', 'rumore', 4, .5, .75), ('#e8c48a', 'rumore', 3, .55, .8)], rilievo=[('rumore', 5, .4)]); O = [h, r]
    for s in (-1, 1):
        o = sfera(1, k, (s * .34, -.04, 0), (.33, .3, .66), 6)
        for v in o.data.vertices: p = v.co.copy(); v.co = p * (1 + .22 * math.sin(p.z * 9 + 3 * rum(p.x, p.y, p.z, 2) + p.x * 3) * .6 + .15 * rum(p.x, p.y, p.z, 3))
        O.append(o)
    O.append(tubo([(0, -.02, -.6), (.03, -.08, 0), (0, -.02, .6)], [.03, .07, .03], k)); spin(O, rx=-.45, ry=.25, rz=.25, loc=(.5, -.55, .62), sc=.95)
def mandorla():
    m = mat('#b06c34', .55, strati=[('#8c4e22', 'rumore', 5, .5, .7, (1.6, 1.6, .16)), ('#c98a4e', 'rumore', 7, .55, .75, (1.6, 1.6, .16))], rilievo=[('rumore', 7, .6, (1.6, 1.6, .16)), ('rumore', 12, .2)])
    def una(loc, rot, s, aperta=0):
        o = sfera(1, m if not aperta else mat('#f6ead0', .4, sss=.3), n=6)
        for v in o.data.vertices: x, y, z = v.co; k = (1 - .42 * gradino(z, -.1, 1.02)); v.co = (x * .58 * k, y * .34 * k, z * 1.0 + .12 * (z > .9) * (z - .9) * 8 * .5)
        return spin([o], *rot, loc=loc, sc=s)
    una((-.5, .35, 1.0), (0, -.45, .2), 1); una((.45, .2, .95), (.05, .5, -.2), .97); una((-.05, -.35, .55), (.1, 1.25, .1), .95)
def nocciola():
    m = mat('#a5622c', .3, coat=.45, strati=[('#83481d', 'rumore', 5, .48, .72, (1.6, 1.6, .16)), ('#c48545', 'rumore', 2, .5, .8)]); c = mat('#dcbd8e', .75, strati=[('#c09a66', 'rumore', 7, .45, .7)], rilievo=[('rumore', 9, .4)])
    def una(loc, rot, s): o = riv([(0, .05), (.03, .3), (.12, .5), (.5, .72), (.9, .68), (1.2, .42), (1.4, .12), (1.46, .01)], m); b = riv([(-.02, .02), (-.01, .28), (.08, .465), (.2, .575), (.215, .56)], c); spin([o, b], *rot, loc=loc, sc=s)
    una((-.85, .3, .25), (.2, .55, 0), .95); una((.95, .15, .25), (.35, -.6, 0), .95); una((.0, .35, 1.1), (.25, .1, 0), .92); una((-.05, -.55, .55), (1.9, .2, .25), .95)
def pistacchio():
    g = mat('#e3cda4', .5, coat=.15, strati=[('#cdb084', 'rumore', 5, .55, .75, (1.5, 1.5, .2)), ('#f1e2c4', 'rumore', 3, .5, .75)]); v_ = mat('#8fa845', .5, strati=[('#6d4a5e', 'rumore', 2.5, .52, .7), ('#b3c56a', 'rumore', 5, .55, .75)], rilievo=[('rumore', 5, .3)])
    def uno(loc, rot, s):
        O = []
        for sg in (-1, 1):
            o = sfera(1, g, n=6)
            for v in o.data.vertices: x, y, z = v.co; x = abs(x) * sg; k = 1 - .3 * gradino(z, 0, 1); v.co = (x * .62 * k, y * .58 * k, z * .95)
            q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .04; e = spin([o], ry=sg * .2, loc=(sg * .02, 0, -.0)); O.append(e)
        n = sfera(1, v_, (0, 0, .0), (.42, .43, .8), 5); O.append(n); spin(O, *rot, loc=loc, sc=s)
    uno((-.6, .25, 1.0), (.1, -.3, .25), .95); uno((.62, .3, .95), (.1, .4, -.2), .92); uno((.0, -.5, .45), (.2, 1.15, .05), .9)
def anacardo():
    m = mat('#ecd3a0', .42, coat=.25, sss=.3, strati=[('#d8ac68', 'rumore', 2, .5, .78), ('#f6e6c2', 'rumore', 4, .55, .75)], rilievo=[('rumore', 4, .2)])
    def uno(loc, rot, s): p = [(.62 * math.cos(a), 0, .62 * math.sin(a)) for a in (pi * (.98 - i * .98 / 8) + .05 for i in range(9))]; spin([tubo(p, [.2, .27, .32, .345, .35, .34, .31, .26, .2], m, ris=20)], *rot, loc=loc, sc=s)
    uno((-.5, .4, 1.15), (0, -.35, .1), 1.05); uno((.62, .15, .75), (0, .9, -.1), 1.02); uno((-.35, -.4, .2), (-.2, -.1, .1), 1.05)
def capsula_caffe():
    def una(c, loc, rot, s):
        m = mat(c, .25, metal=.75, coat=.3); O = [riv([(1.0, .32), (.99, .42), (.92, .47), (.12, .68), (.06, .7), (.055, .82), (.03, .83), (0, .82), (.0, .01)], m, 6)]
        for i in range(24): a = i * pi / 12; O.append(tubo([(.475 * math.cos(a), .475 * math.sin(a), .9), (.665 * math.cos(a), .665 * math.sin(a), .16)], .012, m, ris=4, stondato=False))
        O.append(cil(.3, .99, 1.03, m, .02)); f = cil(.78, -.02, .01, mat('#e6e2d8', .3, metal=.8, rilievo=[('dist', 9, .3)]), .005); O.append(f); return spin(O, *rot, loc=loc, sc=s)
    una('#8a4a32', (-.62, .35, .25), (0, 0, 0), 1); una('#4f6f5c', (.72, .3, .25), (0, 0, 0), 1); una('#b08a3e', (.1, -.85, .72), (2.2, 0, .5), 1.0)
