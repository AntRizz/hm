// Prove di griglia e scorrimento con tocchi veri (SCR, PAN-8, STI-3, DES-13, INS-4, QUA-2, QUA-3, QUA-5).
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { apriHM, centro, dito, pausa, TABLET } from './aiuto.mjs';

/** 50 prodotti nella stessa zona: 13 mensole, l'ultima con 2 (esempio della specifica). */
const cinquanta = `async (d) => { const { CATALOGO } = await import(document.baseURI + 'js/catalogo.js');
  CATALOGO.filter((c) => c.luogo === 'dispensa').slice(0, 50).forEach((c, i) => d.aggiungi({ catalogoId: c.id }, 'dispensa', 1 + i % 12));
  CATALOGO.filter((c) => c.luogo === 'frigorifero' && !['Frutta', 'Verdura', 'Congelatore'].includes(c.categoria)).slice(0, 50).forEach((c) => d.aggiungi({ catalogoId: c.id }, 'frigorifero', 2)); }`;
const quanti = (luogo, n) => `async (d) => { const { CATALOGO } = await import(document.baseURI + 'js/catalogo.js');
  CATALOGO.filter((c) => c.luogo === '${luogo}').slice(0, ${n}).forEach((c) => d.aggiungi({ catalogoId: c.id }, '${luogo}', 3)); }`;

async function vaiA(pagina, id) {
  await pagina.locator(`.barra__voce[data-pannello=${id}]`).tap();
  await pagina.waitForSelector(`.barra__voce[data-pannello=${id}][aria-current]`);
}
/** Dove sono le mensole rispetto alla finestra, misurato sullo schermo. */
const stato = (pagina) => pagina.evaluate(() => {
  const vista = document.querySelector('.pannello:not([hidden]) .vista'); const v = vista.getBoundingClientRect();
  const riga = parseFloat(vista.style.getPropertyValue('--riga'));
  const mensole = [...vista.querySelectorAll('.mensola')].map((m) => m.getBoundingClientRect());
  const intere = mensole.map((m, i) => ({ i, m })).filter(({ m }) => Math.abs(m.top - v.top) % riga < 0.01 && m.top > v.top - 0.01 && m.bottom < v.bottom + 0.01);
  const tagliate = mensole.filter((m) => m.bottom > v.top + 0.01 && m.top < v.bottom - 0.01 && (m.top < v.top - 0.01 || m.bottom > v.bottom + 0.01)).length;
  return { riga, prima: intere[0]?.i, intere: intere.length, tagliate, scarto: mensole.length ? (v.top - mensole[0].top) % riga : null, y: v.top - mensole[0].top, totale: mensole.length, altezza: v.height };
});
/** Registra ogni posizione dipinta, con l'ora del fotogramma, e l'istante del rilascio. */
const registra = (pagina) => pagina.evaluate(() => {
  const nastro = document.querySelector('.pannello:not([hidden]) .nastro');
  window.r = { punti: [], ultimo: performance.now(), su: null };
  const leggi = () => -new DOMMatrix(nastro.style.transform).m42;
  window.osservatore?.disconnect();
  window.osservatore = new MutationObserver(() => { r.punti.push({ t: document.timeline.currentTime, y: leggi() }); r.ultimo = performance.now(); });
  window.osservatore.observe(nastro, { attributes: true, attributeFilter: ['style'] });
  addEventListener('pointerup', () => { r.su = performance.now(); r.daIndice = r.punti.length; r.ultimo = r.su; }, { capture: true, once: true });
});
const fermo = (pagina) => pagina.waitForFunction(() => r.su && performance.now() - r.ultimo > 250, null, { polling: 50 });

/** Gesto con tempi dichiarati al browser: la forza non dipende da quanto è carico il computer. */
async function gesto(pagina, { x = 180, da = 400, strada, ms, passi = 8, attesa = 0, rilascia = true }) {
  const cdp = gesto.cdp.get(pagina) ?? await pagina.context().newCDPSession(pagina);
  gesto.cdp.set(pagina, cdp);
  const base = Date.now() / 1000;
  const invia = (type, y, dopo) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }], timestamp: base + dopo / 1000 });
  await invia('touchStart', da, 0);
  for (let i = 1; i <= passi; i++) { await pausa(ms / passi); await invia('touchMove', da - strada * i / passi, ms * i / passi); }
  await pausa(attesa);
  if (rilascia) await invia('touchEnd', 0, ms + attesa + 4);
}
gesto.cdp = new Map();
async function gestoFinito(pagina, opzioni) { await registra(pagina); await gesto(pagina, opzioni); await fermo(pagina); return stato(pagina); }

