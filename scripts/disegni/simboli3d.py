"""Immagini per le etichette che nella raccolta Noto non ci sono, modellate nella stessa scena; più le Noto ricolorate.
Uso: python3 simboli3d.py <cartella-noto> <cartella-simboli> [nome...]   (salta quelli già fatti)"""
import sys, os
from motore import *
from contenitori import scuri, chiari, ORO, CARTA, TERRA
import forme_nuove_cibo as FC, forme_nuove_casa as CS

PASTA = dict(rough=.42, coat=.15, sss=.25, strati=[('#d9a850', 'rumore', 3, .5, .8)])
def mp(c='#ecc772'): return mat(c, **PASTA)
def sparsi(f, P):
    for loc, rot, s in P: spin(f(), *rot, loc=loc, sc=s)
def tubo_cavo(R, r, L, m, taglio=0, righe=0):
    v = []; F = []; N = 96; Z = 30
    for i in range(N):
        t = 2 * pi * i / N; k = 1 - (.06 * (.5 + .5 * math.cos(t * righe)) if righe else 0)
        for j in range(Z + 1): z = -L / 2 + L * j / Z; q = taglio * R * math.cos(t); v.append((R * k * math.cos(t), R * k * math.sin(t), z + q))
        for j in range(Z, -1, -1): z = -L / 2 + L * j / Z; q = taglio * r * math.cos(t); v.append((r * math.cos(t), r * math.sin(t), z + q))
    M = 2 * (Z + 1)
    for i in range(N):
        for j in range(M): F.append((i * M + j, ((i + 1) % N) * M + j, ((i + 1) % N) * M + (j + 1) % M, i * M + (j + 1) % M))
    return [mesh(v, F, m)]
TRE = [((-.55, .3, 1.35), (.3, .9, .3), 1), ((.5, .1, .95), (.2, -.75, .2), 1), ((-.25, -.3, .45), (.3, 1.25, -.3), 1)]
def penne(c='#ecc772'): sparsi(lambda: tubo_cavo(.24, .16, 1.35, mp(c), .8, 18), TRE)
def rigatoni(): sparsi(lambda: tubo_cavo(.36, .26, 1.0, mp(), 0, 20), TRE)
def fusilli():
    def f():
        def g(u, v): a = v * 5 * pi; x = (u - .5) * 2; return (.34 * x * math.cos(a), .34 * x * math.sin(a), (v - .5) * 1.6)
        return [griglia(10, 160, lambda u, v, d=d: (lambda p: p)(((u) * .33 * math.cos(v * 6 * pi + d), (u) * .33 * math.sin(v * 6 * pi + d), (v - .5) * 1.6)), mp(), .11) for d in (0, 2 * pi / 3, 4 * pi / 3)]
    sparsi(f, TRE)
def farfalle(c='#ecc772'):
    def f():
        def g(u, v):
            x = (u - .5) * 2; y = (v - .5) * 2; w = .22 + .42 * abs(x) ** .8; return (x * .82 + .03 * math.sin(y * 20) * (abs(x) > .93), .13 * math.cos(y * 4.7) * (1 - abs(x)) ** 1.2 * 1.4 - .1 * x * x, y * w)
        return [griglia(50, 40, g, mp(c), .06)]
    sparsi(f, [((-.45, .3, 1.45), (0, .3, .2), 1.05), ((.45, .0, .9), (.1, -.5, -.1), 1.05), ((-.4, -.3, .35), (.1, .15, .1), 1.05)])
def orecchiette():
    def f():
        def g(u, v): a = 2 * pi * u; r = v; return (.62 * r * math.cos(a), -.42 * (1 - r * r) * (-1) - .05 * rum(r * math.cos(a), r * math.sin(a), 0, 4), .55 * r * math.sin(a))
        rum = FC.rum; return [griglia(60, 16, g, mat('#efcf86', .55, sss=.25, strati=[('#d9a850', 'rumore', 5, .5, .75)], rilievo=[('onda', 4, .5, (0, 0, 1))]), .09)]
    sparsi(f, [((-.55, .3, 1.35), (0, .4, .35), 1), ((.55, .1, 1.05), (.3, -.4, -.35), 1), ((-.2, -.3, .4), (-.3, .1, 0), 1.05)])
def stelline():
    def f(): p = [((.42 if i % 2 == 0 else .22) * math.sin(i * pi / 5), (.42 if i % 2 == 0 else .22) * math.cos(i * pi / 5)) for i in range(10)]; return [sagoma(p, .14, mp(), .04, [cerchio(.08, 20)])]
    sparsi(f, [((-.6, .1, 1.6), (0, .2, 0), 1), ((.45, .2, 1.45), (0, .6, 0), 1), ((-.05, 0, .85), (0, 0, 0), 1), ((-.85, 0, .55), (0, .5, 0), .9), ((.8, 0, .5), (0, .3, 0), 1)])
def fascio(c, R, n, cavi=False, banda='#a4543a', H=2.2, piatto=False):
    m = mp(c); random.seed(2)
    for i in range(n):
        q = math.sqrt((i + .5) / n) * .36; a = i * 2.4; x, y = q * math.cos(a), q * math.sin(a); dz = random.uniform(-.06, .06)
        if cavi: o = tubo_cavo(R, R * .5, H, m)[0]; o.location = (x, y, H / 2 + dz)
        elif piatto: o = loft([(z, R * 1.7, R * .5, 3) for z in (0, H)], m, 16); o.location = (x, y, dz); o.rotation_euler.z = random.random() * 3
        else: o = cil(R, 0, H, m, .01, 20); o.location = (x, y, dz)
    loft([(z, .42 + R, .42 + R, 2) for z in (H * .4, H * .6)], mat(banda, .6)); e = gira(); e.rotation_euler = (.35, math.radians(32), 0)
def linguine(): fascio('#ecc772', .045, 46, piatto=True)
def bucatini(): fascio('#ecc772', .085, 17, cavi=True, banda='#6f8f9a')
def lasagne():
    m = mp()
    for i in range(4): griglia(50, 40, lambda u, v, i=i: ((u - .5) * 1.7 + .1 * i, (v - .5) * 1.2 + .06 * i, .16 * i + .05 * math.sin(v * 50) * gradino(abs(u - .5), .4, .48) + .03 * math.sin(u * 5 + i)), m, .05)
    gira(rx=38, rz=-24)
def mucchio(c, c2, r=.09, sc=(1, 1, 1), n=260, forma=None, **k):
    """mucchietto di chicchi"""
    random.seed(3); ms = [mat(mix(c, c2, i / 3), .45, coat=.25, sss=.1) for i in range(4)]; B = []
    for m in ms: o = forma(m) if forma else sfera(r, m, n=3); o.scale = sc; o.hide_render = True; o['attrezzo'] = 1; B.append(o)
    for i in range(n):  # cupola coperta in modo uniforme
        h = (i + .5) / n; q = math.sqrt(1 - h * h); a = i * 2.39996; k = random.uniform(.95, 1.03); o = copia(random.choice(B), (q * k * math.cos(a), .8 * q * k * math.sin(a), .78 * h * k), (random.uniform(-.6, .6), random.uniform(-.6, .6), random.uniform(0, 6))); o.hide_render = False; del o['attrezzo']
    sfera(1, mat(scuri(c, .35), .8), (0, 0, 0), (.96, .77, .75), 4); gira(rx=16)
CHICCHI = dict(riso=('#f7f2e6', '#e8dfc8', .06, (.55, .55, 1.7)), basmati=('#fbf8f0', '#efe8d6', .055, (.42, .42, 2.3)), integrale=('#b98a54', '#d3aa74', .06, (.55, .55, 1.7)), farro=('#c08a4c', '#d9ac70', .075, (.62, .62, 1.6)), orzo_g=('#e6d3a4', '#f1e4c0', .075, (.8, .8, 1.25)), quinoa=('#ead9b0', '#d3b880', .045, (1, 1, .8)), bulgur=('#d39a48', '#e6bb70', .05, (1, .8, 1.2)), miglio=('#e8c44a', '#f0d673', .05, (1, 1, 1)), cuscus=('#efd08a', '#e2b862', .04, (1, 1, 1)), ceci=('#e2be80', '#d3a65e', .115, (1, .9, .95)), lenticchie=('#7a6a3a', '#9a7f48', .1, (1, 1, .42)), pepe=('#2f2823', '#4a3d32', .085, (1, 1, 1)), capperi=('#5f7238', '#7d8f4a', .11, (1, .85, 1)), sesamo=('#f2e4c0', '#e2cc98', .05, (.7, .45, 1.3)), cumino=('#8a6436', '#a88350', .05, (.5, .5, 2.2)), granuli=('#fbf9f4', '#dfe8ee', .06, (1, 1, 1)), mais_g=('#f0b93a', '#e8a42c', .1, (.9, .7, 1.1)), sale_g=('#fdfdfb', '#e6ecef', .075, (1, 1, 1)), uvetta=('#5a2f22', '#7d4a2c', .11, (1, .8, .75)), gocce=('#4a2a1c', '#633a26', .1, (1, 1, 1)))
def chicchi(k):
    c, c2, r, sc = CHICCHI[k]; f = None
    if k == 'sale_g': f = lambda m: scatola(r * 1.7, r * 1.7, r * 1.7, m, .015, 2)
    if k == 'gocce': f = lambda m: riv([(0, .12), (.03, .125), (.12, .06), (.19, .005)], m, 5, 24)
    r *= 1.25; mucchio(c, c2, r, sc, int(min(900, 3.4 / (r * r * sc[0] * max(sc[1:])))), f)
