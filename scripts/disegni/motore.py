"""Motore 3D dei disegni di HM (DES-3): luci, camera, materiali e forme di base della prova di stile approvata.
Non si lancia da solo: lo usano contenitori.py, forme_nuove_*.py, simboli3d.py e rendi.py. Serve: pip install bpy==5.3.1 pillow numpy."""
import bpy, math, random, os, hashlib
import numpy as np
from mathutils import Vector, Matrix, noise
from PIL import Image, ImageDraw

pi = math.pi
CART = {'noto': '', 'simboli': '', 'etichette': ''}  # cartelle, impostate da rendi.py

# ---------- colori ----------
def rgb(h): return [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
def lin(h, a=1):
    c = rgb(h) if isinstance(h, str) else h
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [a]
def mix(a, b, t):
    a, b = (rgb(x) if isinstance(x, str) else x for x in (a, b)); t = min(1, max(0, t))
    return [p + (q - p) * t for p, q in zip(a, b)]
def gradino(x, a, b):
    t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

# ---------- etichette ----------
def _ritaglia(nome):
    for d in ('simboli', 'noto'):
        p = os.path.join(CART[d], nome + '.png')
        if os.path.exists(p):
            im = Image.open(p).convert('RGBA'); return im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    raise FileNotFoundError(nome)
def _posa(base, nome, cx, cy, lato):
    im = _ritaglia(nome); k = lato / max(im.size); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    base.alpha_composite(im, (round(cx - im.width / 2), round(cy - im.height / 2)))
def etichetta(sim, bordo='#7c93a8', fondo='#fbf7ef', asp=1, cornice=True, k=.86, tonda=False, nuda=False):
    """Etichetta di carta con l'immagine. sim: nome, oppure (principale, piccola) con la piccola in basso a destra. asp = larghezza/altezza. nuda = solo il simbolo."""
    chiave = hashlib.md5(repr((sim, bordo, fondo, asp, cornice, k, tonda, nuda)).encode()).hexdigest()[:12]
    p = os.path.join(CART['etichette'], chiave + '.png')
    if os.path.exists(p): return p
    H = 512; W = round(H * asp); im = Image.new('RGBA', (W * 2, H * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im); L = min(W, H) * 2
    if not nuda:
        r = L / 2 if tonda else L * .08
        d.rounded_rectangle((0, 0, W * 2 - 1, H * 2 - 1), r, fill=fondo)
        if cornice: q = L * .032; d.rounded_rectangle((q, q, W * 2 - 1 - q, H * 2 - 1 - q), max(4, r - q), outline=bordo, width=round(L * .014))
    im = im.resize((W, H), Image.LANCZOS)
    if nuda:  # evita aloni scuri ai bordi
        a = np.array(im); a[..., :3] = 255; im = Image.fromarray(a)
    L = min(W, H)
    if isinstance(sim, str): _posa(im, sim, W / 2, H / 2, L * k)
    elif sim:
        a, b = sim[:2]; dx = L * .06
        _posa(im, a, W / 2 - dx, H / 2 - dx, L * k * .92); _posa(im, b, W / 2 + L * .25, H / 2 + L * .25, L * .36)
    if nuda:
        a = np.array(im).astype(float); al = a[..., 3:] / 255
        a[..., :3] = np.where(al > 0, a[..., :3], 255); im = Image.fromarray(a.astype('uint8'))
    t = p + f'.{os.getpid()}.png'; im.save(t); os.replace(t, p); return p

# ---------- materiali ----------
def mat(col, rough=.35, metal=0, trans=0, label=None, lb=None, coat=0, sss=0, strati=(), rilievo=(), vcol=False, ior=1.45, sheen=0, alfa=1, raggio=.12, luce=0, retro=False):
    """Materiale. label + lb=(x0,x1,z0,z1): etichetta proiettata sul davanti.
    strati: [(colore, tipo, scala, da, a[, stiramento xyz])] mescola altri colori con rumore; rilievo: [(tipo, scala, forza[, stiramento])]."""
    m = bpy.data.materials.new('m'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); I = b.inputs
    I['Base Color'].default_value = lin(col); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal
    I['Transmission Weight'].default_value = trans; I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .08; I['IOR'].default_value = ior
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (1, .45, .25); I['Subsurface Scale'].default_value = raggio
    if sheen: I['Sheen Weight'].default_value = sheen; I['Sheen Roughness'].default_value = .4
    if alfa < 1: I['Alpha'].default_value = alfa
    if luce: I['Emission Color'].default_value = lin(col); I['Emission Strength'].default_value = luce
    tc = n.new('ShaderNodeTexCoord')
    def coord(st):
        if not st: return tc.outputs['Object']
        q = n.new('ShaderNodeMapping'); l.new(tc.outputs['Object'], q.inputs[0]); q.inputs['Scale'].default_value = st; return q.outputs[0]
    def masch(tipo, sc, st):
        if tipo in 'XYZ':
            s = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], s.inputs[0]); return s.outputs[tipo]
        if tipo == 'rumore':
            t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sc; t.inputs['Detail'].default_value = 5; l.new(coord(st), t.inputs['Vector']); return t.outputs[0]
        if tipo == 'onda':
            t = n.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value = sc; t.inputs['Distortion'].default_value = 1.5; t.inputs['Detail'].default_value = 2; l.new(coord(st), t.inputs['Vector']); return t.outputs['Fac']
        t = n.new('ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value = sc; l.new(coord(st), t.inputs['Vector'])
        if tipo == 'cella':
            s = n.new('ShaderNodeSeparateColor'); l.new(t.outputs['Color'], s.inputs[0]); return s.outputs[0]
        if tipo == 'bordo': t.feature = 'DISTANCE_TO_EDGE'
        return t.outputs['Distance']
    C = None
    if vcol: a = n.new('ShaderNodeAttribute'); a.attribute_name = 'tinta'; C = a.outputs['Color']; l.new(C, I['Base Color'])
    def mescola(f, c2):
        nonlocal C
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(f, mx.inputs[0])
        if C: l.new(C, mx.inputs[6])
        else: mx.inputs[6].default_value = lin(col)
        if isinstance(c2, (str, list)): mx.inputs[7].default_value = lin(c2)
        else: l.new(c2, mx.inputs[7])
        C = mx.outputs[2]; l.new(C, I['Base Color'])
    for s in strati:
        c2, tipo, sc, da, a = s[:5]
        r = n.new('ShaderNodeMapRange'); l.new(masch(tipo, sc, s[5] if len(s) > 5 else None), r.inputs[0]); r.inputs[1].default_value = da; r.inputs[2].default_value = a; r.interpolation_type = 'SMOOTHSTEP'
        mescola(r.outputs[0], c2)
    if trans >= .9:  # il vetro lascia passare la luce: senza questo il contenuto resta al buio
        out = n['Material Output']; tr = n.new('ShaderNodeBsdfTransparent'); lp = n.new('ShaderNodeLightPath'); ms = n.new('ShaderNodeMixShader'); f = n.new('ShaderNodeMath'); f.operation = 'MULTIPLY'; f.inputs[1].default_value = .85
        l.new(lp.outputs['Is Shadow Ray'], f.inputs[0]); l.new(f.outputs[0], ms.inputs[0]); l.new(b.outputs[0], ms.inputs[1]); l.new(tr.outputs[0], ms.inputs[2]); l.new(ms.outputs[0], out.inputs[0])
    nrm = None
    for s in rilievo:
        tipo, sc, fz = s[:3]; q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = min(1, abs(fz)); q.inputs['Distance'].default_value = .05 * max(1, abs(fz)); q.invert = fz < 0
        l.new(masch(tipo, sc, s[3] if len(s) > 3 else None), q.inputs['Height'])
        if nrm: l.new(nrm, q.inputs['Normal'])
        nrm = q.outputs[0]
    if nrm: l.new(nrm, I['Normal'])
    if label:
        x0, x1, z0, z1 = lb; s = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], s.inputs[0]); c = n.new('ShaderNodeCombineXYZ')
        for i, (o, a, z) in enumerate((('X', x0, x1), ('Z', z0, z1))):
            r = n.new('ShaderNodeMapRange'); r.clamp = False; l.new(s.outputs[o], r.inputs[0]); r.inputs[1].default_value = a; r.inputs[2].default_value = z; l.new(r.outputs[0], c.inputs[i])
        im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(label); im.extension = 'CLIP'; im.interpolation = 'Cubic'; l.new(c.outputs[0], im.inputs[0])
        f = n.new('ShaderNodeMath'); f.operation = 'LESS_THAN'; l.new(s.outputs['Y'], f.inputs[0]); f.inputs[1].default_value = 0 if not retro else 99
        g = n.new('ShaderNodeMath'); g.operation = 'MULTIPLY'; l.new(f.outputs[0], g.inputs[0]); l.new(im.outputs['Alpha'], g.inputs[1])
        mescola(g.outputs[0], im.outputs[0])
        for nome, val in (('Transmission Weight', trans), ('Metallic', metal)):
            if val:
                q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; l.new(g.outputs[0], q.inputs[0]); q.inputs[1].default_value = -val; q.inputs[2].default_value = val; l.new(q.outputs[0], I[nome])
        if metal or trans:
            q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; l.new(g.outputs[0], q.inputs[0]); q.inputs[1].default_value = .5 - rough; q.inputs[2].default_value = rough; l.new(q.outputs[0], I['Roughness'])
    return m
