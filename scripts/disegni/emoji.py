"""Ritaglio e ricolorazione delle immagini Noto Emoji 3D. Non si lancia da solo: lo usa rifinisci.py e simboli3d.py."""
import colorsys
import numpy as np
from PIL import Image
def _hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a.max(-1); mn = a.min(-1); d = mx - mn; h = np.zeros_like(mx); k = d > 1e-6
    i = k & (mx == r); h[i] = ((g - b)[i] / d[i]) % 6; i = k & (mx == g) & (mx != r); h[i] = (b - r)[i] / d[i] + 2; i = k & (mx == b) & (mx != r) & (mx != g); h[i] = (r - g)[i] / d[i] + 4
    return h * 60, np.where(mx > 0, d / np.maximum(mx, 1e-6), 0), mx
def _rgb(h, s, v):
    h = (h % 360) / 60; c = v * s; x = c * (1 - np.abs(h % 2 - 1)); m = v - c; i = h.astype(int) % 6; o = np.zeros(h.shape + (3,)); z = np.zeros_like(c)
    for k, (r, g, b) in enumerate(((c, x, z), (x, c, z), (z, c, x), (z, x, c), (x, z, c), (c, z, x))): q = i == k; o[q] = np.stack([r[q], g[q], b[q]], -1)
    return o + m[..., None]
def vivace(im, sat, contr):
    """colori più pieni, per accostare i resi alle emoji Noto"""
    A = np.asarray(im).astype(float) / 255; c = A[..., :3]; g = (c @ [.3, .59, .11])[..., None]; c = np.clip(g + (c - g) * sat, 0, 1); c = c + contr * (c - .5) * (1 - np.abs(2 * c - 1)) * 2; A[..., :3] = np.clip(c, 0, 1); return Image.fromarray((A * 255 + .5).astype('uint8'), 'RGBA')
def ricolora(im, tinta, sat=1, lum=1, da=None, a=None, morbido=14, gamma=1, compatta=.35, satmin=0):
    """porta la parte dell'immagine con tinta fra da e a (gradi; None = tutta) alla tinta nuova, tenendo ombre e riflessi. compatta: quanto resta della variazione di tinta originale"""
    A = np.asarray(im).astype(float) / 255; h, s, v = _hsv(A[..., :3]); al = A[..., 3] > .02
    if da is None or a - da >= 360: M = np.ones_like(h)
    else:
        c = (da + ((a - da) % 360) / 2) % 360; w = ((a - da) % 360) / 2; dist = np.abs((h - c + 180) % 360 - 180); M = np.clip(1 - (dist - w) / morbido, 0, 1) * np.clip((s - satmin) / .08, 0, 1)
    q = al & (M > .5)
    if tinta is None: h2 = h
    else: m = np.angle(np.mean(np.exp(1j * np.radians(h[q])) * s[q])) * 180 / np.pi if q.any() else 0; h2 = tinta + compatta * ((h - m + 180) % 360 - 180)
    v2 = np.clip(v, 0, 1) ** gamma * lum; ecc = np.clip(v2 - 1, 0, 1); s2 = np.clip(s * sat - ecc * .5, 0, 1); N = _rgb(h2, s2, np.clip(v2, 0, 1)); A[..., :3] = A[..., :3] * (1 - M[..., None]) + N * M[..., None]
    return Image.fromarray((np.clip(A, 0, 1) * 255 + .5).astype('uint8'), 'RGBA')
