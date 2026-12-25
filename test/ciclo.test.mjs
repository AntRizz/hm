// Ciclo completo fatto solo con tocchi sull'interfaccia, e casi limite tra un modulo e l'altro (T3-T11, T32, CON-9, DAT-1).
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { apriHM, centro, datiSalvati, dito, pausa, tocca } from './aiuto.mjs';

const ZONA = [180, 690]; // dentro il semicerchio a 360×740

/** Comandi dell'interfaccia: ogni tocco è un vero tocco del browser. */
async function mani(hm, p = hm.pagina) {
  const d = await dito(p);
  const m = {
    p, d,
    sopra: () => p.locator('dialog[open]').last(),
    premi: (nome, dove = p) => tocca(d, dove.getByRole('button', { name: nome, exact: typeof nome === 'string' }).last()),
    vai: (id) => tocca(d, p.locator(`.barra__voce[data-pannello=${id}]`)),
    posto: (nome) => p.locator(`.pannello:not([hidden]) .posto[aria-label^="${nome},"]`),
    voce: (nome) => p.locator('.voce:not(.voce--esce)').filter({ has: p.getByText(nome, { exact: true }) }),
    async chiusi() { await p.waitForFunction(() => !document.querySelector('dialog')); },
    async consumaTrascinando(nome) {
      const c = await centro(m.posto(nome));
      await d.giu(...c); await p.waitForSelector('.trascinato'); await d.muovi(...ZONA); await d.su();
      await p.waitForFunction(() => !document.querySelector('.trascinato, .consumo'));
    },
    /** Cerca nel catalogo, sceglie la quantità con "+", aggiunge e chiude. */
    async aggiungi(cerca, nome, quantita) {
      await m.premi(/^Aggiungi( prodotto)?$/);
      await tocca(d, p.getByLabel('Cerca un prodotto')); await p.keyboard.type(cerca);
      await tocca(d, p.locator('.trovati .tessera').filter({ has: p.getByText(nome, { exact: true }) }));
      for (let i = 1; i < quantita; i++) await m.premi('Quantità: uno in più', m.sopra());
      await m.premi(/^Aggiungi/, m.sopra());
      await p.waitForFunction(() => document.querySelectorAll('dialog[open]').length === 1);
      await m.premi('Chiudi', m.sopra()); await m.chiusi();
    },
    async prodotto(nome) { return (await datiSalvati(p)).prodotti.find((x) => x.nome === nome); },
    async inLista(nome) { const s = await datiSalvati(p); return s.lista.filter((v) => s.prodotti.find((x) => x.id === v.prodottoId).nome === nome); },
    dati: (codice) => p.evaluate(`import('${hm.url}js/dati.js').then(async (d) => { const { CATALOGO } = await import('${hm.url}js/catalogo.js'); ${codice} })`),
  };
  return m;
}
/** Apre HM, esegue la prova e controlla che la pagina non abbia dato errori. */
const prova = (nome, opzioni, f) => test(nome, async () => {
  const hm = await apriHM(opzioni);
  try { await f(await mani(hm), hm); assert.deepEqual(hm.errori, []); } finally { await hm.chiudi(); }
});