def vetro(col='#ffffff', rough=.03, **k): return mat(col, rough, trans=1, **k)
def acciaio(col='#c9ccd1', rough=.22, **k): return mat(col, rough, metal=1, **k)
def grani(col, col2, sc=9, st=None, coat=.0, scuro='#3a2a1c', rough=.5):
    """Contenuto sfuso: chicchi, legumi, spezie."""
    return mat(col, rough, coat=coat, strati=[(col2, 'cella', sc, .3, 1.1, st), (scuro, 'dist', sc, .7, 2.2, st)], rilievo=[('dist', sc, -1, st)])

# ---------- forme ----------
def _ogg(me, m):
    o = bpy.data.objects.new('x', me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def mesh(v, f, m, liscia=True):
    me = bpy.data.meshes.new('x'); me.from_pydata(v, [], f); me.update(); o = _ogg(me, m)
    if liscia: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def loft(secs, m, N=96):
    """secs: (z, semilarghezza x, semiprofondità y, esponente superellisse, centro x, centro y)"""
    t = np.arange(N) * 2 * pi / N; c, s = np.cos(t), np.sin(t); v = []
    for q in secs:
        z, a, b, e = q[:4]; cx = q[4] if len(q) > 4 else 0; cy = q[5] if len(q) > 5 else 0
        v.append(np.stack([cx + a * np.copysign(np.abs(c) ** (2 / e), c), cy + b * np.copysign(np.abs(s) ** (2 / e), s), np.full(N, z)], 1))
    v = np.concatenate(v); f = [(k * N + i, k * N + (i + 1) % N, (k + 1) * N + (i + 1) % N, (k + 1) * N + i) for k in range(len(secs) - 1) for i in range(N)]
    f += [tuple(range(N - 1, -1, -1)), tuple(range((len(secs) - 1) * N, len(secs) * N))]
    me = bpy.data.meshes.new('x'); me.from_pydata(v.tolist(), [], f); o = _ogg(me, m)
    for p in me.polygons: p.use_smooth = len(p.vertices) < 5
    return o
def smooth(pts, n=12):
    """Catmull-Rom sui profili: sezioni morbide senza spigoli"""
    D = max(5, max(len(p) for p in pts)); P = [tuple(p) + (0,) * (D - len(p)) for p in pts]; P = [P[0]] + P + [P[-1]]; r = []
    for i in range(1, len(P) - 2):
        for k in range(n):
            t = k / n; a = []
            for d in range(D):
                p0, p1, p2, p3 = (P[i + j][d] for j in (-1, 0, 1, 2)); lo, hi = min(p1, p2), max(p1, p2)
                q = .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3); a.append(min(hi, max(lo, q)))
            r.append(tuple(a))
    return r + [P[-1]]
