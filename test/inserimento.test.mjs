// Inserimento, catalogo, modifica: ricerca senza browser e percorsi veri con tocchi (thread 5).
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGO } from '../app/js/catalogo.js';
import { cerca, indicizza } from '../app/js/inserimento/ricerca.js';
import { apriHM, datiSalvati, pausa } from './aiuto.mjs';

// ---------- ricerca ----------
const indice = indicizza(CATALOGO);
const ids = (testo, luogo) => cerca(indice, testo, luogo).map((c) => c.id);

test('T24 INS-5: la ricerca ignora maiuscole, accenti e apostrofi, con parole parziali in qualsiasi ordine', () => {
  assert.equal(ids('ammorbidente')[0], 'ammorbidente');
  assert.deepEqual(ids('CAFFÈ').sort(), ids('caffe').sort());
  assert.ok(ids('caffe').length > 0);
  for (const q of ['sottolio fung', 'fung sott’olio', "SOTT'OLIO FUNGHI", 'olio sott funghi']) assert.deepEqual(ids(q), ['funghi-sott-olio'], q);
  assert.ok(ids('scremato latte').includes('latte-parzialmente-scremato'));
  for (const c of CATALOGO) { assert.ok(ids(c.completo).includes(c.id), c.completo); assert.ok(ids(c.nome).includes(c.id), c.nome); }
});
test('INS-5: prima i nomi che iniziano così, poi il luogo attuale; i plurali si trovano', () => {
  assert.equal(CATALOGO.find((c) => c.id === ids('latte', 'frigorifero')[0]).luogo, 'frigorifero');
  assert.equal(CATALOGO.find((c) => c.id === ids('latte', 'bagno')[0]).luogo, 'bagno');
  assert.ok(ids('mele')[0].startsWith('mela-'));
  assert.equal(ids('uovo')[0], 'uova');
  for (const q of ['', '   ', '<b>', '🍎', 'zzzz', '\\', '(']) assert.ok(Array.isArray(ids(q)));
  assert.deepEqual(ids('zzzz'), []); assert.deepEqual(ids('🍎'), []);
});

// ---------- browser ----------
let hm; let p;
before(async () => { hm = await apriHM(); p = hm.pagina; });
after(async () => { await hm?.chiudi(); });
/** Riparte con i dati preparati, senza riaprire il browser. */
async function riparti(dati, { schermo = { width: 360, height: 740 }, primoAvvio = false } = {}) {
  await p.setViewportSize(schermo);
  // La pagina attuale non deve riscrivere: si svuota l'archivio e si ricarica
  await p.evaluate(() => localStorage.clear());
  await p.reload(); await p.waitForSelector('.barra__voce[aria-current]');
  if (primoAvvio) return;
  await p.evaluate(`(async () => { const d = await import('${hm.url}js/dati.js'); d.impostaCasa(''); await (${dati?.toString() ?? '() => {}'})(d); })()`);
  await p.reload(); await p.waitForSelector('.barra__voce[aria-current]');
}
const TORTA = `{ nome: 'Torta', ill: { forma: 'flacone', colore: 'azzurro', simbolo: 'fiore' } }`;
const foglio = () => p.locator('dialog[open]').last();
const tasto = (name) => foglio().getByRole('button', { name, exact: true });
const cercaTesto = (t) => p.getByLabel('Cerca un prodotto').fill(t);
const tessera = (id) => p.locator(`.tessera[data-prodotto="${id}"]:visible`);
const luogo = (nome) => foglio().getByRole('radio', { name: nome });
const apriCatalogo = async () => { await p.getByRole('button', { name: 'Aggiungi prodotto' }).tap(); await p.locator('.catalogo').waitFor(); await pausa(300); };
const chiuse = (n) => p.waitForFunction((x) => document.querySelectorAll('dialog[open]').length === x, n);
const avviso = () => p.locator('.avviso');
const scorte = async () => (await datiSalvati(p)).prodotti.filter((x) => x.quantita).map((x) => [x.nome, x.luogo, x.quantita]);
async function modifica(nome) {
  await p.evaluate(`(async () => { const d = await import('${hm.url}js/dati.js'); const m = await import('${hm.url}js/inserimento.js'); m.apriModifica(d.leggi().prodotti.find((x) => x.nome === ${JSON.stringify(nome)}).id); })()`);
  await p.locator('.modulo--modifica').waitFor(); await pausa(300);
}
const piu = async (n) => { for (let i = 0; i < n; i++) await tasto('Quantità: uno in più').tap(); };

