// Applica al catalogo i nomi abbreviati a mano e le sillabe per andare a capo, poi misura che ogni nome stia in 2 righe da 76 px
// (Inter 14 px, letter-spacing -.02em). Uso: node scripts/disegni/nomi.mjs <app/js/catalogo.js> <app/font/inter-400.woff2>
import fs from 'node:fs';
import { createRequire } from 'node:module';
// qui la barra | segna il punto in cui una parola può spezzarsi
const NOMI = {
  'peperoncino-fresco': 'Peperon|cino fresco', barbabietola: 'Barba|bietola', 'latte-parzialmente-scremato': 'Latte parz. scremato', 'filetti-di-pesce-surgelati': 'Filetti di pesce',
  'verdure-miste-surgelate': 'Verdure miste', 'frutti-di-bosco-surgelati': 'Frutti di bosco', 'pasta-senza-glutine': 'Pasta no glutine', 'concentrato-di-pomodoro': 'Concentr. pomodoro', 'olio-extravergine': 'Olio extra|vergine', peperoncino: 'Peperon|cino',
  'ricarica-sapone-mani': 'Ricarica sapone', bagnoschiuma: 'Bagno|schiuma', docciaschiuma: 'Doccia|schiuma', 'bagnoschiuma-delicato': 'Bagno delicato', termoprotettore: 'Termo|protettore', 'shampoo-antipidocchi': 'Shampoo pidocchi',
  'dentifricio-denti-sensibili': 'Dentifricio sensibili', 'testine-spazzolino-elettrico': 'Testine spazzolino', 'adesivo-per-dentiere': 'Adesivo dentiere', 'pastiglie-per-dentiere': 'Pastiglie dentiere', 'carta-igienica-umidificata': 'Carta igien. umida',
  'assorbenti-per-incontinenza': 'Assorb. in|continenza', lucidalabbra: 'Lucida|labbra', tagliaunghie: 'Taglia|unghie', disinfettante: 'Disinfet|tante', termometro: 'Termo|metro', 'gel-igienizzante-mani': 'Gel igie|nizzante', 'soluzione-lenti-a-contatto': 'Soluzione lenti',
  'detersivo-lavatrice-liquido': 'Detersivo liquido', 'detersivo-lavatrice-in-polvere': 'Detersivo polvere', 'detersivo-lavatrice-in-capsule': 'Capsule lavatrice', 'detersivo-capi-neri': 'Detersivo neri', 'detersivo-capi-colorati': 'Detersivo colorati', 'detersivo-capi-bianchi': 'Detersivo bianchi', 'detersivo-bucato-a-mano': 'Detersivo a mano',
  ammorbidente: 'Ammorbi|dente', 'ammorbidente-concentrato': 'Ammorbi|dente conc.', 'foglietti-asciugatrice': 'Fogli asciu|gatrice', 'smacchiatore-spray': 'Smacchia|tore spray', 'smacchiatore-in-polvere': 'Smacchia|tore polvere', 'smacchiatore-in-gel': 'Smacchia|tore gel', 'candeggina-delicata': 'Candegg. delicata', percarbonato: 'Percar|bonato',
  'foglietti-acchiappacolore': 'Acchiappa|colore', levapelucchi: 'Leva|pelucchi', 'ricarica-detersivo-piatti': 'Ricarica piatti', 'pastiglie-lavastoviglie': 'Pastiglie lavastov.', 'gel-lavastoviglie': 'Gel lava|stoviglie', 'polvere-lavastoviglie': 'Polvere lavastov.', 'sale-lavastoviglie': 'Sale lava|stoviglie', 'pulisci-lavastoviglie': 'Pulisci lavastov.', 'deodorante-lavastoviglie': 'Deodo|rante lavastov.',
  'sgrassatore-al-sapone-di-marsiglia': 'Sgrass. Marsiglia', 'detergente-piano-cottura': 'Detergente fornelli', 'decalcificante-macchina-caffe': 'Decalcif. caffè', bicarbonato: 'Bicar|bonato', candeggina: 'Candeg|gina', 'disinfettante-superfici': 'Disinfett. superfici', 'disincrostante-wc': 'Disincro|stante WC',
  'disgorgante-liquido': 'Disgorg. liquido', 'disgorgante-in-granuli': 'Disgorg. granuli', 'panni-cattura-polvere': 'Panni antipolvere', 'sacchi-indifferenziata': 'Sacchi indiffer.', 'sacchetti-aspirapolvere': 'Sacchetti aspirap.', 'filtri-aspirapolvere': 'Filtri aspirap.', 'deodorante-ambienti-spray': 'Deodo|rante ambienti', assorbiumidita: 'Assorbi|umidità', 'trappola-per-formiche': 'Trappola formiche',
  'pannocchia': 'Pannoc|chia',
  'prezzemolo': 'Prezze|molo',
  'gorgonzola': 'Gorgon|zola',
  'orecchiette': 'Orec|chiette',
  'pangrattato': 'Pan|grattato',
  'deodorante-spray': 'Deodo|rante spray',
  'deodorante-roll-on': 'Deodo|rante roll-on',
  'deodorante-stick': 'Deodo|rante stick',
  'filo-interdentale': 'Filo inter|dentale',
  'burrocacao': 'Burro|cacao',
  'preservativi': 'Preser|vativi',
  'mascherine': 'Masche|rine',
  'additivo-igienizzante': 'Additivo igien.',
  'strofinaccio': 'Strofi|naccio',
  'sgrassatore': 'Sgrassa|tore',
  'ammoniaca': 'Ammo|niaca',
  'spazzolone': 'Spazzo|lone',
  'piastrine-antizanzare': 'Piastrine anti|zanzare',
  'spirali-antizanzare': 'Spirali anti|zanzare',
};
const [file, font] = process.argv.slice(2);
let s = fs.readFileSync(file, 'utf8');
for (const [id, n] of Object.entries(NOMI)) {
  const riga = new RegExp(`^  \\{ id: "${id}", nome: "[^"]*", (.*?)(, aCapo: "[^"]*")? \\},$`, 'm');
  if (!riga.test(s)) throw new Error('manca ' + id);
  s = s.replace(riga, (_, resto) => `  { id: "${id}", nome: "${n.replaceAll('|', '')}", ${resto}${n.includes('|') ? `, aCapo: "${n.replaceAll('|', '\\u00AD')}"` : ''} },`);
}
s = s.replace(/\/\/ nome: quello mostrato.*\n(\/\/ aCapo.*\n)?/, (r) => r.split('\n')[0] + '\n// aCapo: nome con i trattini morbidi \\u00AD, dove una parola non entra in 76 px. Nomi e misure: scripts/disegni/nomi.mjs\n');
fs.writeFileSync(file, s);

const { CATALOGO } = await import('data:text/javascript;base64,' + Buffer.from(s).toString('base64'));
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const p = await b.newPage();
await p.setContent(`<style>@font-face{font-family:I;src:url(data:font/woff2;base64,${fs.readFileSync(font).toString('base64')})}div{font:400 14px/16px I;letter-spacing:-.02em;width:76px;hyphens:manual}</style><div id=d>x</div>`);
await p.evaluate(() => document.fonts.load('14px I'));
const mis = await p.evaluate((L) => L.map((t) => { const d = document.getElementById('d'); d.textContent = t; return [Math.round(d.scrollHeight / 16), d.scrollWidth]; }), CATALOGO.map((c) => c.aCapo ?? c.nome));
await b.close();
const male = CATALOGO.filter((c, i) => mis[i][0] > 2 || mis[i][1] > 76).map((c) => c.nome); const doppi = CATALOGO.map((c) => c.nome).filter((n, i, a) => a.indexOf(n) !== i);
console.log('non stanno in 2 righe:', male, 'ripetuti:', doppi);