def rnd(z0, z1, a, b, e, r=.06, cx=0, n=6, cy=0):
    """prisma o cilindro con bordi arrotondati"""
    s = [(z0 + r - r * math.cos(t), a - r + r * math.sin(t), b - r + r * math.sin(t), e, cx, cy) for t in (pi / 2 * k / n for k in range(n + 1))]
    return s + [(z1 - r + r * math.sin(t), a - r + r * math.cos(t), b - r + r * math.cos(t), e, cx, cy) for t in (pi / 2 * k / n for k in range(n + 1))]
def ribs(z0, z1, a, m, N=192, d=.018, k=36, cx=0):
    o = loft(rnd(z0, z1, a, a, 2, .03), m, N)
    for v in o.data.vertices:
        t = math.atan2(v.co.y, v.co.x)
        if z0 + .03 < v.co.z < z1 - .04: s = 1 - d * (.5 + .5 * math.cos(k * t)); v.co.x *= s; v.co.y *= s
    o.location.x = cx; return o
def riv(pts, m, n=10, N=96):
    """solido di rivoluzione da (z, raggio)"""
    return loft(smooth([(z, max(r, .001), max(r, .001), 2) for z, r in pts], n), m, N)
def cil(r, z0, z1, m, rr=.03, N=96, cx=0, cy=0): return loft(rnd(z0, z1, r, r, 2, rr, cx, 6, cy), m, N)
def scatola(w, d, h, m, r=.04, seg=4, loc=(0, 0, 0)):
    """parallelepipedo con spigoli smussati, base in z=loc.z"""
    x, y = w / 2, d / 2; v = [(sx * x, sy * y, z) for z in (0, h) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    o = mesh(v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m); o.location = loc; smussa(o, r, seg); return o
def smussa(o, r=.03, seg=3, ang=.6):
    b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = ang; b.harden_normals = False
    try:
        for p in o.data.polygons: p.use_smooth = True
        w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    except Exception: pass
    return o
def sfera(r=1, m=None, loc=(0, 0, 0), sc=(1, 1, 1), n=5, rot=(0, 0, 0)):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=r); me = bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = _ogg(me, m); o.location = loc; o.scale = sc; o.rotation_euler = rot; return o
def copia(o, loc, rot=None, sc=None):
    q = o.copy(); bpy.context.collection.objects.link(q); q.location = loc
    if rot is not None: q.rotation_euler = rot
    if sc is not None: q.scale = sc if hasattr(sc, '__len__') else (sc,) * 3
    return q
