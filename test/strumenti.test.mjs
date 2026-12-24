// Strumenti nel browser: PDF, condivisione, importazione, copia di sicurezza, impostazioni (STR, DAT-3, DAT-4).
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TABLET, apriHM, datiSalvati, pausa } from './aiuto.mjs';
import { creaPdf, inWinAnsi } from '../app/js/pdf.js';

const temp = mkdtempSync(join(tmpdir(), 'hm-strumenti-'));
const FOTO = process.env.HM_FOTO; // cartella dove lasciare gli screenshot da guardare
const APPUNTI = { permissions: ['clipboard-read', 'clipboard-write'] };
let A; let B;
before(async () => { [A, B] = await Promise.all([apriHM({ contesto: APPUNTI }), apriHM({ contesto: APPUNTI })]); });
after(async () => { await Promise.all([A?.chiudi(), B?.chiudi()]); rmSync(temp, { recursive: true, force: true }); });

/** Riparte da dati nuovi. f riceve il modulo dati.js; niente = app vuota. */
async function prepara(hm, f = () => {}) {
  await hm.pagina.evaluate(`(async () => { const d = await import('${hm.url}js/dati.js'); d.cancellaTutto(); await (${f})(d); })()`);
  await hm.pagina.reload();
  await hm.pagina.waitForSelector('.barra__voce[aria-current]');
}
const conDati = (d) => {
  d.impostaCasa('Casa di Nonnà');
  d.aggiungi({ catalogoId: 'mela-rossa' }, 'frigorifero', 5);
  d.aggiungi({ catalogoId: 'spaghetti' }, 'dispensa', 12);
  d.aggiungi({ nome: 'Tè “dell’orto” 😀 茶', categoria: 'Bevande', ill: { forma: 'flacone', colore: 'azzurro', simbolo: 'fiore' } }, 'dispensa', 3);
  const s = d.aggiungi({ catalogoId: 'shampoo' }, 'bagno', 1).id;
  d.aggiungi({ catalogoId: 'ammorbidente' }, 'lavanderia', 2);
  d.consuma(s, 1); d.modificaVoce(d.voceDi(s).id, { quantita: 3, nota: 'da 1 litro, perché è finito' });
  d.aggiungi({ catalogoId: 'dentifricio' }, 'bagno', 4);
};
const altriDati = (d) => {
  d.aggiungi({ catalogoId: 'mela-rossa' }, 'frigorifero', 1); d.aggiungi({ catalogoId: 'pera' }, 'frigorifero', 2);
  const p = d.aggiungi({ catalogoId: 'spaghetti' }, 'dispensa', 1).id; d.aggiungiALista(p, 7);
};
const essenza = async (hm) => {
  const s = await datiSalvati(hm.pagina);
  const ill = (p) => (p.ill ? Object.values(p.ill).join() : '');
  return {
    prodotti: s.prodotti.filter((p) => p.quantita).map((p) => [p.nome, p.luogo, p.quantita, p.nota, p.categoria, ill(p)].join('|')).sort(),
    lista: s.lista.map((v) => { const p = s.prodotti.find((x) => x.id === v.prodottoId); return [p.nome, p.luogo, v.quantita, v.nota].join('|'); }).sort(),
  };
};
const impostazioni = async (p) => { await p.getByRole('button', { name: 'Impostazioni', exact: true }).click(); await p.locator('.foglio--impostazioni').waitFor(); };
const premi = (p, nome) => p.locator('dialog[open]').last().getByRole('button', { name: nome }).click();
const sicuro = (p) => p.locator('dialog[open]').last();
const nessunFoglio = (p) => p.waitForFunction(() => !document.querySelector('dialog'));
const testoDi = (hm, funzione) => hm.pagina.evaluate(`import('${hm.url}js/formato.js').then((f) => f.${funzione}())`);
async function incolla(hm, testo) {
  await impostazioni(hm.pagina); await premi(hm.pagina, /Importa un testo/);
  await hm.pagina.getByLabel('Testo ricevuto').fill(testo); await premi(hm.pagina, 'Continua');
  await pausa(320); // "Importa" compare dov'era "Continua": un colpo subito dopo, nello stesso punto, è un doppio tocco e viene ignorato
}
async function scaricato(p, azione) { const [d] = await Promise.all([p.waitForEvent('download'), azione()]); const via = join(temp, d.suggestedFilename()); await d.saveAs(via); return via; }
async function ricarica(hm, nome, contenuto) {
  const [scelta] = await Promise.all([hm.pagina.waitForEvent('filechooser'), premi(hm.pagina, /Ripristina una copia/)]);
  const via = join(temp, nome); writeFileSync(via, contenuto); await scelta.setFiles(via);
}
async function foto(hm, nome) { if (FOTO) { await pausa(350); await hm.pagina.screenshot({ path: join(FOTO, `${nome}.png`) }); } }

