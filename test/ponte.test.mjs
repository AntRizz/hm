// Ponte tra HM e Android (android/ponte.js), con un finto lato Android. L'APK vero va provato su un telefono.
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { apriHM } from './aiuto.mjs';

let cartella; let hm; let p;
before(async () => {
  cartella = await mkdtemp(join(tmpdir(), 'hm-ponte-'));
  await cp('app', cartella, { recursive: true });
  const finto = `globalThis.chiamate = []; globalThis.PonteAndroid = Object.fromEntries(['condividiTesto','condividiFile','salva','copia','incolla'].map((n) => [n, (...a) => { chiamate.push([n, ...a]); return n === 'incolla' ? 'testo dagli appunti' : !globalThis.rifiuta; }]));\n`;
  await writeFile(join(cartella, 'ponte.js'), finto + await readFile('android/ponte.js', 'utf8'));
  const pagina = await readFile(join(cartella, 'index.html'), 'utf8');
  await writeFile(join(cartella, 'index.html'), pagina.replace('<script type="module"', '<script src="ponte.js"></script>\n<script type="module"'));
  hm = await apriHM({ cartella, dati: (d) => { d.aggiungi({ catalogoId: 'mela-rossa' }, 'frigorifero', 5); } });
  p = hm.pagina;
});
after(async () => { await hm?.chiudi(); await rm(cartella, { recursive: true, force: true }); });

const ultima = () => p.evaluate(() => chiamate.at(-1));
const impostazioni = () => p.getByRole('button', { name: 'Impostazioni' }).click();
const indietro = () => p.evaluate(() => ponteHM.indietro());
const nessunFoglio = () => p.waitForFunction(() => !document.querySelector('dialog[open]'));

test('Indietro chiude un foglio alla volta, poi lascia uscire', async () => {
  await impostazioni();
  await p.getByRole('button', { name: 'Importa un testo' }).click();
  assert.equal(await indietro(), true);
  await p.waitForFunction(() => document.querySelectorAll('dialog[open]').length === 1);
  assert.equal(await indietro(), true);
  await nessunFoglio();
  assert.equal(await indietro(), false);
});
test('La copia di sicurezza va in Download, intera; se non riesce lo dice', async () => {
  await impostazioni();
  await p.getByRole('button', { name: 'Salva una copia' }).click();
  await p.waitForFunction(() => chiamate.at(-1)?.[0] === 'salva');
  const [, nome, contenuto] = await ultima();
  assert.match(nome, /^HM-copia-.*\.json$/);
  assert.match(Buffer.from(contenuto, 'base64').toString('utf8'), /mela-rossa/);
  await p.evaluate(() => { globalThis.rifiuta = true; });
  await p.getByRole('button', { name: 'Salva una copia' }).click();
  await p.getByText('Non riesco a salvare il file.').waitFor();
  await p.evaluate(() => { globalThis.rifiuta = false; });
  await indietro(); await nessunFoglio();
});
test('PDF: Condividi e Scarica consegnano un PDF', async () => {
  await impostazioni();
  await p.getByRole('button', { name: 'Esporta PDF' }).click();
  for (const [pulsante, metodo] of [['Condividi', 'condividiFile'], ['Scarica', 'salva']]) {
    await p.locator('dialog').last().getByRole('button', { name: pulsante, exact: true }).click();
    await p.waitForFunction((m) => chiamate.at(-1)?.[0] === m, metodo);
    const [, nome, contenuto] = await ultima();
    assert.match(nome, /\.pdf$/);
    assert.equal(Buffer.from(contenuto, 'base64').subarray(0, 5).toString(), '%PDF-');
  }
  await indietro(); await p.waitForFunction(() => document.querySelectorAll('dialog[open]').length === 1);
  await indietro(); await nessunFoglio();
});
test('Testo: Invia, Copia e Incolla passano da Android', async () => {
  await impostazioni();
  await p.getByRole('button', { name: 'Condividi le scorte' }).click();
  for (const [pulsante, metodo] of [['Invia', 'condividiTesto'], ['Copia', 'copia']]) {
    await p.getByRole('button', { name: pulsante, exact: true }).click();
    await p.waitForFunction((m) => chiamate.at(-1)?.[0] === m, metodo);
    assert.match((await ultima())[1], /Mela/i);
  }
  await indietro(); await p.waitForFunction(() => document.querySelectorAll('dialog[open]').length === 1);
  await p.getByRole('button', { name: 'Importa un testo' }).click();
  await p.getByRole('button', { name: 'Incolla' }).click();
  await p.waitForFunction(() => document.querySelector('textarea')?.value === 'testo dagli appunti');
  // Tastiera: il foglio si alza della parte coperta e torna giù
  await p.evaluate(() => ponteHM.tastiera(300));
  const foglio = p.locator('dialog').last();
  assert.equal(await foglio.evaluate((d) => d.classList.contains('foglio--tastiera') && Math.round(innerHeight - d.getBoundingClientRect().bottom)), 300);
  await p.evaluate(() => ponteHM.tastiera(0));
  assert.equal(await foglio.evaluate((d) => d.classList.contains('foglio--tastiera')), false);
  assert.deepEqual(hm.errori, []);
});