def polvere(c, cucchiaio=True):
    """mucchietto di spezia macinata"""
    m = mat(c, .95, strati=[(chiari(c, .25), 'rumore', 7, .5, .75), (scuri(c, .25), 'rumore', 14, .6, .75)], rilievo=[('rumore', 18, .7), ('rumore', 4, .5)]); o = riv([(0, 1.15), (.03, 1.12), (.2, .85), (.55, .45), (.78, .15), (.82, .01)], m, 12, 140); gonfia(o, .09, 2.4, 2); gira(rx=20)
def cannella():
    m = mat('#9c5a2e', .7, strati=[('#7a4020', 'rumore', 5, .45, .7, (1, 1, .15)), ('#b87a48', 'rumore', 6, .55, .8, (1, 1, .15))], rilievo=[('rumore', 8, .4, (1, 1, .12))])
    def f():
        def g(u, v):
            s = (u - .5) * 2; a = s * 6.8; r = .28 - .03 * abs(a); return (math.copysign(.16, s) + r * math.cos(a) * math.copysign(1, s) * -1 * (1 if 1 else 0), -r * abs(math.sin(a)) * (1 if math.sin(abs(a)) > 0 else -1) , (v - .5) * 2.1)
        return [griglia(140, 6, g, m, .05)]
    for x, ry in ((-.25, .55), (.2, .75), (-.02, .2)): e = spin(f(), loc=(x, 0 - x, 1)); e.rotation_euler = (.35, ry, 0)
def garofano():
    m = mat('#5f3420', .65, strati=[('#7d4a2c', 'rumore', 5, .45, .7)], rilievo=[('rumore', 9, .4)])
    def f(): O = [loft(smooth([(-.7, .05, .05, 2), (-.6, .09, .09, 2), (.1, .12, .12, 2), (.38, .17, .17, 2), (.45, .14, .14, 2)]), m), sfera(.17, mat('#8a5a34', .6), (0, 0, .58), n=4)]; O += [spin([foglia(.3, .16, m, 'lancia', arco=.3, nv=8, nu=6)], rx=.75, rz=i * pi / 2, loc=(-.1 * math.sin(-i * pi / 2) * 1, -.1 * math.cos(i * pi / 2), .4)) for i in range(4)]; return O
    sparsi(f, [((-.5, .2, 1.2), (.4, -.5, .2), 1), ((.5, 0, 1.1), (.4, .4, .5), 1), ((0, -.3, .5), (.7, 1.3, .1), 1)])
def noce_moscata():
    m = mat('#9c7048', .6, strati=[('#7a5030', 'rumore', 4, .5, .7, (1, 1, .3)), ('#c49c70', 'rumore', 6, .6, .8)], rilievo=[('rumore', 6, .8, (1, 1, .35))]); sfera(.75, m, (-.4, .3, .85), (.88, .88, 1.08)).rotation_euler.y = -.4
    def c(r, t, x, z): return mix('#e2c69a', '#8a5a38', gradino(math.sin(FC.rum(x, z, 0, 4) * 14 + x * 5), .1, .7) * (1 - .3 * r)) if r < .93 else '#8a6040'
    d = disco(lambda t: .62 + .04 * math.cos(2 * t), None, c, None, 60, 140, .0); b = sfera(.63, m)
    for v in b.data.vertices: v.co.y = abs(v.co.y)
    spin([d, b], rx=-.35, rz=.2, loc=(.55, -.5, .62))
def foglie(forma='ovale', c1='#5f7d4a', c2='#8aa66c', n=3, L=1.5, W=.6, nerv='#c5d3a4', ruvida=0):
    for i in range(n): a = (i - (n - 1) / 2) * .62; f = foglia(L, W, mat('#ffffff', .5 if not ruvida else .95, vcol=True, sheen=ruvida, rilievo=[('dist', 16, .5 * (ruvida > 0) + .1)]), forma, arco=.15, conca=.15, c1=c1, c2=c2, nerv=nerv, seme=i); f.rotation_euler = (.05 * i, a, 0); f.location = (0, .12 * abs(i - (n - 1) / 2), 0)
def origano():
    random.seed(4); g = mat('#7f6a48', .7); tubo([(0, 0, 0), (.05, 0, .9), (0, 0, 1.95)], .03, g)
    for i in range(9):
        z = .25 + .19 * i
        for s in (-1, 1): l = .52 - .035 * i; f = foglia(l, l * .72, mat('#ffffff', .6, vcol=True), 'ovale', arco=.4, conca=.2, c1='#587a3a', c2='#87a862', seme=i, nv=16, nu=10); f.rotation_euler = (.3 * (-1) ** i, s * 1.0, .4 * (-1) ** i); f.location = (.02, 0, z)
def rosmarino():
    spin(FC.rametto(2.0, 26, '#4c7440', '#84a86e', .34), loc=(0, 0, 0)); gira(ry=22)
def curcuma():
    m = mat('#c98a3a', .6, strati=[('#a0682a', 'onda', 3, .55, 1, (.3, 1, 1)), ('#ddb070', 'rumore', 4, .55, .8)], rilievo=[('onda', 3, .4, (.3, 1, 1))]); tubo([(-1.0, .2, .8), (-.3, .2, .95), (.4, .2, .8), (1.0, .2, 1.05)], [.25, .36, .33, .2], m); tubo([(-.2, .2, .9), (-.1, .15, 1.4), (.1, .1, 1.75)], [.22, .22, .16], m); tubo([(.4, .2, .8), (.55, .1, .4), (.75, 0, .15)], [.22, .2, .14], m)
    for x, z in ((-.45, .35), (.05, .22)): d = disco(lambda t: .3 + .02 * math.cos(3 * t), None, lambda r, t, x, z: '#b0762f' if r > .93 else mix('#ee9420', '#d9741a', gradino(math.sin(r * 18), .2, 1) * .6), None, 30, 70, .12); d.rotation_euler = (-.4, 0, .1); d.location = (x, -.45, z)
def zafferano():
    random.seed(3); m = mat('#b3331c', .55, strati=[('#d9702a', 'rumore', 4, .5, .75)])
    for i in range(26): x, z, a = random.uniform(-.5, .5), random.uniform(.2, 1.1), random.uniform(0, 6); l = random.uniform(.5, .8); tubo([(x - l * math.cos(a), random.uniform(-.3, .3), z - l * math.sin(a) * .6), (x + .1, random.uniform(-.3, .3), z + .12), (x + l * math.cos(a), random.uniform(-.3, .3), z + l * math.sin(a) * .6)], [.03, .022, .05], m, ris=6)
def dadi(c='#c9a050', c2='#8a9a4a'):
    m = mat(c, .7, strati=[(c2, 'cella', 14, .72, .85), (scuri(c, .2), 'rumore', 6, .5, .75)], rilievo=[('rumore', 14, .5)]); scatola(.95, .95, .8, m, .06, 4, (-.45, .3, 0)).rotation_euler.z = .3; scatola(.95, .95, .8, m, .06, 4, (.62, 0, 0)).rotation_euler.z = -.25; scatola(.95, .95, .8, m, .06, 4, (.05, .1, .82)).rotation_euler.z = .1; gira(rx=16)
def maglietta(c='#8fb0c6', righe=None):
    p = [(-.38, 1.0), (-.95, .72), (-1.18, .18), (-.8, .02), (-.62, .3), (-.62, -1.0), (.62, -1.0), (.62, .3), (.8, .02), (1.18, .18), (.95, .72), (.38, 1.0), (.22, .84), (0, .78), (-.22, .84)]; m = stf(c, righe); o = sagoma(p, .3, m, .13, seg=5); gonfia(o, .05, 2, 1); [FC.tubo([(x, -.13, z) for x, z in ((-.36, 1.0), (-.2, .82), (0, .76), (.2, .82), (.36, 1.0))], .05, mat(scuri(c, .12), .9))]
def stf(c, r=None):
    st = [(x, 'Z', 0, a, a + .005) for x, a in ((r[0], .1), (r[1], -.15), (r[2], -.4), (c, -.65))][::-1] if r else ()
    return mat(c, .95, sheen=.4, rilievo=[('dist', 50, .3), ('rumore', 2, .3)], strati=[(r[2], 'Z', 0, -.62, -.61), (r[1], 'Z', 0, -.3, -.29), (r[0], 'Z', 0, .0, .01), (c, 'Z', 0, .3, .31)] if r else ())
