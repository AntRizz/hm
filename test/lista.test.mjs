// Prove del pannello Lista (PAN-6, LIS-1…12, STR-6, DES-8, DES-9). Un browser per file, un contesto per prova.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { TABLET, TELEFONO, apriHM, centro, datiSalvati, dito, pausa } from './aiuto.mjs';

let base;
before(async () => { base = await apriHM(); });
after(() => base.chiudi());

/** Apre la Lista in un contesto nuovo. prepara(d): dati iniziali, d = dati.js. */
async function apri(t, prepara = () => {}, schermo = TELEFONO, opzioni = {}) {
  const contesto = await base.browser.newContext({ viewport: schermo, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: 'it-IT', serviceWorkers: 'block', ...opzioni });
  t.after(() => contesto.close());
  const p = await contesto.newPage();
  const errori = [];
  p.on('pageerror', (e) => errori.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && errori.push(m.text()));
  const pronta = () => p.waitForSelector('.barra__voce[aria-current]');
  await p.goto(base.url); await pronta();
  await dati(p, `(d) => { d.impostaCasa(''); d.salvaVista({ pannello: 'lista' }); }`);
  await dati(p, prepara.toString());
  await p.reload(); await pronta();
  await p.evaluate(() => document.fonts.ready);
  return { p, errori };
}
const dati = (p, f) => p.evaluate(`import('${base.url}js/dati.js').then(${f})`);
const riga = (p, nome) => p.locator('.voce:not(.voce--esce)').filter({ has: p.getByText(nome, { exact: true }) });
const nomi = (p) => p.locator('.voce:not(.voce--esce) .voce__nome').evaluateAll((e) => e.map((x) => x.textContent.replaceAll('\u00AD', '')));
const spunta = (p, nome) => p.getByRole('button', { name: `Segna comprata: ${nome}`, exact: true });
const pulsante = (p, nome) => p.getByRole('button', { name: nome, exact: true });
const quantita = async (p, nome, luogo) => (await datiSalvati(p)).prodotti.find((x) => x.nome === nome && x.luogo === luogo)?.quantita;
const nellaLista = async (p) => (await datiSalvati(p)).lista;
const tre = (d) => { for (const [c, l, n] of [['mela-rossa', 'frigorifero', 3], ['carta-igienica', 'bagno', 1], ['ammorbidente', 'lavanderia', 2]]) d.aggiungiNuovoALista({ catalogoId: c }, l, n); };
const venticinque = async (d) => {
  const { CATALOGO } = await import(new URL('js/catalogo.js', document.baseURI));
  for (const l of ['lavanderia', 'bagno', 'dispensa', 'frigorifero']) for (const c of CATALOGO.filter((x) => x.luogo === l).slice(0, l === 'bagno' ? 7 : 6)) d.aggiungiNuovoALista({ catalogoId: c.id }, l, 1);
};

test('T7 LIS-1 LIS-7 LIS-12: finite 2 mele, la voce compare una sola volta e i dati restano', async (t) => {
  const { p, errori } = await apri(t, (d) => { d.aggiungi({ catalogoId: 'mela-rossa' }, 'frigorifero', 2); });
  assert.deepEqual(await nomi(p), []);
  await dati(p, '(d) => { d.consuma(d.prodottiDi("frigorifero")[0].id, 2); }');
  assert.deepEqual(await nomi(p), ['Mela rossa']);
  await dati(p, '(d) => { d.aggiungiNuovoALista({ catalogoId: "mela-rossa" }, "frigorifero", 1); }');
  assert.deepEqual(await nomi(p), ['Mela rossa']);
  assert.equal(await quantita(p, 'Mela rossa', 'frigorifero'), 0);
  assert.deepEqual(errori, []);
});