test('T1 T34 AVV-1 AVV-2 AVV-3: il nome si scrive, si salta o si chiude', async () => {
  for (const [azione, casa] of [
    [() => tasto('Salta').tap(), ''], [() => tasto('Chiudi').tap(), ''],
    [async () => { await p.getByLabel('Nome della casa').fill('Casa Blu'); await tasto('Salva').tap(); }, 'Casa Blu'],
    [async () => { await p.getByLabel('Nome della casa').fill('Casa Verde'); await p.keyboard.press('Enter'); }, 'Casa Verde'],
  ]) {
    await riparti(null, { primoAvvio: true });
    assert.equal(await p.locator('h1').textContent(), 'Frigorifero');
    await foglio().waitFor(); await pausa(300);
    assert.ok((await foglio().boundingBox()).y > 200, 'il pannello si vede dietro');
    await azione(); await p.locator('.guida').getByRole('button', { name: 'Salta' }).click(); await chiuse(0);
    const d = await datiSalvati(p);
    assert.equal(d.casa, casa); assert.equal(d.avviato, true);
  }
  await p.reload(); await p.waitForSelector('.barra__voce[aria-current]');
  assert.equal(await p.locator('dialog').count(), 0);
});

test('T2 T44 INS-1 INS-2 INS-3 INS-4 INS-8: aggiungo 5 mele, poi altre 2; Annulla le toglie', async () => {
  await riparti();
  await apriCatalogo();
  await cercaTesto('mela'); await tessera('mela-rossa').tap(); await pausa(300);
  assert.equal(await foglio().getByLabel('Quantità', { exact: true }).last().inputValue(), '1');
  await piu(4); await tasto('Aggiungi').tap(); await chiuse(1);
  assert.deepEqual((await scorte()).map((x) => x.slice(1)), [['frigorifero', 5]]);
  assert.equal(await p.getByLabel('Cerca un prodotto').inputValue(), '', 'pronto per il prossimo');
  assert.match(await avviso().textContent(), /5 nel frigorifero/);
  await cercaTesto('mela');
  assert.equal(await tessera('mela-rossa').locator('.tessera__segno').textContent(), '5');
  await tessera('mela-rossa').tap(); await pausa(300); await piu(1);
  assert.equal(await foglio().locator('.nota-somma').textContent(), 'Ne hai già 5: diventeranno 7.');
  await tasto('Aggiungi').tap(); await chiuse(1);
  assert.deepEqual((await scorte()).map((x) => x.slice(1)), [['frigorifero', 7]]);
  await avviso().getByRole('button', { name: 'Annulla' }).tap();
  assert.deepEqual((await scorte()).map((x) => x.slice(1)), [['frigorifero', 5]]);
  await tasto('Chiudi').tap(); await chiuse(0);
  assert.equal(await p.locator('.posto[data-id]').count(), 1);
});

test('T43 INS-7: propone il luogo abituale anche da un altro pannello, e si cambia', async () => {
  await riparti((d) => d.salvaVista({ pannello: 'bagno' }));
  await apriCatalogo();
  assert.ok(await luogo('Bagno').isChecked());
  await cercaTesto('latte intero'); await tessera('latte-intero').tap(); await pausa(300);
  assert.ok(await luogo('Frigorifero').isChecked());
  await luogo('Dispensa').tap(); await tasto('Aggiungi').tap(); await chiuse(1);
  assert.equal((await scorte())[0][1], 'dispensa');
});