def tubo(pts, r, m, ciclo=False, ris=12, lisc=16, stondato=True):
    """tubo lungo una curva morbida; r numero o elenco di raggi"""
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = ris // 2; c.resolution_u = lisc; c.use_fill_caps = True
    pts = [Vector(p) for p in pts]; R = list(r) if hasattr(r, '__len__') else [r] * len(pts)
    if stondato and not ciclo:  # punte arrotondate
        for i, j in ((0, 1), (-1, -2)):
            d = (pts[i] - pts[j]).normalized(); q = R[i]; ex = [(pts[i] + d * q * math.sin(a), max(q * math.cos(a), q * .02)) for a in (.5, .95, 1.3, 1.55)]
            if i == 0: pts = [e[0] for e in ex[::-1]] + pts; R = [e[1] for e in ex[::-1]] + R
            else: pts += [e[0] for e in ex]; R += [e[1] for e in ex]
    s = c.splines.new('BEZIER' if len(pts) > 2 else 'POLY')
    if s.type == 'BEZIER':
        s.bezier_points.add(len(pts) - 1)
        for i, (p, q) in enumerate(zip(pts, R)):
            b = s.bezier_points[i]; b.co = p; b.radius = q; b.handle_left_type = b.handle_right_type = 'AUTO'
    else:
        s.points.add(1)
        for i, (p, q) in enumerate(zip(pts, R)): s.points[i].co = (*p, 1); s.points[i].radius = q
    s.use_cyclic_u = ciclo; s.use_smooth = True
    o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    if m: c.materials.append(m)
    return o