const haPdftotext = !spawnSync('pdftotext', ['-v']).error;
/** Testo del PDF: con pdftotext se c'è, altrimenti dalle istruzioni di scrittura del nostro generatore. */
function leggiPdf(via) {
  if (haPdftotext) return spawnSync('pdftotext', ['-raw', via, '-'], { encoding: 'utf8' }).stdout;
  const cp1252 = new TextDecoder('windows-1252').decode(readFileSync(via));
  return [...cp1252.matchAll(/([\d.]+) Td \((.*)\) Tj/g)].reduce((t, [, y, s]) => ({ y, s: `${t.s}${y === t.y ? ' ' : '\n'}${s.replace(/\\(.)/g, '$1')}` }), { y: '', s: '' }).s;
}

test('T16 T68 STR-1 STR-2 STR-3: PDF con ogni prodotto, quantità e luogo; la lista solo se spuntata', async () => {
  const p = A.pagina;
  await prepara(A, conDati);
  await impostazioni(p);
  assert.equal(await p.getByRole('heading', { name: 'Strumenti' }).count(), 1);
  await foto(A, 'impostazioni');
  await premi(p, 'Esporta PDF');
  const caselle = sicuro(p).getByRole('checkbox');
  await caselle.first().waitFor();
  assert.deepEqual(await caselle.evaluateAll((c) => c.map((x) => x.checked)), [true, true, true, true, false]);
  await foto(A, 'pdf');
  const via = await scaricato(p, () => premi(p, 'Scarica'));
  assert.match(via, /HM-scorte-\d{4}-\d\d-\d\d\.pdf$/);
  const t = leggiPdf(via);
  const oggi = new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
  for (const x of ['Casa di Nonnà', 'Scorte di casa', oggi, 'Pagina 1 di 1']) assert.ok(t.includes(x), `manca ${x}`);
  const pezzi = ['Frigorifero', 'Dispensa', 'Bagno', 'Lavanderia'].map((l) => t.split(`\n${l}\n`)[1]?.split(/\n(?:Frigorifero|Dispensa|Bagno|Lavanderia)\n/)[0] ?? '');
  assert.match(pezzi[0], /Mela rossa 5/); assert.match(pezzi[1], /Spaghetti 12/); assert.match(pezzi[1], /Tè “dell’orto” \? 3/);
  assert.match(pezzi[2], /Dentifricio 4/); assert.match(pezzi[3], /Ammorbidente 2/);
  assert.ok(!t.includes('Shampoo') && !t.includes('Lista della spesa'));
  await caselle.nth(4).check(); await caselle.nth(0).uncheck();
  const conLista = leggiPdf(await scaricato(p, () => premi(p, 'Scarica')));
  assert.match(conLista, /Lista della spesa/); assert.match(conLista, /Shampoo 3\nda 1 litro, perché è finito/); assert.ok(!conLista.includes('Mela rossa'));
  for (const i of [1, 2, 3, 4]) await caselle.nth(i).uncheck();
  assert.ok(await sicuro(p).getByRole('button', { name: 'Scarica' }).isDisabled());
});

