// Prove del consumo con tocchi veri: selezione, trascinamento, zona, annulla (CON, DES-7, LIS-1, LIS-12).
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { apriHM, centro, datiSalvati, dito, pausa } from './aiuto.mjs';

const semi = `async (d) => { const { CATALOGO } = await import(document.baseURI + 'js/catalogo.js');
  CATALOGO.filter((c) => c.luogo === 'frigorifero' && c.id !== 'mela-rossa').slice(0, 49).forEach((c) => d.aggiungi({ catalogoId: c.id }, 'frigorifero', 2)); }`;
const ZONA = { x: 180, y: 680 }; // dentro il semicerchio a 360×740

describe('consumo', () => {
  let hm; let p; let d;
  const chiama = (codice) => p.evaluate(`import('${hm.url}js/dati.js').then((d) => { ${codice} })`);
  const posto = (nome) => p.locator('.pannello:not([hidden]) .posto', { has: p.locator('.disegno') }).and(p.locator(`[aria-label^="${nome},"]`));
  const quantita = async (nome) => (await datiSalvati(p)).prodotti.find((x) => x.nome === nome)?.quantita;
  const inLista = async (nome) => { const s = await datiSalvati(p); return s.lista.filter((v) => s.prodotti.find((x) => x.id === v.prodottoId).nome === nome).length; };
  const y = () => p.evaluate(() => document.querySelector('.pannello:not([hidden]) .nastro').style.transform);
  /** Pressione ferma finché il disegno si stacca. */
  async function stacca(nome) { const c = await centro(posto(nome)); await d.giu(...c); await p.waitForSelector('.trascinato'); return c; }
  const pulito = async () => { await p.waitForFunction(() => !document.querySelector('.trascinato, .consumo')); assert.equal(await p.locator('.trascinamento, .posto--staccato').count(), 0); };
  const testoStriscia = () => p.locator('.pannello:not([hidden]) .striscia').innerText();

  before(async () => { hm = await apriHM({ pannello: 'frigorifero' }); p = hm.pagina; d = await dito(p); });
  after(async () => { assert.deepEqual(hm.errori, []); await hm.chiudi(); });
  beforeEach(async () => {
    await d.annulla().catch(() => {}); // un dito rimasto giù in una prova fallita non rovina le altre
    await p.locator('.barra__voce[data-pannello=frigorifero]').tap();
    await chiama(`d.cancellaTutto(); d.aggiungi({ catalogoId: 'mela-rossa' }, 'frigorifero', 5); d.aggiungi({ catalogoId: 'yogurt-greco' }, 'frigorifero', 1);`);
    await pausa(50);
  });

  test('T3 CON-1 CON-2 CON-4 CON-6: trascino la mela sul tavolo, da 5 a 4', async () => {
    assert.equal(await p.locator('.consumo').count(), 0);
    await stacca('Mela rossa');
    assert.equal(await p.locator('.consumo').innerText(), 'Consuma 1');
    const tavola = await p.evaluate(`import('${hm.url}js/icone.js').then(({ ICONE }) => { const t = document.createElement('div'); t.innerHTML = '<svg>' + ICONE.utensils + '</svg>'; return document.querySelector('.consumo svg').innerHTML === t.firstChild.innerHTML; })`);
    assert.ok(tavola, 'forchetta e coltello');
    await d.muovi(ZONA.x, ZONA.y); await d.su(); await pulito();
    assert.equal(await quantita('Mela rossa'), 4);
    assert.equal(await posto('Mela rossa').getAttribute('aria-label'), 'Mela rossa, 4');
    assert.match(await p.locator('.avviso').innerText(), /Consumato: Mela rossa, 1/);
  });

  test('T4 CON-5: scelgo 2 e trascino, il numero si vede sul disegno', async () => {
    await posto('Mela rossa').tap();
    assert.equal(await posto('Mela rossa').getAttribute('aria-pressed'), 'true');
    assert.ok(await p.evaluate(() => document.body.classList.contains('striscia-in-uso')));
    await p.getByRole('button', { name: /uno in più/ }).tap();
    await stacca('Mela rossa');
    assert.equal(await p.locator('.trascinato__numero').innerText(), '2');
    assert.equal(await p.locator('.consumo').innerText(), 'Consuma 2');
    await d.muovi(ZONA.x, ZONA.y); await d.su(); await pulito();
    assert.equal(await quantita('Mela rossa'), 3);
    assert.match(await testoStriscia(), /Aggiungi prodotto/, 'il consumo chiude la selezione');
  });

  test('T5 CON-8: rilascio fuori, torna al suo posto e la quantità non cambia', async () => {
    const prima = await posto('Mela rossa').boundingBox();
    await stacca('Mela rossa');
    assert.equal(await p.locator('.posto--staccato').count(), 1, 'il posto resta segnato');
    await d.muovi(300, 250); await pausa(200); await d.su();
    await p.waitForFunction(() => { const t = document.querySelector('.trascinato'); const o = document.querySelector('.posto--staccato .disegno'); if (!t || !o) return false; const a = t.getBoundingClientRect(); const b = o.getBoundingClientRect(); return Math.hypot(a.x - b.x, a.y - b.y) < 6; }, null, { polling: 'raf' });
    await pulito();
    assert.equal(await quantita('Mela rossa'), 5);
    assert.deepEqual(await posto('Mela rossa').boundingBox(), prima);
    assert.equal(await p.locator('.avviso').count(), 0);
  });

  test('T6 CON-7 T48 CON-12: non si sceglie più del disponibile, solo numeri interi', async () => {
    await chiama(`const m = d.giaPresente('Mela rossa', 'frigorifero'); d.consuma(m.id, 3);`);
    await posto('Mela rossa').tap();
    const piu = p.getByRole('button', { name: /uno in più/ }); const meno = p.getByRole('button', { name: /uno in meno/ });
    assert.ok(await meno.isDisabled());
    await piu.tap();
    assert.equal(await p.locator('.striscia:visible .contatore__numero').inputValue(), '2');
    assert.ok(await piu.isDisabled());
    // Con 1 sola unità non serve il contatore
    await posto('Yogurt greco').tap();
    assert.equal(await p.locator('.striscia:visible .contatore').count(), 0);
    assert.equal(await p.locator('.striscia:visible .pulsante').innerText(), 'Consuma');
    assert.equal(await quantita('Yogurt greco'), 1);
  });

  test('T7 T8 LIS-1 LIS-7 LIS-12 CON-9: finita va in lista una volta; Annulla la riporta', async () => {
    await chiama(`const m = d.giaPresente('Mela rossa', 'frigorifero'); d.consuma(m.id, 3);`);
    await posto('Mela rossa').tap(); await p.getByRole('button', { name: /uno in più/ }).tap();
    await stacca('Mela rossa'); await d.muovi(ZONA.x, ZONA.y); await d.su(); await pulito();
    assert.equal(await posto('Mela rossa').count(), 0);
    assert.equal(await inLista('Mela rossa'), 1);
    assert.match(await p.locator('.avviso').innerText(), /nella lista: Mela rossa/);
    await pausa(3500);
    await p.getByRole('button', { name: 'Annulla' }).tap();
    await posto('Mela rossa').waitFor();
    assert.equal(await quantita('Mela rossa'), 2); assert.equal(await inLista('Mela rossa'), 0);
  });

  test('CON-9: "Annulla" resta circa 5 secondi e poi sparisce', async () => {
    await posto('Mela rossa').tap(); await p.getByRole('button', { name: 'Consuma', exact: true }).tap();
    await p.waitForSelector('.avviso'); const t = Date.now();
    await p.waitForSelector('.avviso', { state: 'detached' });
    const durata = Date.now() - t; assert.ok(durata > 4500 && durata < 8000, `${durata} ms`);
  });

  test('T9 CON-3 LIS-1: ammorbidente sulla casa, va in lista', async () => {
    await chiama(`d.aggiungi({ catalogoId: 'ammorbidente' }, 'lavanderia', 1);`);
    await p.locator('.barra__voce[data-pannello=lavanderia]').tap();
    await posto('Ammorbidente').waitFor(); await pausa(200);
    await stacca('Ammorbidente');
    const casa = await p.evaluate(`import('${hm.url}js/icone.js').then(({ ICONE }) => { const t = document.createElement('div'); t.innerHTML = '<svg>' + ICONE.house + '</svg>'; return document.querySelector('.consumo svg').innerHTML === t.firstChild.innerHTML; })`);
    assert.ok(casa, 'icona della casa');
    await d.muovi(ZONA.x, ZONA.y); await d.su(); await pulito();
    assert.equal(await quantita('Ammorbidente'), 0); assert.equal(await inLista('Ammorbidente'), 1);
  });

  test('T47 CON-11: stesso consumo con i pulsanti, anche da tastiera', async () => {
    await posto('Mela rossa').tap();
    await p.getByRole('button', { name: /uno in più/ }).tap(); await p.getByRole('button', { name: 'Consuma', exact: true }).tap();
    await p.waitForSelector('.avviso');
    assert.equal(await quantita('Mela rossa'), 3);
    await posto('Mela rossa').focus(); await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(() => document.activeElement.innerText), 'Consuma');
    await p.keyboard.press('Enter');
    assert.equal(await quantita('Mela rossa'), 2);
    assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Mela rossa, 2');
  });

  test('CON-5: altro tocco, tocco altrove, cambio pannello ed Esc chiudono la selezione; aree da 48', async () => {
    const chiusa = async (come) => { await p.waitForFunction(() => !document.body.classList.contains('striscia-in-uso'), null, { timeout: 2000 }).catch(() => assert.fail(`resta aperta: ${come}`)); assert.equal(await p.locator('.posto--scelto').count(), 0); };
    await posto('Mela rossa').tap();
    const m = await p.evaluate(() => { const s = document.querySelector('.pannello:not([hidden]) .striscia'); const r = s.getBoundingClientRect(); return { dentro: s.scrollWidth <= s.clientWidth, aree: [...s.querySelectorAll('button')].map((b) => b.getBoundingClientRect()).map((b) => [b.width >= 48, b.height >= 48, b.left >= r.left + 16, b.right <= r.right - 16]).flat() }; });
    assert.ok(m.dentro && m.aree.every(Boolean), JSON.stringify(m));
    await posto('Mela rossa').tap(); await chiusa('altro tocco');
    await posto('Mela rossa').tap(); await p.touchscreen.tap(330, 150); await chiusa('posto vuoto');
    await posto('Mela rossa').tap(); await p.touchscreen.tap(150, 32); await chiusa('intestazione');
    await posto('Mela rossa').tap(); await p.keyboard.press('Escape'); await chiusa('Esc');
    await posto('Mela rossa').tap(); await p.locator('.barra__voce[data-pannello=bagno]').tap(); await chiusa('cambio pannello');
    assert.equal(await quantita('Mela rossa'), 5);
  });

  test('T29 CON-10: pressione di circa 0,3 s = trascinamento e mensole ferme; movimento subito = scorrimento', async () => {
    await chiama(`return (${semi})(d)`); await p.keyboard.press('Home'); await pausa(1200);
    const nome = (await p.locator('.pannello:not([hidden]) .posto[data-id]').nth(5).getAttribute('aria-label')).split(',')[0];
    const c = await centro(posto(nome)); const ferme = await y();
    // Tempo misurato nella pagina, dal tocco al distacco; il tremolio di pochi px non conta
    await p.evaluate(() => { window.giu = 0; window.stacco = 0; addEventListener('pointerdown', (e) => { giu = performance.now(); }, { capture: true, once: true }); const o = new MutationObserver(() => { if (document.querySelector('.trascinato')) { stacco = performance.now(); o.disconnect(); } }); o.observe(document.body, { childList: true }); });
    await d.giu(...c); await d.muovi(c[0] + 4, c[1] + 3, { ms: 80, passi: 4 });
    await p.waitForSelector('.trascinato');
    const attesa = await p.evaluate(() => stacco - giu); assert.ok(attesa >= 280 && attesa < 500, `${attesa} ms`);
    await d.muovi(200, 200, { ms: 200 }); assert.equal(await y(), ferme); await d.muovi(100, 520, { ms: 200 }); assert.equal(await y(), ferme);
    await d.su(); await pulito(); assert.equal(await y(), ferme);
    // Il dito si muove prima: scorrono le mensole, niente trascinamento
    await d.giu(...c); await d.muovi(c[0], c[1] - 100, { ms: 120 }); await pausa(400);
    assert.equal(await p.locator('.trascinato').count(), 0); assert.notEqual(await y(), ferme);
    await d.su(); await pausa(800);
    assert.equal(await p.locator('.posto--scelto').count(), 0, 'lo scorrimento non seleziona');
    assert.equal((await datiSalvati(p)).lista.length, 0);
  });

  test('CON-10: subito dopo un trascinamento o uno scorrimento veloce il tocco successivo funziona', async () => {
    await stacca('Mela rossa'); await d.muovi(180, 300, { ms: 60 }); await d.su(); await pulito();
    await posto('Mela rossa').tap(); await p.waitForSelector('.posto--scelto', { timeout: 2000 });
    await d.giu(330, 400); await d.muovi(330, 200, { ms: 60 }); await d.su(); await pausa(700);
    await posto('Mela rossa').tap(); await p.waitForSelector('.posto--scelto', { state: 'detached', timeout: 2000 });
  });

  test('T54 DES-7: il disegno segue il dito, la zona si evidenzia solo quando è raggiunta', async () => {
    await stacca('Mela rossa'); await pausa(300);
    const accesa = () => p.locator('.consumo__cerchio--raggiunto').count();
    const disegno = async () => { await pausa(60); return centro(p.locator('.trascinato')); };
    assert.equal(await accesa(), 0);
    await d.muovi(250, 300); const b = await disegno();
    await d.muovi(280, 340); const c = await disegno();
    assert.ok(Math.abs(c[0] - b[0] - 30) < 1 && Math.abs(c[1] - b[1] - 40) < 1, 'stesso spostamento del dito');
    assert.ok(c[1] < 340 && c[1] > 240 && Math.abs(c[0] - 280) < 1, 'poco sopra il dito');
    assert.equal(await accesa(), 0);
    await d.muovi(180, 570); await pausa(60); assert.equal(await accesa(), 0, 'vicino ma fuori');
    await d.muovi(ZONA.x, ZONA.y); await pausa(60); assert.equal(await accesa(), 1);
    await d.muovi(180, 400); await pausa(60); assert.equal(await accesa(), 0);
    await d.su(); await pulito(); assert.equal(await quantita('Mela rossa'), 5);
  });

  test('CON-8: interruzione, secondo dito e app in secondo piano annullano senza consumare', async () => {
    const cdp = await p.context().newCDPSession(p);
    const tocchi = (type, ...punti) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: punti.map(([x, y], i) => ({ x, y, id: i + 1 })) });
    const c = await centro(posto('Mela rossa')); const z = [ZONA.x, ZONA.y];
    await tocchi('touchStart', c); await p.waitForSelector('.trascinato'); await tocchi('touchMove', z); await pausa(60);
    assert.equal(await p.locator('.consumo__cerchio--raggiunto').count(), 1);
    await tocchi('touchStart', z, [60, 300]); await pulito(); await tocchi('touchEnd');
    assert.equal(await quantita('Mela rossa'), 5, 'secondo dito');
    for (const [come, azione] of [
      ['pointercancel', () => d.annulla()],
      ['secondo piano', async () => { await p.evaluate(() => dispatchEvent(new Event('blur'))); await d.su(); }],
    ]) {
      await stacca('Mela rossa'); await d.muovi(ZONA.x, ZONA.y); await azione(); await pulito();
      assert.equal(await quantita('Mela rossa'), 5, come);
      assert.equal(await p.locator('.posto--scelto').count(), 0, come);
    }
  });

  test('CON-4: pressione lunga su un prodotto in basso, senza spostarlo, non consuma', async () => {
    await chiama(`return (${semi})(d)`); await p.keyboard.press('Home'); await pausa(1200);
    const q = p.locator('.pannello:not([hidden]) .posto[data-id]').nth(10); const r = await q.boundingBox();
    await d.giu(r.x + 20, r.y + r.height + 40); await p.waitForSelector('.trascinato'); await pausa(300);
    assert.equal(await p.locator('.consumo__cerchio--raggiunto').count(), 0);
    await d.su(); await pulito();
    assert.equal((await datiSalvati(p)).prodotti.every((x) => x.quantita > 0), true);
  });
});
