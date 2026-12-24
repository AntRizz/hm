// Regole dei dati e dei testi condivisi, senza browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as d from '../app/js/dati.js';
import * as f from '../app/js/formato.js';
import { disponi } from '../app/js/disposizione.js';

function nuovo() {
  const m = new Map();
  const a = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  d.inizia(a); return a;
}
const mela = { catalogoId: 'mela-rossa' };
const PERSONALE = { nome: 'Torta di zia', ill: { forma: 'flacone', colore: 'azzurro', simbolo: 'fiore' } };
const essenza = () => ({ p: d.leggi().prodotti.filter((p) => p.quantita).map((p) => [p.nome, p.luogo, p.quantita, p.nota]).sort(), l: d.vociLista().map((v) => [v.prodotto.nome, v.prodotto.luogo, v.quantita, v.nota]) });

test('T7 T8 consumo fino a 0: una sola voce in lista, Annulla riporta tutto (LIS-1, LIS-7, LIS-12, CON-9)', () => {
  nuovo();
  const { id } = d.aggiungi(mela, 'frigorifero', 2);
  const r = d.consuma(id, 2);
  assert.equal(r.finito, true);
  assert.equal(d.prodottiDi('frigorifero').length, 0);
  assert.equal(d.vociLista().length, 1);
  assert.equal(d.annulla(r.token), true);
  assert.equal(d.prodotto(id).quantita, 2);
  assert.equal(d.vociLista().length, 0);
  assert.equal(d.annulla(r.token), false);
});
test('CON-7: non si consuma più del disponibile', () => { nuovo(); const { id } = d.aggiungi(mela, 'frigorifero', 2); assert.equal(d.consuma(id, 3).consumate, 2); });
test('INS-8: stesso prodotto nello stesso luogo si somma, in luoghi diversi no (decisione 16)', () => {
  nuovo(); d.aggiungi(mela, 'frigorifero', 2); assert.equal(d.aggiungi(mela, 'frigorifero', 3).unito, true); d.aggiungi(mela, 'dispensa', 1);
  assert.deepEqual(essenza().p.map((x) => x.slice(1, 3)), [['dispensa', 1], ['frigorifero', 5]]);
});
test('LIS-9 LIS-10 LIS-11: comprato torna al suo posto, la nota si ricorda', () => {
  nuovo(); const { id } = d.aggiungi({ catalogoId: 'ammorbidente' }, 'lavanderia', 1); d.consuma(id);
  const v = d.voceDi(id); d.modificaVoce(v.id, { quantita: 2, nota: 'da 1 litro' }); d.segnaComprata(v.id);
  assert.equal(d.prodotto(id).quantita, 2); assert.equal(d.vociLista().length, 0);
  d.consuma(id, 2); assert.equal(d.voceDi(id).nota, 'da 1 litro');
});
test('LIS-8 LIS-7: aggiunta a mano senza doppioni; la voce di un prodotto presente resta se ne aggiungo', () => {
  nuovo(); const { id } = d.aggiungi(mela, 'frigorifero', 1);
  assert.equal(d.aggiungiALista(id).giaInLista, false); assert.equal(d.aggiungiALista(id).giaInLista, true);
  d.aggiungi(mela, 'frigorifero', 1); assert.equal(d.vociLista().length, 1);
});
test('decisione 7: prodotto finito riaggiunto a mano, la voce sparisce', () => { nuovo(); const { id } = d.aggiungi(mela, 'frigorifero', 1); d.consuma(id); d.aggiungi(mela, 'frigorifero', 1); assert.equal(d.vociLista().length, 0); });
test('INS-9 INS-10: correzione, spostamento con unione, eliminazione senza lista', () => {
  nuovo(); const a = d.aggiungi(mela, 'frigorifero', 1).id; const b = d.aggiungi(mela, 'dispensa', 2).id;
  const r = d.modificaProdotto(b, { luogo: 'frigorifero' }); assert.equal(r.unito, true); assert.equal(r.id, a); assert.equal(d.prodotto(a).quantita, 3);
  d.eliminaProdotto(a); assert.equal(d.leggi().prodotti.length, 0); assert.equal(d.vociLista().length, 0);
});
test('T17 T18 T21 scorte e lista passano per testo, anche con prodotti personali (STR-4…7, STR-14)', () => {
  nuovo(); d.aggiungi(mela, 'frigorifero', 5); d.aggiungi(PERSONALE, 'dispensa', 2); const x = d.aggiungi({ catalogoId: 'shampoo' }, 'bagno', 1).id;
  d.consuma(x); d.modificaVoce(d.voceDi(x).id, { quantita: 3, nota: 'da 1 litro, “perché è finito”' });
  const prima = essenza(); const s = f.testoScorte(); const l = f.testoLista();
  assert.match(s, /Mela rossa: 5/); assert.match(l, /Shampoo: 3 \(da 1 litro/);
  nuovo(); d.importa(f.leggiTesto(s), 'unisci'); d.importa(f.leggiTesto(`Ciao!\n${l}\nInviato da…`), 'unisci');
  assert.deepEqual(essenza(), prima);
});
test('T13 copia di sicurezza completa (DAT-3)', () => {
  nuovo(); d.impostaCasa('Casa Blu'); const id = d.aggiungi(mela, 'frigorifero', 5).id; d.aggiungiALista(id, 4); d.modificaVoce(d.voceDi(id).id, { nota: 'bio' });
  const prima = essenza(); const c = f.testoCopia(); d.cancellaTutto(); assert.equal(d.ciSonoDati(), false);
  d.importa(f.leggiCopia(c), 'sostituisci'); assert.deepEqual(essenza(), prima); assert.equal(d.casa(), 'Casa Blu');
});
test('T14 T20 testi e file non validi rifiutati, dati intatti (STR-12, DAT-4)', () => {
  nuovo(); d.aggiungi(mela, 'frigorifero', 5); const prima = JSON.stringify(d.leggi()); const s = f.testoScorte();
  for (const t of ['', 'ciao', s.slice(0, -20), s.slice(0, s.length / 2), s.replace(/:([0-9a-f]{8}):/, ':00000000:'), s.replace('HM1:', 'HM2:')]) assert.throws(() => f.leggiTesto(t), f.ErroreFormato);
  for (const t of ['', '{}', 'x', '{"app":"HM","tipo":"copia"}', JSON.stringify({ app: 'HM', tipo: 'copia', formato: 1, dati: 1, prodotti: [{ id: 'x1', nome: 'a', luogo: 'soffitta', quantita: 1, nota: '' }], lista: [] })]) assert.throws(() => f.leggiCopia(t), f.ErroreFormato);
  assert.equal(JSON.stringify(d.leggi()), prima);
});
test('STR-11 decisione 9: unire somma quantità e tiene entrambe le note; sostituire cancella prima', () => {
  nuovo(); const id = d.aggiungi(mela, 'frigorifero', 5).id; d.aggiungiALista(id, 2); d.modificaVoce(d.voceDi(id).id, { nota: 'bio' });
  const l = f.testoLista(); const s = f.testoScorte();
  d.modificaVoce(d.voceDi(id).id, { nota: 'piccole' }); d.importa(f.leggiTesto(l), 'unisci');
  assert.deepEqual(essenza().l, [['Mela rossa', 'frigorifero', 4, 'piccole; bio']]);
  d.aggiungi({ catalogoId: 'pera' }, 'frigorifero', 1); d.importa(f.leggiTesto(s), 'sostituisci');
  assert.deepEqual(essenza().p.map((x) => [x[0], x[2]]), [['Mela rossa', 5]]); assert.equal(d.vociLista().length, 1);
});
test('DAT-1: i dati si ritrovano alla riapertura; se sono illeggibili si riparte e si conservano a parte', () => {
  const a = nuovo(); d.aggiungi(mela, 'frigorifero', 5); d.inizia(a); assert.equal(d.prodottiDi('frigorifero')[0].quantita, 5);
  a.setItem('hm.dati', '{rotto'); assert.equal(d.inizia(a).recuperato, false); assert.equal(a.getItem('hm.dati.illeggibili'), '{rotto');
});
test('SCR-1 SCR-11: 4 mensole anche da vuoto, 50 prodotti su 13 mensole', () => {
  assert.deepEqual(disponi('frigorifero', []).map((r) => r.zona), ['ripiano', 'ripiano', 'cassetto', 'congelatore']);
  const r = disponi('frigorifero', Array.from({ length: 50 }, () => ({ categoria: 'Latticini e uova' }))); assert.equal(r.length, 13); assert.equal(r.at(-1).prodotti.length, 2);
});