test('T16 STR-2: 600 prodotti con nomi lunghi su più pagine, nessuno perso', async (t) => {
  const { CATALOGO } = await import('../app/js/catalogo.js'); const { LUOGHI } = await import('../app/js/luoghi.js');
  const sezioni = LUOGHI.map((l) => ({ titolo: l.nome, vuota: '', gruppi: l.categorie.map((c) => ({ nome: c, righe: CATALOGO.filter((x) => x.categoria === c && x.luogo === l.id).map((x, i) => ({ nome: x.nome, quantita: i + 1 })) })) }));
  sezioni.push({ titolo: 'Lista della spesa', vuota: '', gruppi: [{ nome: 'Dispensa', righe: [{ nome: 'Ø'.repeat(60), quantita: 999, nota: 'nota (con) \\ € '.repeat(12) }] }] });
  const byte = creaPdf({ titolo: 'Scorte di casa', data: '1 gennaio 2027', sezioni });
  const via = join(temp, 'grande.pdf'); writeFileSync(via, byte);
  const testo = leggiPdf(via).split('\n');
  for (const s of sezioni.slice(0, 4)) for (const g of s.gruppi) for (const r of g.righe) assert.ok(testo.includes(`${r.nome} ${r.quantita}`), `manca ${r.nome}`);
  assert.equal(testo.join('').split('Ø').length - 1, 60);
  // Struttura del file: ogni oggetto sta dove dice l'indice.
  const grezzo = new TextDecoder('latin1').decode(byte);
  const inizio = Number(/startxref\n(\d+)/.exec(grezzo)[1]);
  assert.ok(grezzo.slice(inizio).startsWith('xref'));
  [...grezzo.slice(inizio).matchAll(/^(\d{10}) 00000 n/gm)].forEach((m, i) => assert.ok(grezzo.slice(Number(m[1])).startsWith(`${i + 1} 0 obj`)));
  if (!haPdftotext) t.diagnostic('pdftotext assente: letto senza controllo esterno');
  else assert.equal(spawnSync('pdftotext', [via, '-'], { encoding: 'utf8' }).stderr, '');
});
test('STR-3: caratteri fuori dal carattere del PDF sostituiti in modo pulito', () => {
  const leggibile = (x) => new TextDecoder('windows-1252').decode(Uint8Array.from(inWinAnsi(x), (c) => c.charCodeAt(0)));
  assert.equal(leggibile('Caffè e perché, l’olio “buono” – 5 €'), 'Caffè e perché, l’olio “buono” – 5 €');
  assert.equal(leggibile('Ćevapčići 😀 di Łódź'), 'Cevapcici di Lódz');
  assert.equal(leggibile('Кефир 2'), '? 2'); assert.equal(leggibile('茶'), 'Nome non stampabile'); assert.equal(leggibile('😀'), 'Nome non stampabile');
});