test('INS-5 DES-13: si sfogliano tutti i 600 prodotti per luogo e categoria, immagini caricate man mano', async () => {
  // Un browser nuovo: Chrome non rimanda le immagini che ha già in memoria
  const nuovo = await apriHM();
  const chieste = new Set();
  nuovo.pagina.on('request', (r) => r.url().includes('/img/p/') && chieste.add(r.url()));
  await nuovo.pagina.getByRole('button', { name: 'Aggiungi prodotto' }).tap(); await pausa(800);
  await nuovo.chiudi();
  assert.ok(chieste.size > 0 && chieste.size < 100, `immagini chieste: ${chieste.size}`);
  await riparti();
  await apriCatalogo();
  const visti = new Set();
  for (const l of ['Frigorifero', 'Dispensa', 'Bagno', 'Lavanderia']) {
    await luogo(l).tap();
    for (const id of await p.locator('.tessera').evaluateAll((t) => t.filter((e) => e.querySelector('.tessera__nome').textContent && e.querySelector('img')).map((e) => e.dataset.prodotto))) visti.add(id);
  }
  assert.equal(visti.size, CATALOGO.length);
  await p.locator('.capitolo').nth(3).tap(); await pausa(200);
  const [vista, titolo] = [await p.locator('.elenco').boundingBox(), await p.locator('.sezioni section').nth(3).boundingBox()];
  assert.ok(Math.abs(vista.y - titolo.y) < 4);
  assert.equal(await p.locator('.capitolo[aria-current]').textContent(), await p.locator('.sezioni h3').nth(3).textContent());
});

test('INS-5: una ricerca larga arriva fino in fondo scorrendo; annullare la ricerca riporta dov’ero', async () => {
  await riparti(); await apriCatalogo();
  await p.locator('.capitolo').nth(2).tap(); await pausa(100);
  const dove = await p.locator('.elenco').evaluate((e) => e.scrollTop);
  await cercaTesto('a');
  const attesi = cerca(indice, 'a').length;
  for (let i = 0; i < 40 && await p.locator('.trovati .tessera').count() < attesi; i++) { await p.locator('.elenco').evaluate((e) => { e.scrollTop = e.scrollHeight; }); await pausa(40); }
  assert.equal(await p.locator('.trovati .tessera').count(), attesi);
  await tasto('Cancella la ricerca').tap();
  assert.equal(await p.locator('.elenco').evaluate((e) => e.scrollTop), dove);
});

test('T42 INS-6: prodotto personale, ritrovato poi nel catalogo; il nome vuoto è rifiutato', async () => {
  await riparti();
  await apriCatalogo();
  await tasto('Crea un prodotto').tap(); await pausa(300);
  await tasto('Aggiungi').tap();
  assert.match(await foglio().textContent(), /Scrivi il nome/);
  await tasto('Chiudi').tap(); await chiuse(1);
  await cercaTesto('Passata di zia'); await tasto('Crea «Passata di zia»').tap(); await pausa(300);
  const scelte = {};
  for (const g of ['Forma', 'Colore', 'Simbolo']) {
    const r = foglio().getByRole('radiogroup', { name: g }).getByRole('radio').last();
    await r.tap(); assert.ok(await r.isChecked()); scelte[g.toLowerCase()] = await r.getAttribute('value');
  }
  assert.match(await foglio().locator('.anteprima .disegno__forma').getAttribute('src'), new RegExp(`${scelte.forma}-${scelte.colore}`));
  assert.equal(await foglio().getByLabel('Categoria').inputValue(), 'Altri prodotti');
  await luogo('Dispensa').tap(); await foglio().getByLabel('Categoria').selectOption('Conserve e legumi');
  await piu(1); await tasto('Aggiungi').tap(); await chiuse(1);
  const [x] = (await datiSalvati(p)).prodotti;
  assert.deepEqual([x.nome, x.luogo, x.quantita, x.categoria, x.ill, x.catalogoId], ['Passata di zia', 'dispensa', 2, 'Conserve e legumi', scelte, null]);
  await cercaTesto('di zia pass'); assert.equal(await p.locator('.tessera:visible').count(), 1);
  await cercaTesto(''); await luogo('Dispensa').tap();
  assert.equal(await p.locator('.sezioni h3').first().textContent(), 'I tuoi prodotti');
});