def sagoma(contorno, sp, m, r=.02, fori=(), morbida=False, seg=3):
    """lastra piatta nel piano XZ: contorno (x,z), spessore sp lungo Y, bordi smussati"""
    c = bpy.data.curves.new('s', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = max(.001, sp / 2 - r); c.bevel_depth = r; c.bevel_resolution = seg; c.offset = -r; c.resolution_u = 10
    for k in (contorno, *fori):
        if morbida:
            s = c.splines.new('BEZIER'); s.bezier_points.add(len(k) - 1)
            for b, p in zip(s.bezier_points, k): b.co = (p[0], p[1], 0); b.handle_left_type = b.handle_right_type = 'AUTO'
        else:
            s = c.splines.new('POLY'); s.points.add(len(k) - 1)
            for b, p in zip(s.points, k): b.co = (p[0], p[1], 0, 1)
        s.use_cyclic_u = True
    o = bpy.data.objects.new('s', c); bpy.context.collection.objects.link(o); o.rotation_euler = (pi / 2, 0, 0)
    if m: c.materials.append(m)
    return solidifica(o)
def solidifica(o):
    """curva o oggetto con modificatori → mesh con la rotazione applicata"""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(e, depsgraph=dg); me.transform(o.matrix_world); q = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(q)
    bpy.data.objects.remove(o); return q
def rettangolo(w, h, r, n=8, cx=0, cz=0):
    p = []
    for sx, sz, a in ((1, 1, 0), (-1, 1, pi / 2), (-1, -1, pi), (1, -1, 3 * pi / 2)):
        p += [(cx + sx * (w / 2 - r) + r * math.cos(a + pi / 2 * i / n), cz + sz * (h / 2 - r) + r * math.sin(a + pi / 2 * i / n)) for i in range(n + 1)]
    return p
def cerchio(r, n=48, cx=0, cz=0, rz=None): return [(cx + r * math.cos(2 * pi * i / n), cz + (rz or r) * math.sin(2 * pi * i / n)) for i in range(n)]
def griglia(nu, nv, f, m, sp=0, chiusa=False):
    """superficie da f(u,v)->(x,y,z), u e v in 0..1; sp = spessore"""
    v = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    F = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    o = mesh(v, F, m)
    if sp: q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = sp; q.offset = 0
    return o
def tinta(o, f):
    """colore per vertice: f(co) → '#hex' o [r,g,b] (si usa con mat(vcol=True))"""
    me = o.data; a = me.color_attributes.new('tinta', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', [x for v in me.vertices for x in lin(f(v.co))]); return o
def tinta_uv(o, nu, nv, f):
    a = o.data.color_attributes.new('tinta', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', [x for j in range(nv + 1) for i in range(nu + 1) for x in lin(f(i / nu, j / nv))]); return o
def deforma(o, f):
    for v in o.data.vertices: v.co = f(v.co)
    o.data.update(); return o
def gonfia(o, amp, sc, seme=0):
    """irregolarità naturale lungo la normale"""
    N = [v.normal.copy() for v in o.data.vertices]
    for v, n in zip(o.data.vertices, N): v.co += n * amp * noise.noise(v.co * sc + Vector((seme * 7.3, seme * 3.1, seme)))
    o.data.update(); return o
def taglia(o, q, op='DIFFERENCE', solutore='EXACT'):
    b = o.modifiers.new('t', 'BOOLEAN'); b.object = q; b.operation = op; b.solver = solutore; q.hide_render = True; q['attrezzo'] = 1; return o
def spin(objs, rx=0, ry=0, rz=0, loc=(0, 0, 0), sc=1):
    e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent = e
    e.rotation_euler = (rx, ry, rz); e.location = loc; e.scale = (sc,) * 3; return e
def tutti(): return [o for o in bpy.context.collection.objects if o.type in ('MESH', 'CURVE', 'EMPTY') and o.parent is None]
def gira(rx=0, ry=0, rz=0):
    """ruota tutto ciò che c'è (gradi)"""
    return spin(tutti(), math.radians(rx), math.radians(ry), math.radians(rz))
def foglia(L, W, m, forma='ovale', arco=.3, onda=0, conca=.15, nerv='#dfe8b8', c1='#3f7d2c', c2='#6da544', nv=40, nu=20, lob=0, seme=0, punta=1.4, sottile=.18, gambo=None):
    """foglia distesa lungo Z, con nervature; m None = materiale proprio. arco = piega in avanti"""
    m = m or mat('#ffffff', .42, vcol=True, sss=.15, raggio=.05, rilievo=[('rumore', 14, .15)])
    def largh(v):
        if forma == 'ovale': w = math.sin(pi * min(1, v ** .75)) ** .8 * (1 - .15 * v)
        elif forma == 'lancia': w = math.sin(pi * v ** .85)
        elif forma == 'cucchiaio': w = .22 + .78 * gradino(v, .3, .6) if v < .75 else math.sqrt(max(0, 1 - ((v - .75) / .25) ** 2))
        elif forma == 'cuore': w = math.sqrt(max(0, 1 - ((v - .35) / .35) ** 2)) if v < .35 else (1 - ((v - .35) / .65) ** punta)
        else: w = 1
        if lob: w *= 1 - lob * (.5 + .5 * math.cos(2 * pi * v * 4.5 + seme)) * gradino(v, .05, .2) * (1 - gradino(v, .8, .95))
        return max(w, .02)
    def f(u, v):
        s = 2 * u - 1; w = W / 2 * largh(v); a = arco * v * 1.6; z = L * (math.sin(a) / arco / 1.6 if abs(arco) > .01 else v); y = -L * ((1 - math.cos(a)) / arco / 1.6 if abs(arco) > .01 else 0)
        y += conca * W * s * s * (-1) + onda * W * abs(s) ** 1.5 * math.sin(v * 17 + seme + 1.5 * s) ; return (s * w, y, z)
    o = griglia(nu, nv, f, m, .012)
    def c(u, v):
        s = abs(2 * u - 1); k = min(abs(((v * 7 - s * 1.6) % 1) - .5) * 2, 1); lat = gradino(k, .8, 1) * .55 * (1 - s * .5); cen = 1 - gradino(s, .03, .1)
        base = mix(c1, c2, .5 + .5 * noise.noise(Vector((u * 4, v * 6, seme)))); base = mix(base, c2, s ** 3 * .5); return mix(base, nerv, max(lat * .6, cen * .85))
    return tinta_uv(o, nu, nv, c)

def disco(R, m=None, colore=None, alt=None, nr=36, nt=120, sp=.03):
    """faccia piena nel piano XZ rivolta alla camera. R(t) = raggio o (x,z) del bordo; colore(r,t,x,z) con r 0..1; alt(r,t,x,z) = sporgenza verso la camera"""
    v = []; C = []
    for j in range(nr + 1):
        r = j / nr
        for i in range(nt):
            t = 2 * pi * i / nt; q = R(t); x, z = q if isinstance(q, tuple) else (q * math.cos(t), q * math.sin(t)); x *= r; z *= r
            v.append((x, -(alt(r, t, x, z) if alt else 0), z)); C.append(colore(r, t, x, z) if colore else '#ffffff')
    F = [(j * nt + i, j * nt + (i + 1) % nt, (j + 1) * nt + (i + 1) % nt, (j + 1) * nt + i) for j in range(nr) for i in range(nt)]
    o = mesh(v, F, m or mat('#ffffff', .4, vcol=True, sss=.2, raggio=.05)); a = o.data.color_attributes.new('tinta', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', [x for c in C for x in lin(c)])
    if sp: q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = sp; q.offset = 1
    return o
def rum(x, y=0, z=0, s=1): return noise.noise(Vector((x * s + 3.7, y * s + 1.3, z * s + 9.1)))
def voro(x, y, z=0, s=1):
    d, p = noise.voronoi(Vector((x * s, y * s, z * s))); return d, p

# ---------- scena ----------
def scena(res=320, campioni=48):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = campioni; s.cycles.use_denoising = True
    s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .035; s.cycles.max_bounces = 10; s.cycles.transmission_bounces = 10
    s.render.film_transparent = True; s.cycles.film_transparent_glass = True; s.render.resolution_x = s.render.resolution_y = res
    s.view_settings.view_transform = 'Standard'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.file_format = 'PNG'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .98, .95, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
    # nei riflessi si vede una stanza con la finestra in alto: dà vita a metalli e vetri senza cambiare la luce diffusa
    n = w.node_tree.nodes; l = w.node_tree.links; tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], sp.inputs[0]); cr = n.new('ShaderNodeValToRGB'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; l.new(sp.outputs['Z'], mr.inputs[0]); l.new(mr.outputs[0], cr.inputs[0])
    E = cr.color_ramp.elements; E[0].position = 0; E[0].color = (.16, .15, .15, 1); E[1].position = 1; E[1].color = (.75, .75, .76, 1)
    for p, v in ((.36, .3), (.47, .55), (.54, 1.15), (.64, 1.0), (.75, .5)): e = E.new(p); e.color = (v, v * .985, v * .96, 1)
    b2 = n.new('ShaderNodeBackground'); l.new(cr.outputs[0], b2.inputs[0]); b2.inputs[1].default_value = .9; lp = n.new('ShaderNodeLightPath'); ms = n.new('ShaderNodeMixShader'); l.new(lp.outputs['Is Glossy Ray'], ms.inputs[0]); l.new(n['Background'].outputs[0], ms.inputs[1]); l.new(b2.outputs[0], ms.inputs[2]); l.new(ms.outputs[0], n['World Output'].inputs[0])
    def area(loc, sz, e, c=(1, 1, 1)):
        L = bpy.data.lights.new('a', 'AREA'); L.size = sz; L.energy = e; L.color = c; o = bpy.data.objects.new('a', L); o.location = loc
        o.rotation_euler = (Vector((0, 0, 1.1)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
    area((-3.2, -3.6, 4.6), 2.4, 185, (1, .97, .92)); area((3.8, -2.4, 2), 1.4, 60, (.92, .96, 1)); area((0, 3.2, 3.6), 2, 26)
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; o = bpy.data.objects.new('c', c); o.location = (0, -8, 2.6)
    o.rotation_euler = (Vector((0, 0, 1.18)) - o.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); s.camera = o
def _punti():
    dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in bpy.context.collection.objects:
        if o.type not in ('MESH', 'CURVE') or o.get('attrezzo') or o.hide_render: continue
        e = o.evaluated_get(dg); me = e.to_mesh(); a = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', a); a = a.reshape(-1, 3)
        M = np.array(e.matrix_world); P.append(a @ M[:3, :3].T + M[:3, 3]); e.to_mesh_clear()
    return np.concatenate(P)
def inquadra(lato=2.3):
    """porta il soggetto alla grandezza della prova di stile (così la luce è la stessa) e lo inquadra al vivo"""
    bpy.context.view_layer.update(); P = _punti(); lo, hi = P.min(0), P.max(0); k = lato / max(hi[0] - lo[0], hi[2] - lo[2], (hi[1] - lo[1]) * .8)
    e = spin(tutti(), sc=k); c = (lo + hi) / 2; e.location = (-c[0] * k, -c[1] * k, 1.18 - c[2] * k); bpy.context.view_layer.update()
    P = _punti(); cam = bpy.context.scene.camera; M = np.array(cam.matrix_world.inverted()); Q = P @ M[:3, :3].T + M[:3, 3]; lo, hi = Q.min(0), Q.max(0)
    s = max(hi[0] - lo[0], hi[1] - lo[1]) * 1.03; cam.data.ortho_scale = s; cam.data.shift_x = (lo[0] + hi[0]) / 2 / s; cam.data.shift_y = (lo[1] + hi[1]) / 2 / s
def rendi(p):
    s = bpy.context.scene; t = p[:-4] + f'.{os.getpid()}.png'; s.render.filepath = t; bpy.ops.render.render(write_still=True); os.replace(t, p)