test('T10 T11 T32 T50 LIS-3…6 LIS-9…11: ammorbidente 2, "da 1 litro", comprato; poi la nota è riproposta', async (t) => {
  const { p, errori } = await apri(t, (d) => { const { id } = d.aggiungi({ catalogoId: 'ammorbidente' }, 'lavanderia', 1); d.consuma(id, 1); });
  await riga(p, 'Ammorbidente').locator('.voce__apri').tap();
  const foglio = p.getByRole('dialog', { name: 'Ammorbidente' });
  await foglio.getByRole('button', { name: 'Quantità: uno in più' }).tap();
  assert.ok(await foglio.getByRole('button', { name: 'Quantità: uno in meno' }).isEnabled());
  await foglio.getByLabel('Nota (facoltativa)').fill('da 1 litro');
  await foglio.getByRole('button', { name: 'Fatto' }).tap();
  await foglio.waitFor({ state: 'detached' });
  assert.equal(await riga(p, 'Ammorbidente').locator('.voce__numero').textContent(), '2');
  const nome = await riga(p, 'Ammorbidente').locator('.voce__nome').boundingBox();
  const nota = await p.getByText('da 1 litro').boundingBox();
  assert.ok(nota.y >= nome.y + nome.height && nota.x === nome.x, 'la nota è sotto il nome');

  await spunta(p, 'Ammorbidente').tap();
  assert.equal(await p.locator('.avviso span').textContent(), 'Ammorbidente: +2 in lavanderia');
  await p.getByText('Non manca niente').waitFor();
  assert.equal(await p.locator('.voce').count(), 0);
  assert.equal(await quantita(p, 'Ammorbidente', 'lavanderia'), 2);
  assert.equal((await nellaLista(p)).length, 0);

  await dati(p, '(d) => { d.consuma(d.prodottiDi("lavanderia")[0].id, 2); }');
  assert.equal(await riga(p, 'Ammorbidente').locator('.voce__nota').textContent(), 'da 1 litro');
  assert.deepEqual(errori, []);
});

test('LIS-3 decisione 6: il numero si cambia sulla voce prima della spunta, da 1 in su', async (t) => {
  const { p, errori } = await apri(t, tre);
  await p.evaluate(() => { window.righe = [...document.querySelectorAll('.voce')]; });
  const r = riga(p, 'Mela rossa');
  await r.locator('.voce__numero').tap();
  await r.getByRole('button', { name: 'uno in più' }).tap();
  await r.getByRole('button', { name: 'uno in più' }).tap();
  assert.equal((await nellaLista(p))[0].quantita, 5);
  await r.locator('input').fill('1');
  assert.ok(await r.getByRole('button', { name: 'uno in meno' }).isDisabled());
  await r.locator('input').fill('0');
  await p.locator('.lista__luogo').first().tap();
  assert.equal(await r.locator('.voce__numero').textContent(), '1');
  assert.ok(await r.locator('.voce__numero').isVisible(), 'il contatore si richiude toccando altrove');
  await r.locator('.voce__numero').tap();
  await r.locator('input').fill('12');
  await spunta(p, 'Mela rossa').tap();
  assert.equal(await quantita(p, 'Mela rossa', 'frigorifero'), 12);
  assert.ok(await p.evaluate(() => { const ora = [...document.querySelectorAll('.voce')]; return ora.length === 3 && ora.every((e, i) => e === window.righe[i]); }), 'le righe non vengono ricreate');
  assert.deepEqual(errori, []);
});

test('LIS-9 CON-9: "Annulla" dopo la spunta riporta la voce al suo posto, anche a spazio già chiuso', async (t) => {
  const { p, errori } = await apri(t, tre);
  const prima = await nomi(p);
  for (const attesa of [0, 1100]) {
    await spunta(p, 'Carta igienica').tap();
    assert.deepEqual(await nomi(p), ['Mela rossa', 'Ammorbidente']);
    await pausa(attesa);
    await pulsante(p, 'Annulla').tap();
    assert.deepEqual(await nomi(p), prima);
    assert.equal(await quantita(p, 'Carta igienica', 'bagno'), 0);
    await pausa(900);
    assert.equal(await p.locator('.voce').count(), 3);
    assert.equal(await riga(p, 'Carta igienica').evaluate((e) => getComputedStyle(e).opacity + e.inert), '1false');
  }
  assert.deepEqual(errori, []);
});

test('LIS-9 LIS-10: 3 spunte rapide e un doppio tocco, nessuna voce persa o comprata due volte', async (t) => {
  const { p, errori } = await apri(t, venticinque);
  const prima = await nomi(p);
  const punti = [];
  for (let i = 0; i < 4; i++) punti.push(await centro(p.locator('.voce__spunta').nth(i)));
  const d = await dito(p);
  // Il dito tocca i punti visti all'inizio: le righe devono essere ancora lì
  for (const i of [0, 1, 1, 2]) { await d.giu(...punti[i]); await d.su(); await pausa(120); }
  await pausa(1300);
  assert.deepEqual(await nomi(p), prima.slice(3));
  assert.equal(await p.locator('.voce').count(), 22);
  const s = await datiSalvati(p);
  assert.equal(s.lista.length, 22);
  assert.deepEqual(s.prodotti.filter((x) => x.quantita > 0).map((x) => x.quantita), [1, 1, 1]);
  assert.deepEqual(errori, []);
});