test('INS-6: nomi strani restano testo, 60 caratteri al massimo; stesso nome si somma', async () => {
  const lungo = 'Marmellata'.repeat(6);
  await riparti(undefined, { schermo: { width: 360, height: 640 } });
  await apriCatalogo();
  for (const n of ['<b>x</b>', 'Mela 🍎👨‍👩‍👧', lungo, '<B>X</B>']) {
    await cercaTesto(n); await foglio().getByRole('button', { name: `Crea «${n}»` }).tap(); await pausa(300);
    if (n === '<B>X</B>') assert.match(await foglio().locator('.nota-somma').textContent(), /Ne hai già 1: diventeranno 2/);
    assert.ok(await foglio().evaluate((e) => e.scrollWidth <= e.clientWidth));
    await tasto('Aggiungi').tap(); await chiuse(1);
    assert.ok(await foglio().evaluate((e) => e.scrollWidth <= e.clientWidth));
  }
  assert.deepEqual(await scorte(), [['<b>x</b>', 'frigorifero', 2], ['Mela 🍎👨‍👩‍👧', 'frigorifero', 1], [lungo, 'frigorifero', 1]]);
  assert.equal(await p.locator('.tessera b, .avviso b').count(), 0);
  await cercaTesto(`${lungo}xyz`); assert.equal((await p.getByLabel('Cerca un prodotto').inputValue()).length, 60);
});

test('T45 INS-9: correggo quantità, nome e luogo; se si unisce lo dice prima', async () => {
  await riparti((d) => { d.aggiungi({ catalogoId: 'mela-rossa' }, 'frigorifero', 3); d.aggiungi({ catalogoId: 'pera' }, 'dispensa', 2); });
  const [mela, pera] = (await datiSalvati(p)).prodotti.map((x) => x.nome);
  await modifica(mela);
  await foglio().getByLabel('Nome').fill('Mele di nonno'); await luogo('Dispensa').tap(); await piu(1);
  await tasto('Salva').tap(); await chiuse(0);
  assert.deepEqual(await scorte(), [['Mele di nonno', 'dispensa', 4], [pera, 'dispensa', 2]]);
  await modifica('Mele di nonno');
  await foglio().getByLabel('Nome').fill(pera.toUpperCase());
  assert.equal(await foglio().locator('.nota-somma').textContent(), 'C’è già in dispensa: si uniranno e saranno 6.');
  await p.keyboard.press('Enter'); await chiuse(0);
  assert.deepEqual(await scorte(), [[pera, 'dispensa', 6]]);
  assert.match(await avviso().textContent(), /uniti, ora 6/);
  await avviso().getByRole('button', { name: 'Annulla' }).tap();
  assert.equal((await scorte()).length, 2);
  await modifica(pera);
  await foglio().getByLabel('Quantità', { exact: true }).last().fill('0'); await tasto('Salva').tap(); await chiuse(0);
  assert.equal((await scorte()).find((x) => x[0] === pera)[2], 1, 'mai sotto 1');
  await modifica(pera); await foglio().getByLabel('Nome').fill('  '); await tasto('Salva').tap();
  assert.match(await foglio().textContent(), /Scrivi il nome/);
});

test('INS-9: di un prodotto personale cambio anche colore, simbolo e categoria', async () => {
  await riparti(`(d) => d.aggiungi(${TORTA}, 'frigorifero', 1)`);
  await modifica('Torta');
  const c = foglio().getByRole('radiogroup', { name: 'Colore' }).getByRole('radio').last(); await c.tap();
  await foglio().getByLabel('Categoria').selectOption('Verdura');
  await tasto('Salva').tap(); await chiuse(0);
  const [x] = (await datiSalvati(p)).prodotti;
  assert.equal(x.categoria, 'Verdura'); assert.equal(x.ill.forma, 'flacone');
});

test('T46 INS-10: elimino senza passare dalla lista; Annulla lo riporta', async () => {
  await riparti((d) => d.aggiungi({ catalogoId: 'pera' }, 'frigorifero', 2));
  const [[nome]] = await scorte();
  await modifica(nome); await tasto('Elimina').tap(); await chiuse(0);
  let d = await datiSalvati(p);
  assert.equal(d.prodotti.length, 0); assert.equal(d.lista.length, 0);
  await avviso().getByRole('button', { name: 'Annulla' }).tap();
  assert.equal((await scorte())[0][2], 2);
});