def maglione():
    p = [(-.4, 1.0), (-.85, .85), (-1.25, -.55), (-.92, -.68), (-.66, .1), (-.66, -.95), (.66, -.95), (.66, .1), (.92, -.68), (1.25, -.55), (.85, .85), (.4, 1.0), (.2, .95), (-.2, .95)]; m = mat('#c98f7a', .98, sheen=.5, rilievo=[('onda', 7, .5, (1, 1, 0))], strati=[('#b0745f', 'onda', 7, .6, 1, (1, 1, 0))]); o = sagoma(p, .3, m, .07, seg=5); gonfia(o, .05, 2, 3); tubo([(.28 * math.cos(a), .14 * math.sin(a), 1.0) for a in (i * pi / 6 for i in range(12))], .1, m, True)
def gomitolo(c='#d9b08a'):
    m = mat(c, .9, sheen=.5, rilievo=[('onda', 30, .5, (1, 1, 1))]); random.seed(2); sfera(.82, m, (0, 0, .95), n=4)
    for i in range(38):
        ax = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u); h = random.uniform(-.35, .35); r = .88 * math.sqrt(1 - h * h); tubo([tuple(u * r * math.cos(a) + w * r * math.sin(a) + ax * h * .88 + Vector((0, 0, .95))) for a in (k * pi / 6 for k in range(12))], .052, m, True, ris=8, lisc=5)
    tubo([(.5, -.6, .3), (.9, -.7, .06), (1.3, -.6, .1), (1.5, -.7, .05)], .05, m)
def lavatrice():
    w = mat('#f6f4ee', .25, coat=.5); scatola(1.7, 1.3, 2.0, w, .08, 5); A = acciaio('#c6cbd1', .2); d = sagoma(cerchio(.62, 70, 0, .88), .1, A, .04, [cerchio(.45, 60, 0, .88)]); d.location.y = -.68; g = sfera(.46, mat('#7fb0cc', .05, coat=1, strati=[('#dcecf4', 'dist', 4, .35, .15)]), (0, -.63, .88), (1, .3, 1)); scatola(1.6, .03, .26, mat('#8fa9b8', .4), .01, 2, (0, -.65, 1.66)); k = cil(.09, 0, .1, A, .02); k.rotation_euler.x = pi / 2; k.location = (.5, -.66, 1.79); scatola(.5, .04, .12, mat('#fdfdfb', .4), .02, 2, (-.45, -.67, 1.73)); gira(rz=-20, rx=4)
def piatto(brillo=True):
    d = riv([(0, .5), (.03, .55), (.06, .8), (.14, 1.05), (.17, 1.06), (.15, .98), (.09, .75), (.06, .55), (.055, .001)], mat('#fbfaf5', .08, coat=1), 8); d.rotation_euler.x = pi / 2 - .1; t = tubo([(.86 * math.cos(a), -.115, .86 * math.sin(a)) for a in (i * pi / 16 for i in range(32))], .018, mat('#6f93ad', .3), True); t.rotation_euler.x = -.1; stella4((.62, -.4, .75), .42); stella4((.98, -.35, .3), .24)
def stella4(loc, r, c='#f2c24a'):
    p = [((r if i % 2 == 0 else r * .28) * math.sin(i * pi / 4), (r if i % 2 == 0 else r * .28) * math.cos(i * pi / 4)) for i in range(8)]; o = sagoma(p, .12 * r / .4, mat(c, .2, coat=.8, sss=.1), .04 * r / .4); o.location = loc; return o
def bicchiere_brillo():
    riv([(0, .42), (.03, .46), (1.9, .62)], None).hide_render = True; o = bpy.context.collection.objects[-1]; bpy.data.objects.remove(o); loft([(0, .45, .45, 2), (.06, .47, .47, 2), (1.9, .62, .62, 2), (1.9, .58, .58, 2), (.2, .43, .43, 2)], mat('#cfe6f2', .05, trans=.75, coat=1)); stella4((.65, -.6, 1.6), .42); stella4((.95, -.6, 1.05), .22)
def elettrodomestico(t):
    A = mat('#c9ccd1', .28, metal=.6, coat=.4); n = mat('#2f3338', .12, coat=1); w = mat('#f4f2ec', .28, coat=.5)
    if t == 'forno': scatola(1.9, 1.1, 1.75, A, .06, 4); scatola(1.6, .06, .95, n, .05, 4, (0, -.56, .18)); scatola(1.4, .03, .1, mat('#e8843a', .5, luce=.9), .01, 2, (0, -.6, .3)); tubo([(-.7, -.72, 1.24), (.7, -.72, 1.24)], .045, acciaio()); [setattr(k, 'location', (x, -.56, 1.52)) or setattr(k, 'rotation_euler', (pi / 2, 0, 0)) for x, k in ((x, cil(.09, 0, .1, n, .02)) for x in (-.6, -.2, .2, .6))]
    if t == 'frigo': scatola(1.3, 1.0, 1.4, mat('#a9c6c2', .25, coat=.6), .1, 6, (0, 0, 0)); scatola(1.3, 1.0, .75, mat('#a9c6c2', .25, coat=.6), .1, 6, (0, 0, 1.43)); tubo([(-.48, -.56, .75), (-.48, -.6, 1.2)], .045, acciaio()); tubo([(-.48, -.56, 1.6), (-.48, -.6, 1.95)], .045, acciaio())
    if t == 'microonde': scatola(2.1, 1.1, 1.2, w, .07, 5); scatola(1.35, .05, .85, n, .05, 4, (-.27, -.56, .17)); scatola(.34, .05, .85, mat('#8fa0a8', .4), .03, 3, (.76, -.56, .17)); tubo([(.5, -.66, .3), (.5, -.66, .95)], .04, acciaio())
    if t == 'fornello':
        scatola(2.1, 1.5, .22, n, .05, 4); 
        for x, y, r in ((-.52, .3, .32), (.52, .3, .32), (-.52, -.38, .26), (.52, -.38, .32)): [tubo([(x + q * math.cos(a), y + q * math.sin(a), .24) for a in (i * pi / 12 for i in range(24))], .025, mat('#e8683a', .5, luce=.9), True) for q in (r, r * .6)]
        gira(rx=34)
    if t == 'caffe': scatola(1.3, 1.1, .2, n, .06, 4); scatola(1.3, .5, 1.7, mat('#a4543a', .22, coat=.7), .08, 5, (0, .3, .1)); scatola(1.3, 1.1, .5, mat('#a4543a', .22, coat=.7), .1, 5, (0, 0, 1.55)); cil(.12, 1.3, 1.58, acciaio(), cy=-.25); riv([(.2, .22), (.23, .27), (.62, .33), (.6, .3)], mat('#fbf8f0', .15, coat=1)).location.y = -.25
    if t != 'fornello': gira(rz=-22, rx=5)
def schermo():
    scatola(2.2, .12, 1.35, mat('#2f3338', .25, coat=.6), .05, 4, (0, 0, .55)); scatola(2.05, .02, 1.2, mat('#7fb0cc', .1, coat=1, strati=[('#cfe6f2', 'X', 0, -.6, .9)]), .01, 2, (0, -.065, .625)); scatola(.2, .1, .5, mat('#5a6066', .3), .02, 2, (0, .05, .1)); scatola(.95, .5, .08, mat('#5a6066', .3), .03, 3); stella4((.6, -.2, 1.45), .3, '#fdfbf4'); gira(rz=-16)
def finestra():
    l = mat('#fbf8f0', .35, coat=.3); sagoma(rettangolo(1.8, 2.1, .04), .16, l, .03, [rettangolo(.72, .85, .02, cx=x, cz=z) for x in (-.4, .4) for z in (-.47, .47)]); sagoma(rettangolo(1.65, 1.95, .02), .03, mat('#a9d3e6', .05, coat=1, strati=[('#e6f4fa', 'onda', .5, .5, .9, (1, 1, 1))]), .005); stella4((.62, -.2, .75), .34); gira(rz=-14)
def piastrelle(c='#8fb8c4', c2='#e6eef0', dritte=True):
    for i in range(3):
        for j in range(3): scatola(.68, .16, .68, mat(c if (i + j) % 2 == 0 else c2, .15, coat=1), .045, 4, (-.74 + .74 * i, 0, .74 * j))
    scatola(2.24, .1, 2.24, mat('#d9d3c6', .9), .02, 2, (0, .06, -.04))
    if dritte: gira(rz=-16)
    else: spin(tutti(), rx=-1.0)
def parquet(): 
    for i in range(4):
        for j in range(2): o = scatola(1.2, .52, .12, CS.legno(('#c08a50', '#b07840', '#cc9a60', '#a8703a')[(i + j * 2) % 4], '#8f5c2e', (.12, 1, 1)), .02, 3, (-.62 + 1.24 * j + (.3 if i % 2 else -.3), -.8 + .54 * i, 0))
    gira(rx=42, rz=-18)