test('LIS-4 DAT-1: la nota si salva con Indietro/Esc, con la X e lasciando il campo; vuota si cancella', async (t) => {
  const { p, errori } = await apri(t, tre);
  const scrivi = async (testo, chiudi) => {
    await riga(p, 'Mela rossa').locator('.voce__apri').tap();
    await p.getByLabel('Nota (facoltativa)').fill(testo);
    await chiudi();
    await p.locator('dialog').waitFor({ state: 'detached' });
    assert.equal((await nellaLista(p))[0].nota, testo);
    assert.equal(await riga(p, 'Mela rossa').locator('.voce__nota').isVisible(), testo !== '');
  };
  await scrivi('da 1 kg', () => p.keyboard.press('Escape'));
  await scrivi('biologiche', () => pulsante(p, 'Chiudi').tap());
  await scrivi('', () => pulsante(p, 'Fatto').tap());
  await riga(p, 'Mela rossa').locator('.voce__apri').tap();
  await p.getByLabel('Nota (facoltativa)').fill('gialle');
  await p.getByLabel('Nota (facoltativa)').blur();
  assert.equal((await nellaLista(p))[0].nota, 'gialle');
  assert.deepEqual(errori, []);
});

test('Decisione 7: "Togli dalla lista" non compra, tiene la nota appena scritta, si annulla', async (t) => {
  const { p, errori } = await apri(t, tre);
  await riga(p, 'Mela rossa').locator('.voce__apri').tap();
  await p.getByLabel('Nota (facoltativa)').fill('da 1 kg');
  await pulsante(p, 'Togli dalla lista').tap();
  await p.locator('dialog').waitFor({ state: 'detached' });
  assert.deepEqual(await nomi(p), ['Carta igienica', 'Ammorbidente']);
  assert.equal(await quantita(p, 'Mela rossa', 'frigorifero'), 0);
  assert.equal(await p.evaluate(() => document.activeElement.closest('.voce')?.querySelector('.voce__nome').textContent), 'Carta igienica');
  await pulsante(p, 'Annulla').tap();
  assert.deepEqual(await nomi(p), ['Mela rossa', 'Carta igienica', 'Ammorbidente']);
  assert.equal(await riga(p, 'Mela rossa').locator('.voce__nota').textContent(), 'da 1 kg');
  assert.deepEqual(errori, []);
});

test('T49 T69 LIS-2 LIS-8, decisioni 6 e 12: ordine per luogo, stesso prodotto in due luoghi', async (t) => {
  const { p, errori } = await apri(t, (d) => {
    d.aggiungiNuovoALista({ catalogoId: 'ammorbidente' }, 'lavanderia');
    d.aggiungiNuovoALista({ catalogoId: 'mela-rossa' }, 'dispensa', 4);
    d.aggiungiNuovoALista({ catalogoId: 'carta-igienica' }, 'bagno');
    d.aggiungiALista(d.aggiungi({ catalogoId: 'mela-rossa' }, 'frigorifero', 5).id, 2);
  });
  const gruppi = await p.locator('.lista__gruppo:visible').evaluateAll((e) => e.map((g) => [g.querySelector('h2').textContent, [...g.querySelectorAll('.voce__nome')].map((x) => x.textContent.replaceAll('\u00AD', ''))]));
  assert.deepEqual(gruppi, [['Frigorifero', ['Mela rossa']], ['Dispensa', ['Mela rossa']], ['Bagno', ['Carta igienica']], ['Lavanderia', ['Ammorbidente']]]);
  assert.equal(await quantita(p, 'Mela rossa', 'frigorifero'), 5);
  await p.getByRole('list', { name: 'Dispensa' }).getByRole('button', { name: 'Segna comprata: Mela rossa' }).tap();
  assert.equal(await quantita(p, 'Mela rossa', 'dispensa'), 4);
  assert.equal(await quantita(p, 'Mela rossa', 'frigorifero'), 5);
  assert.deepEqual(errori, []);
});