/** SCR-6: dal rilascio in poi la velocità cala soltanto, senza inversioni, salti o ripartenze. */
function controllaRallentamento(punti, riga, nome) {
  assert.ok(punti.length >= 4, `${nome}: troppo pochi fotogrammi (${punti.length})`);
  const passi = punti.slice(1).map((p, i) => ({ d: p.y - punti[i].y, dt: p.t - punti[i].t })).filter((p) => p.dt > 0);
  const verso = Math.sign(punti.at(-1).y - punti[0].y);
  let prima = Infinity;
  for (const { d, dt } of passi) {
    const v = d * verso / dt;
    assert.ok(v >= -1e-6, `${nome}: il movimento torna indietro (${v})`);
    assert.ok(v <= prima + 0.005, `${nome}: il movimento riaccelera (${prima} → ${v})`);
    prima = v;
  }
  assert.equal(Math.abs(punti.at(-1).y % riga), 0, `${nome}: arrivo fuori mensola`);
}

describe('telefono 360×740, 50 prodotti', () => {
  let hm; let p;
  before(async () => { hm = await apriHM({ dati: cinquanta, pannello: 'dispensa' }); p = hm.pagina; });
  after(async () => { assert.deepEqual(hm.errori, []); await hm.chiudi(); });

  test('T25 SCR-1 SCR-12 SCR-5: 16 prodotti su 4 mensole intere', async () => {
    const s = await stato(p);
    assert.deepEqual([s.prima, s.intere, s.tagliate, s.totale], [0, 4, 0, 13]);
    assert.ok(Number.isInteger(s.riga)); assert.equal(s.altezza, 4 * s.riga);
    const visti = await p.evaluate(() => { const v = document.querySelector('.pannello:not([hidden]) .vista').getBoundingClientRect(); return [...document.querySelectorAll('.pannello:not([hidden]) .posto[data-id]')].filter((e) => { const r = e.getBoundingClientRect(); return r.top >= v.top && r.bottom <= v.bottom; }).length; });
    assert.equal(visti, 16);
  });

  test('T26 SCR-4 SCR-5 SCR-7: 20 scorrimenti di forza diversa, sempre 4 mensole intere al pixel', async () => {
    let mossi = 0;
    for (let i = 0; i < 20; i++) {
      const prima = (await stato(p)).prima;
      const giu = i % 7 < 4 ? 1 : -1;
      const strada = giu * (30 + (i * 47) % 260); const ms = 60 + (i * 83) % 320;
      const s = await gestoFinito(p, { da: giu > 0 ? 500 : 200, strada, ms, passi: 6 });
      assert.deepEqual([s.scarto, s.intere, s.tagliate], [0, 4, 0], `gesto ${i}: ${strada} px in ${ms} ms`);
      if (s.prima !== prima) mossi++;
    }
    assert.ok(mossi >= 12, `mossi ${mossi}`);
  });

  test('SCR-7: gesto breve = 1 mensola, gesto veloce = più mensole; T28 SCR-4: ultima mensola intera', async () => {
    await p.evaluate(() => { document.activeElement?.blur(); }); await p.keyboard.press('Home'); await pausa(700);
    assert.equal((await stato(p)).prima, 0);
    assert.equal((await gestoFinito(p, { strada: 50, ms: 100 })).prima, 1);
    assert.equal((await gestoFinito(p, { strada: 40, ms: 60 })).prima, 2);
    assert.equal((await gestoFinito(p, { da: 200, strada: -50, ms: 100 })).prima, 1);
    const veloce = (await gestoFinito(p, { da: 500, strada: 200, ms: 90 })).prima;
    assert.ok(veloce >= 4, `gesto veloce: mensola ${veloce}`);
    for (let i = 0; i < 4; i++) await gestoFinito(p, { da: 560, strada: 380, ms: 90 });
    const s = await stato(p);
    assert.deepEqual([s.prima, s.intere, s.tagliate], [9, 4, 0]);
    assert.equal(await p.locator('.pannello:not([hidden]) .mensola').last().locator('.posto[data-id]').count(), 2);
  });

  test('T28 SCR-9: ai bordi il contenuto cede poco e torna a posto', async () => {
    for (const [tasto, da, strada] of [['End', 500, 300], ['Home', 200, -300]]) {
      await p.evaluate(() => document.activeElement?.blur()); await p.keyboard.press(tasto); await pausa(1000);
      const { y, riga } = await stato(p);
      await registra(p);
      await gesto(p, { da, strada, ms: 300, attesa: 100, rilascia: false }); await pausa(80);
      const teso = Math.abs((await stato(p)).y - y);
      assert.ok(teso > 8 && teso < riga / 2, `cede di ${teso} px`);
      await gesto.cdp.get(p).send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await fermo(p);
      assert.equal((await stato(p)).y, y);
      controllaRallentamento(await p.evaluate(() => r.punti.slice(r.daIndice)), riga, `bordo ${tasto}`);
    }
  });

  test('T27 SCR-2 SCR-3 SCR-6: segue il dito, poi un solo rallentamento fino alla mensola', async () => {
    await p.keyboard.press('Home'); await pausa(700);
    // Segue il dito: tolta la soglia iniziale, 1 px di dito = 1 px di mensola
    await registra(p);
    await gesto(p, { da: 500, strada: 180, ms: 900, passi: 60, attesa: 150, rilascia: false }); await pausa(80);
    const s = await stato(p);
    assert.ok(Math.abs(s.y - 180) <= 12, `dito 180 px, mensole ${s.y}`);
    const sotto = await p.evaluate(() => r.punti.map((x) => x.y));
    assert.ok(sotto.every((y, i) => !i || y >= sotto[i - 1]), 'segue il dito senza tornare indietro');
    await gesto.cdp.get(p).send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await fermo(p);
    controllaRallentamento(await p.evaluate(() => r.punti.slice(r.daIndice)), s.riga, 'lento');
    assert.equal((await stato(p)).prima, Math.round(s.y / s.riga), 'mensola più vicina');
    for (const [strada, ms] of [[60, 120], [120, 100], [200, 160], [260, 110], [-240, 100]]) {
      await gestoFinito(p, { da: strada > 0 ? 540 : 200, strada, ms });
      controllaRallentamento(await p.evaluate(() => r.punti.slice(r.daIndice)), s.riga, `${strada} px in ${ms} ms`);
    }
    // Partenza alla velocità del dito: 1 px/ms, più mensole ed inerzia proporzionale
    await p.keyboard.press('Home'); await pausa(1000);
    await gestoFinito(p, { da: 540, strada: 160, ms: 160, passi: 10 });
    const punti = await p.evaluate(() => r.punti.slice(r.daIndice));
    const v = (punti[2].y - punti[0].y) / (punti[2].t - punti[0].t);
    assert.ok(v > 0.6 && v < 1.15, `velocità di partenza ${v} px/ms`);
  });

  test('T38 SCR-8: un tocco ferma le mensole sotto il dito, non seleziona, poi allinea', async () => {
    await p.keyboard.press('Home'); await pausa(1000);
    await registra(p);
    await gesto(p, { da: 560, strada: 300, ms: 90 });
    await pausa(120);
    const d = await dito(p);
    await d.giu(100, 330); await pausa(60);
    const a = await stato(p); await pausa(400); const b = await stato(p);
    assert.equal(a.y, b.y, 'sta fermo sotto il dito'); assert.notEqual(a.scarto, 0, 'era in movimento');
    assert.equal(await p.locator('.trascinato').count(), 0);
    await registra(p); await d.su(); await fermo(p);
    const c = await stato(p);
    assert.equal(c.scarto, 0); assert.equal(c.prima, Math.round(a.y / a.riga));
    assert.equal(await p.locator('.posto--scelto').count(), 0);
  });

  test('T39 SCR-10: intestazione, barra e cornice restano ferme', async () => {
    const fermi = () => p.evaluate(() => ['.testata', '.barra', '.pannello:not([hidden]) .mobile', '.pannello:not([hidden]) .vista', '.pannello:not([hidden]) .striscia'].map((q) => JSON.stringify(document.querySelector(q).getBoundingClientRect())));
    const prima = await fermi();
    await registra(p);
    await gesto(p, { da: 200, strada: -250, ms: 200, rilascia: false });
    assert.deepEqual(await fermi(), prima);
    await gesto.cdp.get(p).send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await pausa(60); assert.deepEqual(await fermi(), prima);
    await fermo(p);
  });

  test('T41 SCR-13: ogni pannello ritrova la sua mensola, anche se si lascia in movimento', async () => {
    await p.evaluate(() => document.activeElement?.blur()); await p.keyboard.press('Home'); await pausa(700);
    await p.keyboard.press('PageDown'); await pausa(1000);
    assert.equal((await stato(p)).prima, 4);
    await vaiA(p, 'frigorifero');
    assert.equal((await stato(p)).prima, 0);
    await registra(p); await gesto(p, { da: 500, strada: 200, ms: 90 });
    await vaiA(p, 'dispensa');
    assert.equal((await stato(p)).prima, 4);
    await vaiA(p, 'frigorifero');
    const s = await stato(p); assert.equal(s.scarto, 0); assert.ok(s.prima > 1);
    await vaiA(p, 'dispensa');
  });

  test('SCR-4 QUA-3: tastiera, rotella e focus arrivano sempre a mensole intere', async () => {
    await p.keyboard.press('Home'); await pausa(1000);
    const premi = async (k) => { await p.keyboard.press(k); await pausa(900); return (await stato(p)); };
    assert.equal((await premi('ArrowDown')).prima, 1);
    assert.equal((await premi('PageDown')).prima, 5);
    assert.equal((await premi('ArrowUp')).prima, 4);
    assert.equal((await premi('End')).prima, 9);
    assert.equal((await premi('Home')).prima, 0);
    await p.locator('.pannello:not([hidden]) .posto[data-id]').nth(25).focus(); await pausa(900);
    let s = await stato(p); assert.deepEqual([s.prima, s.tagliate], [3, 0]);
    await p.evaluate(() => document.querySelector('.pannello:not([hidden]) .vista').dispatchEvent(new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true })));
    await pausa(700); s = await stato(p); assert.deepEqual([s.prima, s.scarto], [4, 0]);
    await p.evaluate(() => document.activeElement.blur());
  });

  test('SCR-12 SCR-5: ridimensionando, anche a pannello nascosto, restano 4 mensole intere', async () => {
    const prima = (await stato(p)).prima;
    for (const [width, height] of [[360, 640], [412, 915], [393, 851], [360, 743], [360, 740]]) {
      await p.setViewportSize({ width, height }); await pausa(150);
      const s = await stato(p);
      assert.deepEqual([s.prima, s.scarto, s.intere, s.tagliate], [prima, 0, 4, 0], `${width}×${height}`);
    }
    await vaiA(p, 'lista');
    await p.setViewportSize({ width: 360, height: 660 });
    await vaiA(p, 'dispensa');
    const s = await stato(p);
    assert.deepEqual([s.prima, s.scarto, s.intere, s.tagliate, s.altezza], [prima, 0, 4, 0, 4 * s.riga]);
    await p.setViewportSize({ width: 360, height: 740 }); await pausa(150);
  });
});