describe('ciclo e casi limite', { concurrency: 2 }, () => {
for (const { luogo, cerca, nome, nota, disegno } of [
  { luogo: 'frigorifero', cerca: 'mela', nome: 'Mela rossa', nota: 'da 1 kg', disegno: 'mela-rossa' },
  { luogo: 'lavanderia', cerca: 'ammor', nome: 'Ammorbidente', nota: 'da 1 litro', disegno: 'ammorbidente' },
]) {
  prova(`T32 T1-T11 ${nome}: aggiunto, consumato, finito, in lista, comprato, di nuovo al suo posto`, { primoAvvio: true }, async (m) => {
    const { p } = m;
    await m.premi('Salta'); await p.locator('.guida').getByRole('button', { name: 'Salta' }).click(); await m.chiusi(); // T1
    await m.vai(luogo);
    await m.aggiungi(cerca, nome, 5); // T2
    assert.match(await m.posto(nome).locator('img').getAttribute('src'), new RegExp(`/${disegno}\\.webp$`));
    const casella = await m.posto(nome).boundingBox();
    await m.consumaTrascinando(nome); // T3
    assert.equal((await m.prodotto(nome)).quantita, 4);
    await tocca(m.d, m.posto(nome)); await m.premi('Unità da consumare: uno in più'); await m.consumaTrascinando(nome); // T4
    assert.equal((await m.prodotto(nome)).quantita, 2);
    const c = await centro(m.posto(nome)); // T5
    await m.d.giu(...c); await p.waitForSelector('.trascinato'); await m.d.muovi(280, 300); await m.d.su();
    await p.waitForFunction(() => !document.querySelector('.trascinato'));
    assert.equal((await m.prodotto(nome)).quantita, 2);
    await tocca(m.d, m.posto(nome)); await m.premi('Unità da consumare: uno in più'); // T6
    assert.ok(await p.getByRole('button', { name: 'Unità da consumare: uno in più' }).isDisabled());
    await m.consumaTrascinando(nome); // T7
    assert.equal(await m.posto(nome).count(), 0); assert.equal((await m.inLista(nome)).length, 1);
    await m.premi('Annulla'); // T8
    assert.equal((await m.prodotto(nome)).quantita, 2); assert.equal((await m.inLista(nome)).length, 0);
    await m.consumaTrascinando(nome); await m.consumaTrascinando(nome); // T9: una alla volta
    await m.vai('lista');
    assert.equal(await m.voce(nome).count(), 1);
    await tocca(m.d, m.voce(nome).locator('.voce__apri')); // T10
    await m.premi('Quantità: uno in più', m.sopra());
    await tocca(m.d, p.getByLabel('Nota (facoltativa)')); await p.keyboard.type(nota);
    await m.premi('Fatto'); await m.chiusi();
    assert.equal(await m.voce(nome).locator('.voce__numero').innerText(), '2');
    assert.equal(await m.voce(nome).locator('.voce__nota').innerText(), nota);
    await tocca(m.d, m.voce(nome).locator('.voce__spunta')); // T11
    await p.getByText('Non manca niente').waitFor();
    assert.equal(await m.voce(nome).count(), 0);
    await m.vai(luogo);
    assert.equal(await m.posto(nome).getAttribute('aria-label'), `${nome}, 2`);
    assert.deepEqual(await m.posto(nome).boundingBox(), casella, 'stesso posto di prima');
    assert.match(await m.posto(nome).locator('img').getAttribute('src'), new RegExp(`/${disegno}\\.webp$`));
    assert.equal((await m.prodotto(nome)).nota, nota);
  });
}

const mele = (d) => { d.aggiungi({ catalogoId: 'mela-rossa' }, 'frigorifero', 3); d.aggiungi({ catalogoId: 'uova' }, 'frigorifero', 2); };

prova('CON-9: "Annulla" vale anche dopo il cambio di pannello', { dati: mele, pannello: 'frigorifero' }, async (m) => {
  await m.consumaTrascinando('Mela rossa'); await m.vai('dispensa'); await m.vai('lista'); await m.premi('Annulla');
  assert.equal((await m.prodotto('Mela rossa')).quantita, 3);
  await m.vai('frigorifero'); assert.equal(await m.posto('Mela rossa').getAttribute('aria-label'), 'Mela rossa, 3');
});

prova('CON-9: "Annulla" resta raggiungibile se apro un foglio subito dopo il consumo, e dopo averlo chiuso', { dati: mele, pannello: 'frigorifero' }, async (m) => {
  const { p } = m;
  const raggiungibile = () => p.locator('.avviso__azione').evaluate((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
  await m.consumaTrascinando('Mela rossa');
  await tocca(m.d, m.posto('Uova')); await m.premi('Modifica Uova');
  assert.ok(await raggiungibile(), 'sopra il foglio');
  await m.premi('Chiudi'); await m.chiusi();
  assert.ok(await raggiungibile(), 'dopo la chiusura');
  await m.premi('Annulla');
  assert.equal((await m.prodotto('Mela rossa')).quantita, 3);
});

prova('Doppio tocco: il foglio appena aperto resta aperto e non riceve il secondo colpo', { dati: mele, pannello: 'frigorifero' }, async (m, hm) => {
  const { p, d } = m;
  const doppio = async (loc, attesa) => { const c = await centro(loc); for (let i = 0; i < 2; i++) { await d.giu(...c); await d.su(); await pausa(attesa); } await pausa(500); };
  for (const attesa of [40, 120, 200]) {
    await doppio(p.getByRole('button', { name: 'Aggiungi prodotto' }), attesa);
    assert.equal(await p.locator('dialog[open]').count(), 1, `catalogo, ${attesa} ms`);
    await doppio(p.locator('.tessera').nth(1), attesa);
    assert.equal(await p.locator('dialog[open]').count(), 2, `quantità, ${attesa} ms`);
    await m.premi('Chiudi', m.sopra()); await pausa(300); await m.premi('Chiudi', m.sopra()); await m.chiusi();
  }
  // "Sostituisci" compare dove c'era "Continua": un doppio tocco non deve cancellare le scorte
  const testo = await p.evaluate(`import('${hm.url}js/formato.js').then((f) => f.testoScorte())`);
  await m.premi('Impostazioni'); await m.premi('Importa un testo Scorte o lista ricevute da altri');
  await p.getByLabel('Testo ricevuto').fill(testo); await pausa(300);
  await doppio(p.getByRole('button', { name: 'Continua' }), 120);
  assert.equal(await p.locator('dialog[open]').count(), 3);
  await m.premi('Unisci'); await m.chiusi();
  assert.equal((await m.prodotto('Mela rossa')).quantita, 6);
  // "Consuma" premuto due volte consuma una volta sola
  await tocca(d, m.posto('Uova'));
  await doppio(p.getByRole('button', { name: 'Consuma', exact: true }), 100);
  assert.equal((await m.prodotto('Uova')).quantita, 3);
});

prova('Doppio tocco su "Aggiungi" ed "Elimina": l’azione avviene una volta sola', { dati: mele, pannello: 'frigorifero' }, async (m) => {
  const { p, d } = m;
  const doppio = async (loc) => { await loc.waitFor(); await pausa(350); const c = await centro(loc); for (let i = 0; i < 2; i++) { await d.giu(...c); await d.su(); await pausa(80); } await pausa(400); };
  await m.premi('Aggiungi prodotto'); await tocca(d, p.locator('.tessera').filter({ has: p.getByText('Latte intero', { exact: true }) }));
  await doppio(m.sopra().getByRole('button', { name: 'Aggiungi', exact: true }));
  assert.equal((await m.prodotto('Latte intero')).quantita, 1);
  await m.premi('Chiudi'); await m.chiusi();
  await p.locator('.avviso').waitFor({ state: 'detached' });
  await tocca(d, m.posto('Uova')); await m.premi('Modifica Uova'); await doppio(p.getByRole('button', { name: 'Elimina' }));
  assert.equal(await m.prodotto('Uova'), undefined); assert.equal(await p.locator('dialog').count(), 0);
  assert.equal((await datiSalvati(p)).prodotti.length, 2);
});

prova('Un errore non impedisce "Annulla" sulle azioni successive (CON-9)', { dati: mele, pannello: 'frigorifero' }, async (m, hm) => {
  await m.p.evaluate(`import('${hm.url}js/ui.js').then((u) => u.avviso('File non valido', { errore: true, durata: 5000 }))`);
  await pausa(600); await m.consumaTrascinando('Mela rossa'); await m.premi('Annulla');
  assert.equal((await m.prodotto('Mela rossa')).quantita, 3);
});

prova('Due finestre: le modifiche dell’una arrivano all’altra, con un prodotto scelto, un foglio aperto e i dati cancellati', { dati: mele, pannello: 'frigorifero' }, async (m, hm) => {
  const altra = await hm.contesto.newPage(); altra.on('pageerror', (e) => hm.errori.push(String(e)));
  await altra.goto(hm.url); await altra.waitForSelector('.barra__voce[aria-current]');
  const b = await mani(hm, altra);
  await hm.pagina.bringToFront(); await tocca(m.d, m.posto('Mela rossa'));
  await m.premi('Unità da consumare: uno in più'); await m.premi('Unità da consumare: uno in più');
  await b.dati(`d.consuma(d.giaPresente('Mela rossa', 'frigorifero').id, 2)`); await pausa(100);
  assert.equal(await m.p.locator('.striscia:visible .contatore').count(), 0, 'ne resta 1: niente contatore');
  await m.premi('Consuma'); assert.equal((await b.prodotto('Mela rossa')).quantita, 0);
  await tocca(m.d, m.posto('Uova')); await m.premi('Modifica Uova');
  await b.dati('d.cancellaTutto()'); await m.chiusi();
  assert.equal(await m.p.getByRole('heading', { name: 'Il frigorifero è vuoto' }).isVisible(), true);
  await m.aggiungi('mela', 'Mela verde', 1);
  assert.equal(await b.posto('Mela verde').count(), 1, 'arriva anche nell’altra finestra');
});

prova('AVV-2: due finestre al primo avvio, il nome scritto in una non viene perso chiudendo l’altra', { primoAvvio: true }, async (m, hm) => {
  const altra = await hm.contesto.newPage(); await altra.goto(hm.url);
  const b = await mani(hm, altra); await altra.getByLabel('Nome della casa').waitFor();
  await hm.pagina.bringToFront(); await tocca(m.d, m.p.getByLabel('Nome della casa')); await m.p.keyboard.type('Casa Blu'); await m.premi('Salva');
  for (const x of [m.p, altra]) { await x.bringToFront(); await x.locator('.guida').getByRole('button', { name: 'Salta' }).click(); }
  await m.chiusi(); await b.chiusi();
  assert.equal((await datiSalvati(altra)).casa, 'Casa Blu'); assert.equal(await altra.locator('.testata__casa').innerText(), 'Casa Blu');
});

prova('Cancellare tutto o importare con un prodotto scelto e mensole lontane: si torna a uno stato pulito', { pannello: 'dispensa', dati: `async (d) => { const { CATALOGO } = await import(document.baseURI + 'js/catalogo.js'); CATALOGO.filter((c) => c.luogo === 'dispensa').forEach((c) => d.aggiungi({ catalogoId: c.id }, 'dispensa', 2)); }` }, async (m) => {
  const { p } = m;
  await p.keyboard.press('End'); await pausa(1500);
  await tocca(m.d, p.locator('.pannello:not([hidden]) .posto[data-id]').last());
  await m.premi('Impostazioni');
  assert.equal(await p.locator('.posto--scelto').count(), 0, 'la selezione si chiude');
  await m.premi('Cancella tutti i dati'); await m.premi('Cancella tutto'); await m.chiusi();
  assert.ok(await p.getByRole('heading', { name: 'La dispensa è vuota' }).isVisible());
  assert.match(await p.locator('.pannello:not([hidden]) .nastro').getAttribute('style'), /translate3d\(0(px)?, 0(px)?, 0(px)?\)/);
  await tocca(m.d, p.getByText('Tutti i dati sono stati cancellati')); // un tocco sull'avviso libera il pulsante
  await m.aggiungi('spagh', 'Spaghetti', 1);
  assert.equal(await p.locator('.pannello:not([hidden]) .posto[data-id]').count(), 1);
});

prova('Tasto Indietro: chiude un foglio alla volta, poi la selezione resta gestibile', { dati: mele, pannello: 'frigorifero' }, async (m) => {
  const { p } = m;
  await m.premi('Aggiungi prodotto'); await tocca(m.d, p.locator('.tessera').first()); await pausa(350);
  // Sul telefono Indietro arriva al foglio come richiesta di chiusura, la stessa di Esc
  await p.keyboard.press('Escape'); await pausa(350); assert.equal(await p.locator('dialog[open]').count(), 1);
  await p.keyboard.press('Escape'); await m.chiusi();
  await tocca(m.d, m.posto('Uova')); await p.keyboard.press('Escape');
  assert.equal(await p.locator('.posto--scelto').count(), 0);
});

prova('600 prodotti: si scorre fino in fondo, si consuma e si compra', { pannello: 'lavanderia', dati: `async (d) => { const { CATALOGO } = await import(document.baseURI + 'js/catalogo.js'); d.importa({ tipo: 'copia', casa: '', lista: CATALOGO.map((c, i) => ({ prodotto: i, quantita: 2, nota: '' })), prodotti: CATALOGO.map((c) => ({ catalogoId: c.id, nome: c.nome, luogo: c.luogo, categoria: c.categoria, quantita: 1, nota: '' })) }, 'sostituisci'); }` }, async (m) => {
  const { p } = m;
  await p.keyboard.press('End'); await pausa(2200);
  const ultimo = p.locator('.pannello:not([hidden]) .posto[data-id]').last(); const nome = (await ultimo.getAttribute('aria-label')).replace(/, 1$/, '');
  await m.consumaTrascinando(nome);
  assert.equal((await m.prodotto(nome)).quantita, 0);
  await m.vai('lista'); assert.equal(await p.locator('.voce').count(), 600);
  await tocca(m.d, m.voce(nome).locator('.voce__spunta')); await pausa(100);
  assert.equal((await m.prodotto(nome)).quantita, 2);
  assert.equal((await datiSalvati(p)).lista.length, 599);
});
});
