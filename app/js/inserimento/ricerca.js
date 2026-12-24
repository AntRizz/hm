// Ricerca dei prodotti (INS-5). Senza pagina: si prova anche fuori dal browser.
import { normalizza } from '../dati.js';

const pulisci = (testo) => normalizza(testo).replace(/[^\p{L}\p{N}']+/gu, ' ').trim();
/** "sott'olio" si trova sia con "sott olio" sia con "sottolio". */
const separato = (testo) => pulisci(testo).replace(/'/g, ' ').replace(/ +/g, ' ').trim();
const unito = (testo) => pulisci(testo).replace(/'/g, '');
/** Radice approssimata: "mele" e "mela" → "mel", "pesche" → "pesc". */
const radice = (parola) => (parola.length > 3 ? parola.replace(/h?[aeiou]$/, '') : parola);

/** voci: [{nome, completo?, luogo, ...}] → indice da passare a cerca(). */
export const indicizza = (voci) => voci.map((voce) => {
  const nomi = [...new Set([voce.nome, voce.completo ?? voce.nome].flatMap((n) => [separato(n), unito(n)]))];
  return { voce, nomi, testo: ` ${nomi.join(' ')}` };
});

/** 0 = nome identico, 1 = inizia con le parole cercate, 2 = inizia con il testo, 3 = ogni parola è un inizio di parola, 4 = altro */
function distanza({ nomi, testo }, frase, parole) {
  if (nomi.includes(frase)) return 0;
  if (nomi.some((n) => n.startsWith(`${frase} `))) return 1;
  if (nomi.some((n) => n.startsWith(frase))) return 2;
  return parole.every((p) => testo.includes(` ${p}`)) ? 3 : 4;
}
/** Con le radici conta di più la parola con la stessa radice: "mele" → prima "Mela", poi "Melone". */
const stessaRadice = ({ nomi }, radici) => nomi.some((n) => n.split(' ').some((p) => radici.includes(radice(p))));

/**
 * Voci che contengono tutte le parole, anche parziali e in qualsiasi ordine; le migliori prima, a parità quelle del luogo attuale.
 * Se non c'è nulla riprova con le radici, per i plurali.
 */
export function cerca(indice, testo, luogo) {
  const frase = separato(testo);
  if (!frase) return [];
  const parole = frase.split(' ');
  const ordina = (trovate, punti) => trovate.map((x, i) => ({ x, i, d: punti(x), altrove: x.voce.luogo === luogo ? 0 : 1 }))
    .sort((a, b) => a.d - b.d || a.altrove - b.altrove || a.i - b.i).map(({ x }) => x.voce);
  const esatte = indice.filter((x) => parole.every((p) => x.testo.includes(p)));
  if (esatte.length) return ordina(esatte, (x) => distanza(x, frase, parole));
  const radici = parole.map(radice);
  return ordina(indice.filter((x) => radici.every((p) => x.testo.includes(` ${p}`))), (x) => (stessaRadice(x, radici) ? 0 : 5) + distanza(x, radici.join(' '), radici));
}