test('T17 T51 STR-4 STR-5 STR-8 STR-14: A copia o invia le scorte, B vuota le ricrea uguali', async () => {
  const p = A.pagina;
  await prepara(A, conDati); await prepara(B);
  await impostazioni(p); await premi(p, 'Condividi le scorte');
  assert.equal(await sicuro(p).getByRole('button', { name: 'Invia' }).count(), 0, 'senza menu del telefono resta solo Copia');
  await premi(p, 'Copia'); await p.getByText('Testo copiato').waitFor();
  const testo = await p.evaluate(() => navigator.clipboard.readText());
  assert.match(testo, /Mela rossa: 5/); assert.match(testo, /HM1:S:/);
  // Senza appunti: ripiego
  await p.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('negato')); window.eventi = 0; document.addEventListener('copy', () => { window.eventi++; window.scelto = document.activeElement.value; }); });
  await premi(p, 'Copia'); await p.waitForFunction(() => window.eventi === 1);
  assert.equal(await p.evaluate(() => window.scelto), testo);
  await premi(p, 'Chiudi'); await pausa(250);
  // Con il menu del telefono
  await p.evaluate(() => { navigator.share = async (d) => { window.inviato = d; if (window.annulla) throw new DOMException('', 'AbortError'); }; });
  await premi(p, 'Condividi le scorte'); await foto(A, 'condividi');
  await premi(p, 'Invia');
  assert.equal(await p.evaluate(() => window.inviato.text), testo);
  await p.evaluate(() => { window.annulla = true; }); await premi(p, 'Invia'); await pausa(100);
  assert.equal(await p.locator('.avviso--errore').count(), 0, 'annullare non è un errore');

  await incolla(B, `Ecco!\n${testo}\nciao`);
  await B.pagina.getByText('5 prodotti', { exact: true }).waitFor();
  assert.deepEqual(await sicuro(B.pagina).locator('li').allInnerTexts().then((x) => x.map((s) => s.replace(/\s+/g, ' '))), ['Frigorifero 1', 'Dispensa 2', 'Bagno 1', 'Lavanderia 1']);
  assert.equal(await sicuro(B.pagina).getByRole('button', { name: 'Unisci' }).count(), 0);
  assert.equal(await sicuro(B.pagina).locator('.foglio__corpo').evaluate((e) => [...e.childNodes].filter((n) => n.nodeType === 3).length), 0);
  await foto(B, 'anteprima-vuota');
  await premi(B.pagina, 'Importa'); await nessunFoglio(B.pagina);
  assert.deepEqual((await essenza(B)).prodotti, (await essenza(A)).prodotti);
  await B.pagina.getByRole('button', { name: 'Annulla' }).click();
  assert.equal((await datiSalvati(B.pagina)).prodotti.length, 0);
});

