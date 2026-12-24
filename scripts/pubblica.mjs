// Prepara la versione da pubblicare: node scripts/pubblica.mjs [destinazione]
// Copia app/ e scrive in sw.js l'elenco dei file con la loro impronta (DAT-2).
import { createHash } from 'node:crypto';
import { cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const APP = fileURLToPath(new URL('../app', import.meta.url));
const FUORI = /(^sw\.js|\.txt|\.md|\.svg)$/; // pubblicati, ma non servono senza rete

async function sostituisci(file, prima, dopo) {
  const testo = await readFile(file, 'utf8');
  if (testo.split(prima).length !== 2) throw new Error(`${file}: "${prima}" deve comparire una volta sola`);
  await writeFile(file, testo.replace(prima, () => dopo));
}

/** → {guscio, disegni}: percorso → impronta. La destinazione viene svuotata. */
export async function pubblica({ da = APP, a = 'pubblica' } = {}) {
  const [origine, meta] = [resolve(da), resolve(a)];
  if (origine === meta || origine.startsWith(meta + sep) || meta.startsWith(origine + sep)) throw new Error('Destinazione non valida');
  await rm(meta, { recursive: true, force: true });
  await cp(origine, meta, { recursive: true });
  await sostituisci(join(meta, 'js/offline.js'), 'const PUBBLICATA = false;', 'const PUBBLICATA = true;');
  const elenco = { guscio: {}, disegni: {} };
  const file = (await readdir(meta, { recursive: true, withFileTypes: true })).filter((f) => f.isFile() && !f.name.startsWith('.'))
    .map((f) => relative(meta, join(f.parentPath, f.name)).split(sep).join('/')).sort();
  for (const via of file) {
    if (FUORI.test(via)) continue;
    const impronta = createHash('sha256').update(await readFile(join(meta, via))).digest('hex').slice(0, 16);
    elenco[via.startsWith('img/') ? 'disegni' : 'guscio'][via] = impronta;
  }
  await sostituisci(join(meta, 'sw.js'), 'const ELENCO = null;', `const ELENCO = ${JSON.stringify(elenco)};`);
  return elenco;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { guscio, disegni } = await pubblica({ a: process.argv[2] ?? 'pubblica' });
  console.log(`Pronta: ${Object.keys(guscio).length} file dell'app e ${Object.keys(disegni).length} disegni`);
}