test('Nomi e note lunghi o con <b>: solo testo, niente esce dallo schermo (QUA-2)', async (t) => {
  const { p, errori } = await apri(t, async (d) => {
    const { FORME, COLORI, SIMBOLI } = await import(new URL('js/forme.js', document.baseURI));
    const ill = { forma: FORME[0].id, colore: COLORI[0].id, simbolo: SIMBOLI[0].id };
    d.modificaVoce(d.aggiungiNuovoALista({ nome: '<b>Olio</b>', ill }, 'dispensa', 999).voceId, { nota: '<b>da 1 litro</b>' });
    d.modificaVoce(d.aggiungiNuovoALista({ nome: 'Z'.repeat(60), ill }, 'bagno').voceId, { nota: 'w'.repeat(200) });
  });
  assert.deepEqual(await nomi(p), ['<b>Olio</b>', 'Z'.repeat(60)]);
  assert.equal(await p.locator('.voce b').count(), 0);
  const largo = () => p.evaluate(() => [document.documentElement, document.querySelector('.lista__scorri'), document.querySelector('dialog') ?? document.body].every((e) => e.scrollWidth <= e.clientWidth));
  assert.ok(await largo());
  await p.locator('.voce__numero').nth(1).tap();
  assert.ok(await largo());
  await p.locator('.voce__apri').nth(1).tap();
  assert.ok(await largo());
  assert.equal((await p.getByLabel('Nota (facoltativa)').inputValue()).length, 200);
  assert.deepEqual(errori, []);
});

test('PAN-6: la posizione resta cambiando pannello e aggiornando una voce', async (t) => {
  const { p, errori } = await apri(t, venticinque);
  const dove = () => p.locator('.lista__scorri').evaluate((e) => e.scrollTop);
  await p.locator('.lista__scorri').evaluate((e) => { e.scrollTop = 500; });
  await p.locator('.barra__voce[data-pannello=bagno]').tap();
  await p.locator('.barra__voce[data-pannello=lista]').tap();
  assert.equal(await dove(), 500);
  const id = await p.evaluate(() => [...document.querySelectorAll('.voce')].find((e) => e.getBoundingClientRect().top > 200).dataset.id);
  await p.locator(`[data-id="${id}"] .voce__numero`).tap();
  await p.locator(`[data-id="${id}"] .contatore button`).last().tap();
  assert.equal(await dove(), 500);
  assert.equal(await p.evaluate(() => document.activeElement.closest('.voce')?.dataset.id), id);
  assert.deepEqual(errori, []);
});

test('Tastiera e lettori di schermo: dopo la spunta il fuoco passa alla voce accanto, poi ad "Aggiungi"', async (t) => {
  const { p, errori } = await apri(t, tre);
  await spunta(p, 'Carta igienica').focus();
  for (const atteso of ['Segna comprata: Ammorbidente', 'Segna comprata: Mela rossa', null]) {
    await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-label')), atteso);
  }
  assert.equal(await p.evaluate(() => document.activeElement.textContent.trim()), 'Aggiungi');
  assert.deepEqual(errori, []);
});

test('STR-6 STI-14: "Condividi" solo se c\'è qualcosa; i due comandi rispondono', async (t) => {
  const { p } = await apri(t);
  assert.ok(await p.getByText('Non manca niente').isVisible());
  assert.ok(await pulsante(p, 'Condividi').isHidden());
  await dati(p, tre.toString());
  await pulsante(p, 'Condividi').tap();
  const risposta = p.locator('dialog[open], .avviso').first();
  await risposta.waitFor();
  await p.reload();
  await pulsante(p, 'Aggiungi').tap();
  await risposta.waitFor();
});

test('T55 T56 T62 T65 DES-8 DES-9 STI-2 STI-13: aree, testi, margini, animazioni ridotte', async (t) => {
  for (const [schermo, opzioni] of [[TELEFONO, {}], [{ width: 360, height: 640 }, { reducedMotion: 'reduce' }], [TABLET, {}]]) {
    const { p, errori } = await apri(t, venticinque, schermo, opzioni);
    const misura = () => p.evaluate(() => {
      const visibili = [...document.querySelectorAll('.lista *, dialog *')].filter((e) => e.checkVisibility() && !e.closest('svg'));
      const piccoli = visibili.filter((e) => e.matches('button')).map((e) => e.getBoundingClientRect()).filter((r) => r.width < 48 || r.height < 48).length;
      const testi = visibili.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()));
      return { piccoli, sottoI14: testi.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 14).length };
    });
    const larga = await p.locator('.lista__colonna').boundingBox();
    assert.equal(larga.x, schermo.width - larga.x - larga.width);
    assert.ok(larga.width <= 640);
    if (schermo.width < 700) await p.locator('.voce__numero').first().tap();
    assert.deepEqual(await misura(), { piccoli: 0, sottoI14: 0 });
    await p.locator('.voce__apri').nth(1).tap();
    assert.deepEqual(await misura(), { piccoli: 0, sottoI14: 0 });
    await pulsante(p, 'Fatto').tap();
    await p.locator('dialog').waitFor({ state: 'detached' });
    await p.locator('.voce__spunta').first().tap();
    await pausa(1100);
    assert.equal(await p.locator('.voce').count(), 24);
    assert.deepEqual(errori, []);
  }
});