test('T18 T21 STR-6 STR-7: la lista passa con quantità e note, poi le due copie sono indipendenti', async () => {
  await prepara(A, conDati); await prepara(B);
  await A.pagina.evaluate(`import('${A.url}js/strumenti.js').then((s) => s.condividiLista())`);
  await premi(A.pagina, 'Copia'); await A.pagina.getByText('Testo copiato').waitFor();
  const testo = await A.pagina.evaluate(() => navigator.clipboard.readText());
  assert.match(testo, /Shampoo: 3 \(da 1 litro/);
  await incolla(B, testo); await premi(B.pagina, 'Importa'); await nessunFoglio(B.pagina);
  const lista = (await essenza(B)).lista;
  assert.deepEqual(lista, ['Shampoo|bagno|3|da 1 litro, perché è finito']); assert.deepEqual(lista, (await essenza(A)).lista);
  await A.pagina.evaluate(`import('${A.url}js/dati.js').then((d) => d.togliDallaLista(d.vociLista()[0].id))`);
  assert.equal((await essenza(A)).lista.length, 0); assert.deepEqual((await essenza(B)).lista, lista);
  await A.pagina.reload(); await A.pagina.waitForSelector('.barra__voce[aria-current]');
  await A.pagina.evaluate(`import('${A.url}js/strumenti.js').then((s) => s.condividiLista())`);
  await A.pagina.getByText(/La lista è vuota/).waitFor();
});

test('T19 T52 STR-9 STR-10 STR-11: con dati presenti chiede ogni volta se unire o sostituire', async () => {
  await prepara(A, conDati);
  const scorte = await testoDi(A, 'testoScorte'); const lista = await testoDi(A, 'testoLista');
  await prepara(B, altriDati);
  const prima = await essenza(B);
  await incolla(B, scorte); await B.pagina.getByText('Hai già 3 prodotti in casa.').waitFor(); await foto(B, 'anteprima');
  assert.deepEqual(await essenza(B), prima, 'l’anteprima non cambia i dati');
  await sicuro(B.pagina).getByRole('button', { name: 'Unisci' }).dblclick(); await nessunFoglio(B.pagina);
  const unite = (await essenza(B)).prodotti.map((x) => x.split('|').slice(0, 3).join('|'));
  for (const x of ['Mela rossa|frigorifero|6', 'Pera|frigorifero|2', 'Spaghetti|dispensa|13']) assert.ok(unite.includes(x), x);
  assert.deepEqual((await essenza(B)).lista, prima.lista);
  await incolla(B, scorte); await premi(B.pagina, 'Sostituisci'); await nessunFoglio(B.pagina);
  assert.deepEqual((await essenza(B)).prodotti, (await essenza(A)).prodotti);
  await incolla(B, lista); await B.pagina.getByRole('heading', { name: 'Importa la lista' }).waitFor(); await B.pagina.getByText('La tua lista ha già 1 voce.').waitFor();
  await premi(B.pagina, 'Sostituisci'); await nessunFoglio(B.pagina);
  assert.deepEqual((await essenza(B)).lista, (await essenza(A)).lista);
});

test('T20 T53 STR-12 STR-13: testo tagliato, estraneo o di versione futura rifiutato con il motivo', async () => {
  await prepara(A, conDati); const testo = await testoDi(A, 'testoScorte');
  await prepara(B, altriDati); const prima = await datiSalvati(B.pagina); const p = B.pagina;
  await incolla(B, testo.slice(0, -40)); await p.locator('.campo--errore').getByText(/incompleto/).waitFor(); await foto(B, 'errore');
  for (const [t, motivo] of [[testo.slice(0, testo.length / 3), /codice di HM|incompleto/], ['', /Incolla prima/], ['ciao', /codice di HM/], [testo.replace('HM1:', 'HM2:'), /Aggiorna l’app/]]) {
    await p.getByLabel('Testo ricevuto').fill(t); await premi(p, 'Continua'); await p.locator('.campo--errore').getByText(motivo).waitFor();
  }
  assert.deepEqual(await datiSalvati(p), prima);
  await p.evaluate((t) => navigator.clipboard.writeText(t), testo); await premi(p, 'Incolla');
  await p.waitForFunction((t) => document.querySelector('textarea').value === t, testo);
  assert.equal(await p.locator('.campo--errore').count(), 0);
});

test('T13 T14 T68 DAT-3 DAT-4: copia, cancellazione, ripristino completo; file non validi rifiutati', async () => {
  const p = A.pagina;
  await prepara(A, conDati); const prima = await essenza(A);
  await impostazioni(p);
  const via = await scaricato(p, () => premi(p, /Salva una copia/));
  assert.match(via, /HM-copia-\d{4}-\d\d-\d\d\.json$/);
  const testo = readFileSync(via, 'utf8'); const salvati = await datiSalvati(p);
  for (const [nome, contenuto, motivo] of [['foto.json', 'non è json', /non è una copia/], ['meta.json', testo.slice(0, testo.length / 2), /non è una copia/], ['strano.json', testo.replace('"bagno"', '"soffitta"'), /danneggiato/], ['enorme.json', ' '.repeat(5 * 1024 * 1024 + 1), /troppo grande/]]) {
    await ricarica(A, nome, contenuto); await p.locator('.avviso--errore').getByText(motivo).waitFor();
  }
  assert.deepEqual(await datiSalvati(p), salvati);
  await ricarica(A, 'copia.json', testo); await p.getByText('In HM ci sono già dei dati.').waitFor(); await premi(p, 'Chiudi'); await pausa(250);
  await premi(p, /Cancella tutti i dati/); await foto(A, 'cancella'); await premi(p, 'Non cancellare'); await pausa(250);
  assert.deepEqual(await essenza(A), prima);
  await premi(p, /Cancella tutti i dati/); await premi(p, 'Cancella tutto'); await nessunFoglio(p);
  assert.equal((await datiSalvati(p)).prodotti.length, 0); assert.ok(await p.locator('.testata__casa').isHidden());
  await impostazioni(p);
  for (const n of ['Esporta PDF', 'Condividi le scorte', /Salva una copia/, /Cancella tutti/]) assert.ok(await sicuro(p).getByRole('button', { name: n }).isDisabled());
  await ricarica(A, 'copia.json', testo); await premi(p, 'Importa'); await nessunFoglio(p);
  assert.deepEqual(await essenza(A), prima); assert.equal((await datiSalvati(p)).casa, 'Casa di Nonnà');
});

test('T68 decisione 15: il nome della casa si cambia e si toglie', async () => {
  const p = A.pagina; await prepara(A, conDati); await impostazioni(p);
  await premi(p, /Cambia nome/); await p.getByLabel('Nome della casa', { exact: true }).last().fill('Casa Blu'); await foto(A, 'nome'); await p.keyboard.press('Enter'); await pausa(250);
  assert.equal(await p.locator('.testata__casa').textContent(), 'Casa Blu');
  await premi(p, /Cambia nome.*Casa Blu/); await sicuro(p).locator('input').fill(''); await premi(p, 'Salva'); await pausa(250);
  assert.ok(await p.locator('.testata__casa').isHidden());
});

test('STR-2 DAT-3 iPhone: file passati al menu di condivisione; se rifiutato si scaricano', async () => {
  const hm = await apriHM({ dati: conDati, contesto: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' } });
  try {
    const p = hm.pagina;
    await p.evaluate(() => { navigator.canShare = () => true; navigator.share = async (d) => { window.file = d.files[0].name; if (window.errore) throw new DOMException('', window.errore); }; });
    await impostazioni(p); await premi(p, /Salva una copia/); await p.waitForFunction(() => /^HM-copia/.test(window.file));
    await premi(p, 'Esporta PDF'); await sicuro(p).getByRole('checkbox').first().waitFor();
    assert.equal(await sicuro(p).getByRole('button', { name: 'Scarica' }).count(), 0);
    await premi(p, 'Condividi'); await p.waitForFunction(() => /^HM-scorte.*pdf$/.test(window.file));
    await p.evaluate(() => { window.errore = 'NotAllowedError'; });
    assert.match(await scaricato(p, () => premi(p, 'Condividi')), /pdf$/);
    assert.deepEqual(hm.errori, []);
  } finally { await hm.chiudi(); }
});

test('T55 T56 DES-8 DES-9 QUA-2 QUA-3: fogli a 360x640 e su tablet, aree ≥ 48 px e testi ≥ 14 px', async () => {
  const p = A.pagina; await prepara(A, conDati);
  const testo = await testoDi(A, 'testoScorte');
  for (const [nome, schermo] of [['360', { width: 360, height: 640 }], ['tablet', TABLET]]) {
    await p.setViewportSize(schermo);
    const controlla = async (foglio) => {
      await pausa(300); await foto(A, `${foglio}-${nome}`);
      const guai = await sicuro(p).evaluate((d) => {
        const g = [];
        if (d.scrollWidth > d.clientWidth || d.getBoundingClientRect().right > innerWidth) g.push('largo');
        for (const e of d.querySelectorAll('button, label.riga, input:not([type=checkbox]):not([hidden]), textarea')) { const r = e.getBoundingClientRect(); if (r.width < 47.9 || r.height < 47.9) g.push(`${e.textContent} ${r.width}x${r.height}`); }
        for (const e of d.querySelectorAll('*')) if ([...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14) g.push(`testo piccolo: ${e.textContent}`);
        return g;
      });
      assert.deepEqual(guai, [], `${foglio} ${nome}`);
    };
    await impostazioni(p); await controlla('f-impostazioni');
    for (const [voce, foglio] of [[/Cambia nome/, 'f-nome'], ['Esporta PDF', 'f-pdf'], ['Condividi le scorte', 'f-condividi'], [/Cancella tutti/, 'f-cancella'], [/Importa un testo/, 'f-importa']]) {
      await premi(p, voce); await pausa(100); await controlla(foglio);
      if (foglio !== 'f-importa') { await premi(p, 'Chiudi'); await pausa(300); }
    }
    await p.getByLabel('Testo ricevuto').fill(testo); await premi(p, 'Continua'); await controlla('f-anteprima');
    await p.reload(); await p.waitForSelector('.barra__voce[aria-current]');
  }
});
test('DAT-5: nessun errore nella pagina', () => { assert.deepEqual([...A.errori, ...B.errori], []); });