def marmo(): scatola(1.9, 1.9, .2, mat('#f4f2ee', .08, coat=1, strati=[('#c3c7cc', 'rumore', 1.3, .47, .5, (1, 2, 1)), ('#7f858d', 'rumore', 1.3, .5, .515, (1, 2, 1)), ('#f4f2ee', 'rumore', 1.3, .515, .55, (1, 2, 1))]), .04, 4); gira(rx=48, rz=-24)
def gres(): 
    for i in range(2):
        for j in range(2): scatola(1.0, 1.0, .16, mat('#b5a898', .5, strati=[('#94877a', 'rumore', 4, .45, .7), ('#cdc3b5', 'cella', 18, .8, .9)]), .03, 3, (-.53 + 1.06 * i, -.53 + 1.06 * j, 0))
    gira(rx=46, rz=-24)
def tappeto():
    m = mat('#a4543a', .98, sheen=.4, rilievo=[('dist', 30, .5)], strati=[('#e6d3a8', 'X', 0, -.85, -.84), ('#a4543a', 'X', 0, -.72, -.71), ('#33506b', 'dist', 1.6, .3, .28), ('#e6d3a8', 'X', 0, .71, .72), ('#a4543a', 'X', 0, .84, .85)]); griglia(60, 20, lambda u, v: ((u - .5) * 2.2, (v - .5) * 1.5, .02 * math.sin(u * 6)), m, .08); r = [cil(.24, -.75, .75, m)]; r[0].rotation_euler.x = pi / 2; r[0].location = (1.12, 0, .22)
    for s in (-.75, .75): [tubo([(-1.1, s * 0 + (i - 7) * .1, 0), (-1.3, (i - 7) * .1, -.02)], .025, mat('#e6d3a8', .9), ris=5) for i in range(15)] if s < 0 else None
    gira(rx=34, rz=-18)
def divano(c='#8f7a9a', pelle=False):
    m = mat(c, .95, sheen=.5, rilievo=[('dist', 40, .3)]) if not pelle else mat(c, .35, coat=.4, rilievo=[('rumore', 14, .25)]); scatola(2.3, 1.0, .5, m, .12, 6, (0, 0, .15)); scatola(2.2, .35, 1.1, m, .15, 6, (0, .4, .35)); [scatola(.38, 1.1, .85, m, .15, 6, (x, 0, .12)) for x in (-1.1, 1.1)]; [scatola(.92, .85, .26, m, .1, 6, (x, -.1, .6)) for x in (-.46, .46)]; [cil(.06, 0, .2, CS.legno('#6d4632', '#4a2d20'), cx=x, cy=-.35) for x in (-1.0, 1.0)]; gira(rz=-18, rx=8)
def borsa_pelle(): divano('#8a4f2c', True)
def mobile():
    l = CS.legno('#a8703c', '#7d4e28', (.12, 1, 1)); scatola(1.9, .9, 1.5, l, .04, 3, (0, 0, .3)); [scatola(1.7, .05, .4, CS.legno('#b98248', '#8f5c2e', (.12, 1, 1)), .03, 3, (0, -.45, .4 + .46 * i)) for i in range(3)]; [sfera(.05, acciaio(ORO), (x, -.5, .6 + .46 * i), n=3) for i in range(3) for x in (-.4, .4)]; [cil(.06, 0, .32, l, cx=x, cy=y) for x in (-.8, .8) for y in (-.35, .35)]; stella4((.85, -.6, 1.75), .36); gira(rz=-20, rx=5)
def pavimento(): piastrelle('#d9b48c', '#f1e6d2', False)
def scarico():
    A = acciaio('#c9ccd1', .2); cil(1.0, 0, .12, A, .05); n = mat('#24272b', .5); [cil(.09, .11, .13, n, .005, cx=R * math.cos(a), cy=R * math.sin(a)) for R, k in ((.3, 6), (.62, 12)) for a in (2 * pi * i / k for i in range(k))]; cil(.09, .11, .13, n, .005); gira(rx=50)
def muffa():
    random.seed(4); w = mat('#e6eef0', .15, coat=1); [scatola(.9, .14, .9, w, .04, 4, (-.48 + .96 * i, 0, .96 * j)) for i in (0, 1) for j in (0, 1)]; scatola(1.95, .08, 1.95, mat('#b9b3a4', .9), .02, 2, (0, .05, -.03)); m = [mat(c, .95, rilievo=[('rumore', 14, .6)]) for c in ('#3f5440', '#5f7352', '#2e3a30')]
    for i in range(46): a = random.gauss(0, .3); s = random.choice((0, 1)); x, z = (a, random.gauss(.95, .4)) if s else (random.gauss(0, .5), .94 + a * .5); r = random.uniform(.05, .15); sfera(r, m[i % 3], (x, -.07, z), (1, .3, 1), 3)
    gira(rz=-14)
def capelli(c='#8a5230', onda=1.0, c2=None):
    random.seed(3); M = [mat(q, .32, coat=.4) for q in (c, c2 or chiari(c, .18), scuri(c, .2))]
    for i in range(70):
        k = random.uniform(-1, 1); y = random.uniform(-.2, .2); r = .035; tubo([(k * .16 + (.32 * onda * math.sin(z * 2.9) + k * (.12 + .28 * math.sin(pi * min(1, z / 2.2)) ** .8)) * 1.0, y, 2.2 - z) for z in (0, .3, .6, .9, 1.2, 1.5, 1.8, 2.1)], [.03] + [r] * 6 + [.008], M[i % 3], ris=6, lisc=8)
    tubo([(.2 * math.cos(a), .24 * math.sin(a), 2.16) for a in (i * pi / 6 for i in range(12))], .055, mat(TERRA, .5), True)
def ricci(): 
    random.seed(3); M = [mat(q, .32, coat=.4) for q in ('#7a4424', '#96603a', '#5a301a')]
    for j in range(5): tubo([((j - 2) * .36 + .17 * math.cos(z * 9 + j), .17 * math.sin(z * 9 + j) - .1 * (j % 2), 2.1 - z - .1 * abs(j - 2)) for z in (i * .1 for i in range(20))], [.05] + [.105] * 18 + [.02], M[j % 3], ris=10, lisc=5)
    tubo([(-.85, 0, 2.12), (0, -.05, 2.2), (.85, 0, 2.12)], .09, mat(TERRA, .5))
def occhio():
    p = [(math.cos(t) * 1.15, math.sin(t) * .6 * abs(math.sin(t)) ** .35) for t in (2 * pi * i / 120 for i in range(120))]; b = disco(lambda t: (1.15 * math.cos(t), .62 * math.sin(t) * (1 - .35 * abs(math.cos(t)) ** 2)), mat('#fbf8f2', .15, coat=1), None, lambda r, t, x, z: .3 * (1 - r * r) ** .5, 40, 120, .05)
    i_ = disco(lambda t: .46, mat('#ffffff', .1, vcol=True, coat=1), lambda r, t, x, z: '#1c1a1a' if r < .42 else mix(mix('#5f8f9c', '#a9d0d3', .5 + .5 * math.sin(t * 24)), '#2f4f5a', gradino(r, .8, 1)), lambda r, t, x, z: .16 * (1 - r * r) ** .5 + .2, 40, 120, 0); h = sfera(.08, mat('#ffffff', .1, luce=1), (-.14, -.42, .16), n=3); k = mat('#3a2a24', .5); tubo([(1.18 * math.cos(t), -.06, .66 * math.sin(t) * (1 - .35 * abs(math.cos(t)) ** 2)) for t in (pi * (1 - q / 12) for q in range(13))], .045, k)
    for q in range(9): t = pi * (.88 - q * .095); x, z = 1.16 * math.cos(t), .64 * math.sin(t) * (1 - .35 * abs(math.cos(t)) ** 2); tubo([(x, -.08, z), (x * 1.12, -.2, z + .16), (x * 1.3, -.22, z + .3)], [.035, .028, .006], k)
def labbra():
    m = mat('#c8505c', .2, coat=.8, sss=.3); [tubo(p, r, m, ris=16) for p, r in (([(-1.0, .1, 0), (-.5, -.1, .2), (-.18, -.16, .3), (0, -.17, .2), (.18, -.16, .3), (.5, -.1, .2), (1.0, .1, 0)], [.05, .17, .2, .17, .2, .17, .05]), ([(-1.0, .1, 0), (-.5, -.1, -.24), (0, -.18, -.3), (.5, -.1, -.24), (1.0, .1, 0)], [.05, .2, .27, .2, .05]))]