describe('formati e quantità', { concurrency: 3 }, () => {
test('T30 T65 STI-3 DES-13 INS-4 QUA-2 QUA-3: celle uguali e centrate, nomi e quantità leggibili in ogni formato', async () => {
  const hm = await apriHM({ pannello: 'frigorifero', dati: `async (d) => { ${['frigorifero', 'dispensa', 'bagno', 'lavanderia'].map((l) => `await (${quanti(l, 30)})(d);`).join('\n')} }` });
  try {
    for (const [width, height] of [[360, 640], [360, 740], [412, 915], [TABLET.width, TABLET.height], [1376, 1032]]) {
      await hm.pagina.setViewportSize({ width, height });
      for (const luogo of ['frigorifero', 'dispensa', 'bagno', 'lavanderia']) {
        await vaiA(hm.pagina, luogo); await pausa(120);
        const problemi = await hm.pagina.evaluate(() => {
          const no = []; const q = document.querySelector('.pannello:not([hidden])'); const W = innerWidth; const vicino = (a, b, n) => Math.abs(a - b) > 0.6 && no.push(`${n}: ${a} ≠ ${b}`);
          const v = q.querySelector('.vista').getBoundingClientRect();
          vicino(v.left, W - v.right, 'vista centrata');
          const m = q.querySelector('.mobile').getBoundingClientRect(); vicino(m.left, W - m.right, 'margini');
          if (document.documentElement.scrollWidth > W) no.push('scorrimento orizzontale');
          const minimo = W >= 700 ? 16 : 14;
          for (const r of [...q.querySelectorAll('.mensola')].slice(0, 4)) {
            const piano = r.querySelector('.mensola__piano').getBoundingClientRect();
            const largh = [...r.querySelectorAll('.posto')].map((x) => x.getBoundingClientRect().width); largh.forEach((l) => vicino(l, largh[0], 'colonne'));
            [...r.querySelectorAll('.posto')].forEach((posto, i) => {
              if (!posto.dataset.id) return;
              const c = posto.getBoundingClientRect(); const d = posto.querySelector('.disegno').getBoundingClientRect();
              vicino(d.left + d.width / 2, c.left + c.width / 2, 'disegno centrato'); vicino(d.width, d.height, 'disegno quadrato');
              const appoggio = d.bottom - d.height * 4 / 256; if (Math.abs(appoggio - piano.top) > 1.5) no.push(`non appoggiato: ${appoggio - piano.top}`);
              if (c.width < 48 || c.height < 48) no.push(`posto ${c.width}×${c.height}`);
              const t = r.querySelectorAll('.targa')[i]; const nome = t.querySelector('.targa__nome'); const n = nome.getBoundingClientRect();
              vicino(n.left + n.width / 2, c.left + c.width / 2, 'nome centrato');
              if (n.bottom > r.getBoundingClientRect().bottom + 0.5) no.push(`nome fuori: ${nome.textContent}`);
              if (n.top < piano.bottom - 0.5) no.push('nome sul ripiano');
              for (const e of [nome, t.querySelector('.targa__quantita')]) if (parseFloat(getComputedStyle(e).fontSize) < minimo) no.push('testo piccolo');
              if (t.querySelector('.targa__quantita').textContent !== '3') no.push('quantità');
              if (!/, 3$/.test(posto.getAttribute('aria-label'))) no.push('etichetta');
            });
          }
          return no;
        });
        assert.deepEqual(problemi, [], `${luogo} ${width}×${height}`);
        const s = await stato(hm.pagina); assert.deepEqual([s.intere, s.tagliate, s.scarto], [4, 0, 0]);
      }
    }
    assert.deepEqual(hm.errori, []);
  } finally { await hm.chiudi(); }
});

test('T37 T40 PAN-8 SCR-11: disegni sempre uguali con 3, 30 e 90 prodotti; posti liberi vuoti', async () => {
  const hm = await apriHM({ pannello: 'dispensa', dati: `async (d) => { await (${quanti('dispensa', 3)})(d); await (${quanti('lavanderia', 30)})(d); await (${quanti('bagno', 90)})(d); }` });
  try {
    const lati = [];
    for (const [luogo, mensole] of [['dispensa', 4], ['lavanderia', 8], ['bagno', 23]]) {
      await vaiA(hm.pagina, luogo);
      const s = await stato(hm.pagina); assert.equal(s.totale, mensole); assert.equal(s.intere, 4);
      if (luogo !== 'dispensa') lati.push(await hm.pagina.evaluate(() => { const v = [...document.querySelectorAll('.pannello:not([hidden]) .disegno')]; return [Math.min(...v.map((d) => d.offsetWidth)), Math.max(...v.map((d) => d.offsetWidth))]; }));
      else assert.equal(await hm.pagina.locator('.pannello:not([hidden]) .posto--vuoto').count(), 13);
    }
    assert.equal(lati[0][0], lati[0][1]); assert.equal(lati[1][0], lati[1][1]);
    // Stesso luogo, da 90 a 30: la grandezza non cambia
    const prima = lati[1][0];
    await hm.pagina.keyboard.press('End'); await pausa(1200);
    await hm.pagina.evaluate(`import('${hm.url}js/dati.js').then((d) => d.prodottiDi('bagno').slice(30).forEach((p) => d.eliminaProdotto(p.id)))`);
    await pausa(100);
    const s = await stato(hm.pagina);
    assert.deepEqual([s.totale, s.prima, s.scarto, s.intere], [8, 4, 0, 4], 'meno mensole: si resta nei limiti');
    assert.equal(await hm.pagina.evaluate(() => document.querySelector('.pannello:not([hidden]) .disegno').offsetWidth), prima);
    assert.deepEqual(hm.errori, []);
  } finally { await hm.chiudi(); }
});

test('STI-13: con "riduci animazioni" si arriva subito a mensole intere', async () => {
  const hm = await apriHM({ dati: cinquanta, pannello: 'dispensa', contesto: { reducedMotion: 'reduce' } });
  try {
    const s = await gestoFinito(hm.pagina, { strada: 200, ms: 120 });
    assert.equal(s.scarto, 0); assert.ok(s.prima >= 1);
    const punti = await hm.pagina.evaluate(() => r.punti.slice(r.daIndice));
    assert.ok(new Set(punti.map((x) => x.y)).size <= 2, 'nessuna animazione');
  } finally { await hm.chiudi(); }
});
});