test('T49 LIS-8: in lista dal prodotto e dal catalogo, senza doppioni', async () => {
  await riparti((d) => d.aggiungi({ catalogoId: 'pera' }, 'frigorifero', 2));
  const [[nome]] = await scorte();
  await modifica(nome); await tasto('Metti in lista').tap();
  assert.match(await foglio().textContent(), /Già in lista/);
  await tasto('Chiudi').tap(); await chiuse(0);
  assert.equal((await scorte())[0][2], 2);
  await p.evaluate(`import('${hm.url}js/inserimento.js').then((m) => { m.apriAggiungi({ perLista: true }); })`);
  await pausa(300);
  for (const id of ['pera', 'shampoo', 'shampoo']) {
    await cercaTesto(CATALOGO.find((c) => c.id === id).nome); await tessera(id).tap(); await pausa(300); await piu(1);
    await tasto('Aggiungi alla lista').tap(); await chiuse(1);
  }
  const d = await datiSalvati(p);
  assert.deepEqual(d.lista.map((v) => v.quantita), [3, 4]);
  assert.equal(d.prodotti.find((x) => x.catalogoId === 'shampoo').quantita, 0);
  assert.equal(d.prodotti.find((x) => x.catalogoId === 'pera').quantita, 2);
});

test('T32 INS-1 LIS-1 LIS-10: aggiunto, consumato, comprato, torna al suo posto', async () => {
  await riparti();
  await apriCatalogo(); await cercaTesto('pera'); await tessera('pera').tap(); await pausa(300); await tasto('Aggiungi').tap(); await chiuse(1);
  await tasto('Chiudi').tap(); await chiuse(0);
  await p.evaluate(`import('${hm.url}js/dati.js').then((d) => { const id = d.leggi().prodotti[0].id; d.consuma(id, 1); d.modificaVoce(d.voceDi(id).id, { quantita: 3 }); d.segnaComprata(d.voceDi(id).id); })`);
  const [[, dove, quanti]] = await scorte();
  assert.deepEqual([dove, quanti], ['frigorifero', 3]); assert.equal((await datiSalvati(p)).lista.length, 0);
});

test('T55 T56 DES-8 DES-9: aree da 48 px, testi da 14 px, niente scorrimento orizzontale; tastiera aperta', async () => {
  await riparti(`(d) => d.aggiungi(${TORTA}, 'frigorifero', 1)`, { schermo: { width: 360, height: 640 } });
  const misura = async (nome) => {
    const r = await foglio().evaluate((f) => ({
      piccoli: [...f.querySelectorAll('button, label.opzione, input:not([type=radio]), select')].filter((e) => e.checkVisibility() && !e.closest('.avviso')).map((e) => [e.className, e.getBoundingClientRect()]).filter(([, b]) => b.width < 47.9 || b.height < 47.9).map(([c, b]) => `${c} ${b.width}x${b.height}`),
      testi: [...f.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.className),
      largo: f.scrollWidth > f.clientWidth,
    }));
    assert.deepEqual(r, { piccoli: [], testi: [], largo: false }, nome);
  };
  await apriCatalogo(); await misura('catalogo');
  await cercaTesto('mel'); await misura('ricerca');
  await tessera('mela-rossa').tap(); await pausa(300); await misura('quantità');
  await tasto('Chiudi').tap(); await chiuse(1);
  await foglio().getByRole('button', { name: 'Crea «mel»' }).tap(); await pausa(300); await misura('creazione');
  // La tastiera copre 300 px senza cambiare l'altezza della pagina
  const tastiera = (px) => p.evaluate((t) => { Object.defineProperty(visualViewport, 'height', { configurable: true, get: () => innerHeight - t }); visualViewport.dispatchEvent(new Event('resize')); }, px);
  await foglio().getByLabel('Nome').tap(); await tastiera(300); await pausa(100);
  const b = await tasto('Aggiungi').boundingBox(); const n = await foglio().getByLabel('Nome').boundingBox();
  assert.ok(b.y + b.height <= 340, 'Aggiungi sopra la tastiera'); assert.ok(n.y > 0 && n.y + n.height <= b.y, 'il nome si vede');
  await tastiera(0); await p.keyboard.press('Escape'); await chiuse(1);
  await p.keyboard.press('Escape'); await chiuse(0);
  await modifica('Torta'); await misura('modifica');
});

test('Nessun errore nella pagina', () => { assert.deepEqual(hm.errori, []); });