def mano(): 
    global _; m = mat('#e8b48c', .4, sss=.35, coat=.1); O = [loft(smooth([(-.95, .27, .18, 2.2), (-.5, .26, .17, 2.2), (-.25, .33, .17, 2.3), (.1, .45, .17, 2.6), (.42, .46, .16, 2.8), (.55, .4, .12, 2.6), (.6, .2, .05, 2.4)]), m)]
    for x, a, L, r in ((-.33, -.13, .5, .092), (-.11, -.035, .66, .102), (.11, .035, .62, .1), (.32, .14, .46, .086)): tubo([(x, 0, .38), (x + math.sin(a) * L * .5, -.03, .48 + L * .5), (x + math.sin(a) * L, -.05, .48 + L)], [r * 1.12, r * 1.05, r * .88], m, ris=16); u = sfera(r * .62, mat('#f6d3bc', .15, coat=1), (x + math.sin(a) * L * 1.0, -.05 - r * .62, .5 + L), (1, .5, 1.25), 3)
    tubo([(.3, 0, -.12), (.5, -.03, .08), (.68, -.05, .38), (.74, -.05, .55)], [.16, .14, .11, .09], m, ris=16); o = riv([(-1.35, .3), (-1.32, .33), (-.9, .31), (-.88, .29)], mat('#8fb0c6', .9)); gira(ry=-12)
def piede():
    m = mat('#e8b48c', .45, sss=.35); p = [(.18, -1.0), (.42, -.75), (.4, -.35), (.38, .1), (.55, .45), (.5, .75), (.1, .85), (-.3, .72), (-.5, .4), (-.35, .0), (-.28, -.4), (-.32, -.75), (-.12, -1.0)]; o = sagoma([(x, z) for x, z in p[::-1]], .3, m, .13, morbida=True, seg=6)
    for x, z, r in ((.42, 1.02, .2), (.12, 1.12, .14), (-.11, 1.06, .125), (-.31, .96, .115), (-.48, .8, .105)): sfera(r, m, (x, 0, z), (1, .85, 1.15), 4)
def sole():
    m = mat('#f2b83a', .3, coat=.5, sss=.2); sfera(.6, m, (0, 0, 0), (1, .5, 1)); [spin([sagoma([(-.13, .0), (.13, .0), (0, .42)], .16, mat('#e89a2c', .3, coat=.5), .05)], ry=i * pi / 5, loc=(.72 * math.sin(i * pi / 5), 0, .72 * math.cos(i * pi / 5))) for i in range(10)]
def luna_s(): CS.luna(1.0); [stella4(l, r) for l, r in (((.55, -.1, .4), .34), ((.9, -.1, -.25), .2))]
def stella(): sagoma([((1 if i % 2 == 0 else .48) * math.sin(i * pi / 5), (1 if i % 2 == 0 else .48) * math.cos(i * pi / 5)) for i in range(10)], .34, mat('#f0bd45', .25, coat=.7, sss=.15), .13, seg=6)
def cuore(c='#c8505c'):
    def R(t): return (1.05 * math.sin(t) ** 3, .065 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)))
    m = mat(c, .2, coat=.8, sss=.2); disco(lambda t: R(t), m, None, lambda r, t, x, z: .42 * (1 - r ** 2.6) ** .6, 60, 160, 0); disco(lambda t: R(t), m, None, lambda r, t, x, z: -.2 * (1 - r ** 2.6) ** .6, 30, 160, 0)
def croce(c='#c0453a'): a, b = .32, .95; sagoma([(-a, -b), (a, -b), (a, -a), (b, -a), (b, a), (a, a), (a, b), (-a, b), (-a, a), (-b, a), (-b, -a), (-a, -a)], .4, mat(c, .25, coat=.6), .1, seg=5)
def casa():
    w = mat('#f4e6cc', .6); scatola(1.6, 1.1, 1.15, w, .03, 3); t = mat('#b5543a', .5, rilievo=[('onda', 4, .5, (0, 0, 1))]); o = smussa(mesh([(-1.02, -.75, 1.08), (1.02, -.75, 1.08), (1.02, .75, 1.08), (-1.02, .75, 1.08), (0, -.75, 2.0), (0, .75, 2.0)], [(0, 1, 4), (2, 3, 5), (1, 2, 5, 4), (3, 0, 4, 5), (3, 2, 1, 0)], t, False), .04, 3); scatola(.4, .06, .72, mat('#7d4e2e', .5), .02, 3, (0, -.55, 0)); [scatola(.32, .06, .34, mat('#8fc0d9', .1, coat=1), .02, 3, (x, -.55, .5)) for x in (-.5, .5)]; scatola(.26, .26, .6, mat('#c98a6a', .6), .02, 2, (.5, .2, 1.45)); gira(rz=-20, rx=6)
def zampa():
    m = mat('#7d5238', .6, sheen=.3); sagoma([(-.6, -.55), (-.35, -.75), (0, -.66), (.35, -.75), (.6, -.55), (.5, -.15), (.2, .12), (-.2, .12), (-.5, -.15)], .36, m, .15, morbida=True, seg=6); [sfera(1, m, (x, 0, z), (.21, .17, .29), 4) for x, z in ((-.74, .22), (-.29, .62), (.29, .62), (.74, .22))]
def foglia_s(): spin([foglia(2.0, 1.15, mat('#ffffff', .32, vcol=True, coat=.4, sss=.15), 'ovale', arco=.12, conca=.15, c1='#3f8a3a', c2='#7fb850', nerv='#d3e6a4'), tubo([(0, 0, .05), (.02, .02, -.4)], .04, mat('#7da84a', .5))], ry=.6)
def spazzola_cap(): CS.spazzola()
def smacchia(): maglietta('#f4f1e8'); o = [sagoma([(x * k + .15, z * k - .15) for x, z in ((.45, .1), (.3, .38), (0, .3), (-.3, .42), (-.42, .1), (-.35, -.25), (-.05, -.4), (.25, -.33))], .06, mat('#8a4a34', .5, coat=.3), .025, morbida=True) for k in (.75,)]; o[0].location.y = -.17; q = sfera(.09, mat('#8a4a34', .5, coat=.3), (.5, -.16, -.5), (1, .35, 1), 3)
def tarma():
    c = mat('#c9b08a', .8, sheen=.5, strati=[('#8f7450', 'rumore', 4, .5, .7)]); [spin([sagoma([(0, 0), (.45, .35), (1.0, .4), (1.05, .05), (.7, -.35), (.2, -.4)] if s > 0 else [(0, 0), (-.2, -.4), (-.7, -.35), (-1.05, .05), (-1.0, .4), (-.45, .35)], .07, c, .025, morbida=True)], loc=(0, .05, 0), rz=-.25 * s) for s in (-1, 1)]; tubo([(0, -.05, .5), (0, -.1, .1), (0, -.05, -.6)], [.13, .17, .07], mat('#8a7050', .9, sheen=.6)); [tubo([(s * .05, -.1, .58), (s * .25, -.15, .85), (s * .5, -.1, .95)], .018, mat('#6d5438', .8)) for s in (-1, 1)]
def aspirapolvere():
    r = mat('#a4543a', .22, coat=.7); n = mat('#33383d', .4); loft(rnd(0, .85, .75, .5, 3, .2), r); [sfera(1, n, (x, -.1, .22), (.1, .28, .28), 4) for x in (-.72, .72)]; tubo([(.2, -.1, .75), (.1, -.1, 1.7), (-.7, -.2, 1.9), (-1.15, -.3, 1.2), (-1.35, -.35, .15)], .075, n); loft(rnd(0, .16, .42, .14, 5, .05, -1.4, cy=-.4), n); cil(.09, 1.1, 1.3, acciaio(), cx=-1.17, cy=-.3)
def ricotta():
    m = mat('#fbf9f2', .5, sss=.4, rilievo=[('rumore', 7, .6)]); o = riv([(.12, .95), (.2, .98), (.5, .88), (.52, .92), (.8, .8), (.82, .84), (1.08, .7), (1.1, .73), (1.25, .55), (1.3, .01)], m, 6); d = riv([(0, .7), (.04, 1.0), (.14, 1.3), (.17, 1.3), (.1, .9), (.09, .01)], mat('#7fa88a', .12, coat=1)); gira(rx=16)