// Da sola: misura i fotogrammi
test('T67 QUA-5: 50 prodotti, processore rallentato 4 volte, scorrimento e trascinamento regolari', async () => {
  const hm = await apriHM({ dati: cinquanta, pannello: 'dispensa' });
  try {
    const p = hm.pagina; const cdp = await p.context().newCDPSession(p);
    await pausa(500);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const misura = async (azione) => {
      await p.evaluate(() => { window.f = []; window.lunghi = 0; window.attivo = true; window.po?.disconnect(); window.po = new PerformanceObserver((l) => { lunghi += l.getEntries().length; }); po.observe({ type: 'longtask' }); let u = 0; const giro = (t) => { if (u) f.push(t - u); u = t; if (attivo) requestAnimationFrame(giro); }; requestAnimationFrame(giro); });
      await azione();
      return p.evaluate(() => { attivo = false; const o = [...f].sort((a, b) => a - b); return { fotogrammi: o.length, mediana: o[o.length >> 1], p95: o[Math.floor(o.length * 0.95)], lunghi }; });
    };
    const d = await dito(p);
    const esiti = {};
    // Altri programmi possono rubare il processore: contano le condizioni migliori di 4 tentativi, la soglia resta la stessa
    const buono = (m) => m.mediana <= 17.5 && m.p95 <= 34 && m.lunghi === 0 && m.fotogrammi > 30;
    for (const [nome, azione] of [
      ['scorrimento', async () => { await gesto(p, { da: 560, strada: 380, ms: 300, passi: 24 }); await pausa(900); await gesto(p, { da: 180, strada: -380, ms: 300, passi: 24 }); await pausa(900); }],
      ['trascinamento', async () => { const q = p.locator('.pannello:not([hidden]) .posto[data-id]').nth(5); const c = await centro(q); await d.giu(...c); await pausa(450); await d.muovi(300, 300, { ms: 500, passi: 40 }); await d.muovi(60, 500, { ms: 500, passi: 40 }); await d.muovi(200, 200, { ms: 300, passi: 24 }); await d.su(); await pausa(400); }],
    ]) {
      const prove = [];
      do { await pausa(300); prove.push(await misura(azione)); } while (!buono(prove.at(-1)) && prove.length < 4);
      esiti[nome] = prove;
      assert.ok(buono(prove.at(-1)), `${nome}: ${JSON.stringify(prove)}`);
    }
    console.log(JSON.stringify(esiti));
    assert.deepEqual(hm.errori, []);
  } finally { await hm.chiudi(); }
});