def pastella(c, c2): return [cil(.55, 0, .3, mat(c, .75, strati=[(c2, 'cella', 26, .75, .9)], rilievo=[('dist', 26, .3)]), .08)]
def pastiglie(c='#f4f3ec', c2='#8fc0cc'): sparsi(lambda: pastella(c, c2), [((-.6, .3, .1), (.25, 0, 0), 1), ((.6, .3, .1), (.25, 0, 0), 1), ((0, -.4, .35), (.95, .2, 0), 1)])
def cera():
    [sfera(.17, mat('#f0ddc4', .35, sss=.5), ((i % 4) * .4 - .6, .1 * (i // 4), .3 + .42 * (i // 4)), n=4) for i in range(8)]
def cerotto_naso():
    o = sagoma([(-1.1, .25), (-.9, .42), (-.3, .3), (0, .36), (.3, .3), (.9, .42), (1.1, .25), (1.1, -.25), (.9, -.42), (.3, -.3), (0, -.36), (-.3, -.3), (-.9, -.42), (-1.1, -.25)], .06, mat('#e2b48c', .85, rilievo=[('dist', 20, .5)]), .02, morbida=True)
    for v in o.data.vertices: v.co.y += .5 * v.co.x ** 2 * .6
    b = [sagoma(rettangolo(1.5, .06, .02, cz=z), .03, mat('#c98f64', .7), .01) for z in (-.1, .1)]
    for q in b:
        for v in q.data.vertices: v.co.y += .3 * v.co.x ** 2 - .035
    gira(rx=14, ry=-10)
def striscia():
    griglia(20, 40, lambda u, v: ((u - .5) * 1.0, -.5 * gradino(v, .55, 1) ** 2, 2.2 * v - .4 * gradino(v, .55, 1)), mat('#e8c06a', .3, coat=.6, sss=.2), .05); griglia(20, 40, lambda u, v: ((u - .5) * 1.12, .05, 2.3 * v - .05), mat('#fbf6ea', .8), .03); gira(ry=14, rz=-16)
def preservativo():
    m = mat('#d9a7a0', .2, trans=.2, coat=.8, sss=.3); [tubo([(r * math.cos(a), 0, r * math.sin(a)) for a in (i * pi / 10 for i in range(20))], w, m, True) for r, w in ((.85, .13), (.66, .07))]; disco(lambda t: .72, m, None, lambda r, t, x, z: .06 * (1 - r) + .22 * math.exp(-(r / .2) ** 4), 40, 90, .03)
def garza():
    scatola(1.7, 1.7, .22, mat('#fbfaf5', .95, strati=[('#dfe3e0', 'onda', 12, .5, 1, (1, 0, 0)), ('#dfe3e0', 'onda', 12, .5, 1, (0, 1, 0))], rilievo=[('onda', 12, .5, (1, 0, 0)), ('onda', 12, .5, (0, 1, 0))]), .08, 4); o = scatola(1.7, 1.7, .22, mat('#fbfaf5', .95, strati=[('#dfe3e0', 'onda', 12, .5, 1, (1, 0, 0)), ('#dfe3e0', 'onda', 12, .5, 1, (0, 1, 0))]), .08, 4, (.05, .03, .23)); gira(rx=44, rz=-24)
def fogli(c='#8fc0d3', c2='#e6b8c4'):
    [griglia(30, 30, lambda u, v, i=i: ((u - .5) * 1.6 + .1 * i, (v - .5) * 1.5 + .1 * i, .16 * i + .09 * math.sin(u * 5 + i) + .05 * math.sin(v * 6)), mat(q, .9, rilievo=[('dist', 26, .4)]), .03) for i, q in enumerate((c, c2, '#fbf8f0'))]; gira(rx=40, rz=-22)
def filtro():
    m = mat('#fbf9f2', .9); cil(.7, 0, .16, mat('#5f8a92', .35, coat=.3), .04); cil(.7, 1.25, 1.41, mat('#5f8a92', .35, coat=.3), .04); griglia(480, 4, lambda u, v: ((.58 + .07 * math.cos(u * 2 * pi * 40)) * math.cos(2 * pi * u), (.58 + .07 * math.cos(u * 2 * pi * 40)) * math.sin(2 * pi * u), .1 + 1.2 * v), m); cil(.3, 1.4, 1.43, mat('#2f3a3e', .5), .005); gira(rx=16)
def fiammifero():
    [spin([scatola(.11, .11, 1.7, CS.legno('#e2c08c', '#c9a064'), .01, 2), sfera(.13, mat('#a4342a', .7, rilievo=[('rumore', 12, .5)]), (0, 0, 1.75), (1, 1, 1.35), 4)], ry=a, loc=(x, y, 0)) for a, x, y in ((-.35, .1, .1), (0, .2, -.05), (.38, .3, -.15))]
def piastrina(): scatola(1.6, 1.0, .14, mat('#6fa5b8', .9, strati=[('#8fc0d0', 'rumore', 8, .5, .7)], rilievo=[('dist', 30, .3)]), .03, 3).rotation_euler.z = .2; scatola(1.6, 1.0, .14, mat('#6fa5b8', .9, rilievo=[('dist', 30, .3)]), .03, 3, (.1, .05, .16)).rotation_euler.z = -.15; gira(rx=40)
def sacco(c='#4a5058', r='#c0573f'):
    m = mat(c, .3, coat=.5, rilievo=[('rumore', 3, .8, (1, 1, .5))]); o = loft(smooth([(0, .55, .5, 2), (.08, .75, .65, 2), (.5, .92, .78, 2), (1.0, .85, .72, 2), (1.35, .45, .4, 2), (1.5, .14, .13, 2), (1.58, .16, .15, 2), (1.95, .42, .3, 2)]), m); gonfia(o, .13, 2.6, 2); tubo([(.17 * math.cos(a), .16 * math.sin(a), 1.52) for a in (i * pi / 6 for i in range(12))], .05, mat(r, .5), True)
def tortilla(): [cil(.95, .07 * i, .07 * i + .06, mat('#f1dfb4', .8, strati=[('#c08a4a', 'rumore', 4, .6, .7), ('#fbf0d2', 'rumore', 2.5, .5, .75)]), .025) for i in range(5)]; gira(rx=42)
def fetta_b(c='#d9964a', c2='#f1cf92', n=2):
    p = [(-.7, -.9), (.7, -.9), (.75, .3), (.88, .62), (.6, .95), (-.6, .95), (-.88, .62), (-.75, .3)]
    for i in range(n): e = spin([sagoma(p, .26, mat(scuri(c, .1), .6), .06, morbida=False, seg=4), disco(lambda t: tuple(v * 1.0 for v in _pol(p, t)), mat(c2, .75, strati=[(c, 'rumore', 3, .5, .72)], rilievo=[('dist', 12, -.6), ('rumore', 9, .5)]), None, None, 30, 100, 0)], loc=(-.25 + .5 * i, .3 - .5 * i, 0), ry=-.1 + .2 * i, rz=.15); e.children[1].location.y = -.135
def _pol(p, t):
    c, s = math.cos(t), math.sin(t); best = 9
    for (x1, z1), (x2, z2) in zip(p, p[1:] + p[:1]):
        d = c * (z2 - z1) - s * (x2 - x1)
        if abs(d) > 1e-9:
            r = (x1 * (z2 - z1) - z1 * (x2 - x1)) / d; k = (x1 * s - z1 * c) / d if abs(d) > 1e-9 else -1; u = ((r * c - x1) * (x2 - x1) + (r * s - z1) * (z2 - z1)) / ((x2 - x1) ** 2 + (z2 - z1) ** 2)
            if r > 0 and -1e-6 <= u <= 1 + 1e-6: best = min(best, r)
    return best * c * .93, best * s * .93
def fetta_biscottata(): fetta_b('#c98238', '#e6b468')
def pancarre(): fetta_b('#c08a48', '#faf0d8')
def cracker():
    for i in range(2): e = spin([sagoma(rettangolo(1.7, 1.7, .12), .13, mat('#e2b468', .7, strati=[('#c08038', 'rumore', 3, .52, .75), ('#f4dca4', 'rumore', 5, .55, .8)], rilievo=[('rumore', 8, .4)]), .04)] + [sfera(.05, mat('#a86a2c', .8), (-.55 + .37 * a, -.065, -.55 + .37 * b), (1, .3, 1), 2) for a in range(4) for b in range(4)], ry=.2 - .4 * i, loc=(-.2 + .4 * i, .3 - .5 * i, 0), rz=.15)
def galletta(): 
    for i in range(2): o = cil(.95, 0, .26, mat('#f4ead0', .8, strati=[('#dcc494', 'dist', 7, .4, .8)], rilievo=[('dist', 7, -1)]), .09); gonfia(o, .06, 5, i); o.rotation_euler = (.95, 0, .1); o.location = (-.25 + .5 * i, .4 - .6 * i, .6)
def crostini(): 
    random.seed(4); m = mat('#d9a052', .7, strati=[('#a8682a', 'rumore', 2.5, .5, .75), ('#f0d298', 'rumore', 4, .55, .8)], rilievo=[('dist', 7, .7)])
    for x, y, z in ((-.65, .2, 0), (0, .3, 0), (.65, .2, 0), (-.3, -.4, 0), (.4, -.4, 0), (-.3, .1, .5), (.35, .05, .5), (0, 0, 1.0)): scatola(.5, .5, .48, m, .05, 3, (x, y, z)).rotation_euler = (random.uniform(-.2, .2), random.uniform(-.2, .2), random.uniform(-.8, .8))
    gira(rx=14)
def cereali():
    random.seed(4); M = [mat(c, .55, coat=.2, strati=[('#c98a3a', 'rumore', 3, .5, .75)], rilievo=[('rumore', 6, .6)]) for c in ('#e8b458', '#dca347', '#f0c470')]
    for i in range(34): a, q = random.uniform(0, 6.28), math.sqrt(random.random()); s = random.uniform(.2, .3); e = griglia(12, 12, lambda u, v: ((u - .5) * 2 * math.sqrt(max(.0, 1 - (2 * v - 1) ** 2 * .9)), (v - .5) * 1.7, .5 * (u - .5) ** 2 + .35 * (v - .5) ** 2 + .1 * math.sin(u * 7)), M[i % 3], .1); e.scale = (s,) * 3; e.location = (q * math.cos(a), .7 * q * math.sin(a), .7 * (1 - q) + .1); e.rotation_euler = (random.uniform(-.7, .7), random.uniform(-.7, .7), random.uniform(0, 6))
    gira(rx=26)
def avena():
    random.seed(4); M = [mat(c, .8, strati=[('#c9a870', 'rumore', 4, .5, .75)]) for c in ('#ead5a8', '#dfc590', '#f3e4c2')]
    for i in range(90): a, q = random.uniform(0, 6.28), math.sqrt(random.random()); o = sfera(.17, M[i % 3], (q * math.cos(a), .75 * q * math.sin(a), .75 * (1 - q) + .06), (1, .75, .22), 3); o.rotation_euler = (random.uniform(-.7, .7), random.uniform(-.7, .7), random.uniform(0, 6))
    sfera(1, M[1], (0, 0, 0), (.9, .65, .5), 3); gira(rx=26)
def cetriolini():
    m = mat('#6f8f3a', .3, coat=.6, strati=[('#4f6f2a', 'rumore', 2.5, .5, .75), ('#a5b862', 'dist', 5, .25, .1)], rilievo=[('dist', 5, -.6)]); [tubo([(x - .55, y, z + .12 * s), (x, y, z), (x + .55, y, z + .16 * s)], [.13, .24, .14], m, ris=18) for x, y, z, s in ((-.1, .2, 1.1, 1), (.15, 0, .65, -1), (-.1, -.2, .2, 1))]; gira(ry=-24)
def acciuga():
    def f(): m = mat('#b9c4ca', .2, metal=.4, coat=.6, strati=[('#3f5870', 'Y', 0, .02, .1)]); a = loft(smooth([(-1.05, .02, .03, 2), (-.95, .08, .1, 2), (-.55, .11, .17, 2), (.2, .1, .15, 2), (.75, .04, .05, 2), (.85, .03, .06, 2), (1.1, .02, .22, 2)]), m, 40); e = sfera(.035, mat('#15181c', .2, coat=1), (.09, -.04, -.82), n=3); return [a, e]
    for z, y, d in ((1.0, .2, 1), (.6, 0, -1), (.2, -.2, 1)): o = f(); e = spin(o); e.rotation_euler = (0, 0, pi / 2); e2 = spin([e], ry=pi / 2 * d - .25, loc=(0, y, z))
def dattero(): m = mat('#6d3a1e', .3, coat=.6, strati=[('#94562c', 'rumore', 3, .5, .75), ('#4a2412', 'rumore', 5, .55, .75, (1, 1, .3))], rilievo=[('rumore', 5, .6, (1, 1, .25))]); [spin([sfera(1, m, (0, 0, 0), (.33, .31, .68), 5), sfera(.09, mat('#c9a06a', .7), (0, 0, .67), n=3)], ry=a, loc=l) for a, l in ((-.5, (-.5, .2, 1.2)), (.6, (.5, .1, .95)), (1.35, (-.1, -.3, .4)))]
def patatina(): 
    m = mat('#eebf52', .45, coat=.3, sss=.2, strati=[('#d08c2c', 'rumore', 2.2, .55, .8), ('#f8dc8c', 'rumore', 4, .5, .8)]); 
    for l, r, s in (((-.35, .3, 1.15), (.2, .3, .3), 1), ((.5, .0, .85), (-.2, -.5, -.4), .95), ((-.25, -.4, .42), (.5, .2, .1), .95)): e = spin([griglia(40, 40, lambda u, v: (lambda a, q: (.82 * q * math.cos(a), .35 * (q * math.cos(a)) ** 2 - .3 * (q * math.sin(a)) ** 2 + .02 * math.sin(q * math.cos(a) * 26), .66 * q * math.sin(a)))(2 * pi * u, v), m, .035)], *r, loc=l, sc=s)
def chicco_caffe():
    def f(): m = mat('#5a3320', .35, coat=.4, strati=[('#7a4a2e', 'rumore', 4, .5, .8)]); o = sfera(1, m, n=6); [setattr(v, 'co', Vector((v.co.x * .52, (v.co.y * .42 if v.co.y > 0 else v.co.y * .3) + .13 * math.exp(-((v.co.x - .05 * math.sin(v.co.z * 4)) / .06) ** 2) * (v.co.y < 0), v.co.z * .75))) for v in o.data.vertices]; return [o]
    sparsi(f, [((-.5, .2, 1.25), (0, -.4, 0), 1), ((.55, .1, 1.05), (0, .5, 0), 1), ((-.05, -.3, .45), (0, 1.1, 0), 1)])
def camomilla(): 
    def f(): O = [sfera(.28, mat('#eebc3a', .7, rilievo=[('dist', 12, .8)]), (0, -.06, 0), (1, .7, 1), 4)]; O += [spin([sagoma([(0, .2), (.12, .4), (.13, .7), (0, .85), (-.13, .7), (-.12, .4)], .05, mat('#fdfbf4', .5, sss=.2), .02, morbida=True)], rx=.12, ry=2 * pi * i / 13) for i in range(13)]; return O
    sparsi(f, [((-.35, .1, 1.6), (.0, 0, .1), .95), ((.72, 0, .95), (.1, .2, -.2), .72)]); tubo([(-.35, .15, 1.5), (-.2, .2, .7), (0, .2, 0)], .045, mat('#6d9a45', .5)); tubo([(.72, .1, .9), (.45, .2, .4), (.05, .2, .1)], .04, mat('#6d9a45', .5))
def fiore_lavanda():
    c = [mat(q, .7, sheen=.4) for q in ('#8a74b5', '#a08cc8', '#7560a0')]; random.seed(2)
    for x, a in ((-.35, -.28), (0, 0), (.35, .28)):
        O = [tubo([(0, 0, 0), (0, 0, 1.5)], .035, mat('#6d8f55', .6))]
        for i in range(48): z = 1.0 + 1.0 * i / 48; r = .16 * (1 - .5 * i / 48); t = i * 2.4; O.append(sfera(.075, c[i % 3], (r * math.cos(t), r * math.sin(t), z), (1, 1, 1.4), 3))
        spin(O, ry=a, loc=(x, 0, 0))
def aloe(): 
    m = mat('#6fa06a', .3, coat=.4, sss=.2, strati=[('#d3e3b8', 'dist', 7, .1, .05), ('#4f7f50', 'rumore', 2, .5, .8)])
    for a, y, L in ((-.95, .1, 1.4), (-.45, .25, 1.9), (.05, .3, 2.1), (.5, .2, 1.85), (1.0, .05, 1.4), (-.7, -.2, 1.2), (.2, -.3, 1.35), (.75, -.2, 1.15)): spin([loft(smooth([(0, .2, .1, 2), (L * .4, .17, .08, 2), (L * .8, .08, .04, 2), (L, .008, .008, 2)]), m, 24)], ry=a, loc=(a * .12, y, 0))
def bolla_ox(): 
    [sfera(r, mat('#a9d3e6', .06, trans=.55, coat=1), l, n=5) for r, l in ((.55, (-.35, 0, .7)), (.38, (.5, -.1, 1.15)), (.25, (.45, -.2, .4)), (.17, (-.2, -.2, 1.5)))]
def fulmine(c='#f0bd45'): sagoma([(.15, 1.1), (-.62, -.12), (-.1, -.12), (-.28, -1.1), (.6, .2), (.08, .2), (.45, 1.1)], .4, mat(c, .22, coat=.7), .09, seg=5)
def spolverio():
    m = mat('#b9b2a6', .95, sheen=.5, rilievo=[('rumore', 9, .8)]); [gonfia(sfera(r, m, l, n=5), .12, 4, i) for i, (r, l) in enumerate(((.5, (-.45, 0, .5)), (.42, (.35, 0, .45)), (.38, (-.05, .1, .95)), (.22, (.85, -.1, .3)), (.12, (.6, -.2, 1.1)), (.09, (-.75, -.2, 1.15))))]
def bastoncini():
    [scatola(1.7, .42, .42, mat('#dc9440', .75, strati=[('#b0641f', 'rumore', 4, .5, .75), ('#f0c67c', 'cella', 16, .75, .9)], rilievo=[('rumore', 16, .9), ('dist', 18, .5)]), .09, 4, l) for l in ((0, .3, 0), (.1, -.25, 0), (.05, .0, .42))]; gira(rx=22, rz=-24)
def pizza_impasto(): o = sfera(1, mat('#f3e2bb', .6, sss=.3, strati=[('#e6cd98', 'rumore', 2, .5, .8)]), (0, 0, .55), (1.1, 1, .62)); gonfia(o, .06, 1.5, 2); [bpy.data.objects.remove(o) for o in ()]; tubo([(-1.15, -.75, .1), (1.15, -.95, .1)], .17, CS.legno('#c9985c', '#a87440', (.12, 1, 1))); [tubo([(s * 1.15, -.85 - .1 * s, .1), (s * 1.5, -.85 - .13 * s, .1)], .07, CS.legno('#a8703c', '#7d4e28')) for s in (-1, 1)]; gira(rx=14)
def piselli(): random.seed(1); m = mat('#7fae45', .3, coat=.4, sss=.2, strati=[('#9cc862', 'rumore', 2, .5, .8)]); [sfera(.3, m, l, n=4) for l in ((-.6, .2, .3), (0, .3, .3), (.6, .2, .3), (-.32, -.3, .3), (.32, -.3, .3), (-.3, .05, .78), (.3, .05, .78), (0, 0, 1.22))]
def zucchero_g(c='#fdfcf8', c2='#eef0ee'):
    m = mat(c, .5, strati=[(c2, 'cella', 26, .3, .9)], rilievo=[('dist', 26, .5)]); [setattr(scatola(.62, .62, .58, m, .06, 4, l), 'rotation_euler', (0, 0, r)) for l, r in (((-.42, .25, 0), .2), ((.42, .1, 0), -.25), ((0, .15, .58), .5), ((.05, -.6, 0), .1))]; gira(rx=16)
E3 = {}
def _k(n, f, *a, **k): E3[n] = lambda: f(*a, **k)
for n in 'penne rigatoni fusilli farfalle orecchiette stelline linguine bucatini lasagne cannella garofano noce_moscata origano rosmarino curcuma zafferano maglione lavatrice piatto schermo finestra parquet marmo gres tappeto mobile scarico muffa ricci occhio labbra mano piede sole stella croce casa zampa tarma aspirapolvere cera cerotto_naso striscia preservativo garza filtro fiammifero piastrina tortilla fetta_biscottata pancarre cracker galletta crostini cereali avena cetriolini acciuga dattero patatina chicco_caffe camomilla fiore_lavanda aloe bolla_ox fulmine spolverio bastoncini piselli bicchiere_brillo gomitolo divano pavimento cuore fogli'.split(): _k(n, globals()[n])
_k('ricotta', ricotta); _k('luna', luna_s); _k('foglia', foglia_s); _k('impasto', pizza_impasto); _k('macchia', smacchia); _k('divano_pelle', divano, '#8a4f2c', True); _k('piastrelle', piastrelle); _k('zucchero', zucchero_g); _k('zucchero_canna', zucchero_g, '#c08a4a', '#a56e34'); _k('zucchero_velo', polvere, '#fdfcfa'); _k('dado_veg', dadi); _k('dado_carne', dadi, '#a8703c', '#5f3a22')
_k('foglietti_col', fogli, '#d98f7a', '#7fa8c4'); _k('penne_int', penne, '#a8703c'); _k('farfalle_sg', farfalle, '#f4dfa8'); _k('capelli', capelli); _k('capelli_lisci', capelli, '#a8703c', .15); _k('capelli_neri', capelli, '#3a2a26', .4); _k('capelli_rossi', capelli, '#a8432a', .7); _k('capelli_biondi', capelli, '#d9a950', .8)
for n, a in dict(alloro=('lancia', '#5f7d3a', '#8aa65c', 3, 1.7, .62), salvia=('ovale', '#7f9a80', '#a9bfa6', 3, 1.7, .62, '#d9e3d0', .6), basilico=('ovale', '#2f7a2c', '#5da544', 3, 1.5, .95), menta=('ovale', '#3f8f5a', '#74bd86', 3, 1.5, .9)).items(): _k(n, foglie, *a)
for n, c in dict(p_paprika='#b8412a', p_curry='#d9a02c', p_cacao='#5a3322', p_farina='#f8f3e6', p_ceci='#e6c878', p_integrale='#d3b080', p_semola='#efd488', p_mais='#f3e2a0', p_zenzero='#dfc58c', p_aglio='#f1e6c8', p_caffe='#4a2c1e', p_orzo='#8a5a34', p_bianca='#fbfbf8', p_polenta='#ecc04a', p_lievito='#d9c09a').items(): _k(n, polvere, c)
for n in CHICCHI: _k(n, chicchi, n)
for n, c in dict(maglia_nera='#33363c', maglia_bianca='#f8f6f0', maglia_azzurra='#8fb8d0', maglia_rosa='#dfa9b0').items(): _k(n, maglietta, c)
_k('maglia_colori', maglietta, '#f3ead8', ('#c0573f', '#e2b34a', '#4f8f9c'))
for n, a in dict(sacco_nero=('#4a5058',), sacco_verde=('#6f9a62', '#f3ead0'), sacco_giallo=('#dfb948', '#5f6f7a'), sacco_carta=('#7fa8c9', '#f3ead0'), sacco_grande=('#33363c', '#dfb948'), sacco_bianco=('#f3f1ea', '#7fa8c9')).items(): _k(n, sacco, *a)
for t in 'forno frigo microonde fornello caffe'.split(): _k('e_' + t, elettrodomestico, t)
_k('pastiglie_v', pastiglie); _k('lametta', CS.lametta); _k('panno_c', CS.panno, 'microfibra'); _k('gruccia', CS.gruccia); _k('spugna_b', CS.spugna); _k('capsule', CS.capsula_detersivo); _k('batuffolo', CS.batuffolo); _k('mollette', CS.molletta_bucato); _k('gnocchi', FC.gnocchi); _k('merluzzo', FC.trancio_pesce, 'merluzzo'); _k('lamponi_s', FC.lampone); _k('spinaci_s', FC.mazzo, 'spinaci'); _k('carciofo', FC.carciofo); _k('pinzette', CS.pinzette); _k('pennello', CS.pennello_barba); _k('prezzemolo', FC.mazzo, 'prezzemolo'); _k('friselle', FC.anello, 'f'); _k('taralli', FC.anello)
_k('bufala', FC.mozzarella, True); _k('stracchino', FC.vaschetta, 'stracchino'); _k('tacchino', FC.vaschetta, 'spezzatino'); _k('nido', FC.nido); _k('ulivo_marsiglia', FC.panetto, 'm'); _k('piatto_pila', CS.piatti_carta); _k('paglietta', CS.paglietta); _k('guanti_l', CS.guanti)

# Noto ricolorate per le etichette: nome → (sorgente, tinta 0..360 o None, saturazione, luminosità)
NOTO = dict(fagioli_neri=('Beans', 0, .12, .42), cannellini=('Beans', 40, .22, 1.75), borlotti=('Beans', 14, .5, 1.25), pesce_argento=('Fish', 205, .18, 1.0), pesce_verde=('Fish', 150, .3, .85), uva_rossa=('Grapes', 345, .8, .75), uva_bianca=('Grapes', 72, .6, 1.15), fiore_azzurro=('Hibiscus', 208, .7, 1.05, 280, 372), fiore_giallo=('Hibiscus', 42, .9, 1.3, 280, 372), fiore_viola=('Hibiscus', 268, .55, .95, 280, 372), fiore_bianco=('Hibiscus', 340, .13, 1.35, 280, 372), goccia_verde=('Droplet', 140, .6, .85), goccia_ambra=('Droplet', 34, .95, 1.0), goccia_rosa=('Droplet', 340, .5, 1.0), goccia_viola=('Droplet', 268, .5, .95), goccia_blu=('Droplet', 215, .9, .75), olio_goccia=('Droplet', 44, .95, 1.05), loto_bianco=('Lotus', 40, .15, 1.15), loto_viola=('Lotus', 270, .55, .9), tulipano_g=('Tulip', 45, .95, 1.2), bolle_rosa=('Bubbles', 330, .6, 1.0), scintille_blu=('Sparkles', 205, .7, 1.0), peperone_rosso=('Bell_pepper', 4, .95, 1.05), funghetto=('Brown_mushroom', None, .8, 1.05), scudo_verde=('Shield', 140, .5, .9))
if __name__ == '__main__':
    import motore; CART['noto'], CART['simboli'] = sys.argv[1:3]; CART['etichette'] = sys.argv[2] + '/etichette'; os.makedirs(CART['etichette'], exist_ok=True); sel = sys.argv[3:]
    from emoji import ricolora
    for n, (s, h, sa, v, *da) in NOTO.items():
        p = f'{CART["simboli"]}/{n}.png'
        if not os.path.exists(p) and (not sel or n in sel): ricolora(Image.open(f'{CART["noto"]}/{s}.png').convert('RGBA'), h, sa, v, *da).save(p)
    L = [n for n in (sel or E3) if n in E3 and not os.path.exists(f'{CART["simboli"]}/{n}.png')]
    for n in L:
        try: scena(256, 40); E3[n](); inquadra(); rendi(f'{CART["simboli"]}/{n}.png'); print('fatto', n, flush=True)
        except Exception as e: print('ERRORE', n, repr(e), flush=True)
