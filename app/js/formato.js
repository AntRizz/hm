// Testo condiviso e copia di sicurezza: scrittura, lettura e controlli (STR-4…7, 9, 12…14, DAT-3, DAT-4).
// Il testo è un elenco leggibile più un codice su una riga:  HM1:S:<crc32>:<lunghezza>:<base64>:HM
//   1 = versione del formato (STR-13) · S = scorte, L = lista · base64 senza "=" del JSON compatto.
import { LUOGHI, luogoDi } from './luoghi.js';
import { VERSIONE_DATI, leggi, prodottiDi, verificaProdotto, verificaVoce, vociLista, voceDiCatalogo } from './dati.js';

export const VERSIONE_FORMATO = 1;
export class ErroreFormato extends Error {}

const crc32 = (byte) => {
  let c = ~0;
  for (const b of byte) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  return (~c >>> 0).toString(16).padStart(8, '0');
};
const inBase64 = (byte) => { let s = ''; for (const b of byte) s += String.fromCharCode(b); return btoa(s).replace(/=+$/, ''); };
const daBase64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));

function codifica(lettera, dati) {
  const byte = new TextEncoder().encode(JSON.stringify(dati));
  const corpo = inBase64(byte);
  return `HM${VERSIONE_FORMATO}:${lettera}:${crc32(byte)}:${corpo.length}:${corpo}:HM`;
}
// Riga compatta: catalogo [id, luogo, quantità, nota, nome se cambiato]; personale [0, luogo, quantità, nota, nome, categoria, forma, colore, simbolo]
function riga(p, quantita, nota) {
  const l = LUOGHI.findIndex((x) => x.id === p.luogo);
  if (!p.catalogoId) return [0, l, quantita, nota, p.nome, p.categoria, p.ill.forma, p.ill.colore, p.ill.simbolo];
  const r = [p.catalogoId, l, quantita, nota];
  if (p.nome !== voceDiCatalogo(p.catalogoId).nome) r.push(p.nome);
  return r;
}
function daRiga(r) {
  if (!Array.isArray(r)) throw new Error('Riga non valida');
  const [c, l, quantita, nota, nome, categoria, forma, colore, simbolo] = r;
  const catalogoId = c === 0 ? null : c;
  return { catalogoId, luogo: LUOGHI[l]?.id, quantita, nota, nome: nome ?? voceDiCatalogo(catalogoId)?.nome, categoria, ill: { forma, colore, simbolo } };
}

const titolo = (cosa) => { const c = leggi().casa; return c ? `${cosa} di ${c}` : cosa; };
const COME = 'Per importare in HM: copia tutto il messaggio, poi Impostazioni, Strumenti, Importa.';
const elenco = (gruppi) => gruppi.filter((g) => g.righe.length).map((g) => `${g.nome.toUpperCase()}\n${g.righe.map((r) => `- ${r}`).join('\n')}`).join('\n\n');

/** STR-4: scorte dei 4 luoghi. */
export function testoScorte() {
  const gruppi = LUOGHI.map((l) => ({ nome: l.nome, prodotti: prodottiDi(l.id) }));
  const leggibile = elenco(gruppi.map((g) => ({ nome: g.nome, righe: g.prodotti.map((p) => `${p.nome}: ${p.quantita}`) })));
  return `${titolo('Scorte')}\n\n${leggibile}\n\n${COME}\n${codifica('S', gruppi.flatMap((g) => g.prodotti.map((p) => riga(p, p.quantita, p.nota))))}`;
}
/** STR-6: lista della spesa. */
export function testoLista() {
  const voci = vociLista();
  const leggibile = elenco(LUOGHI.map((l) => ({
    nome: l.nome,
    righe: voci.filter((v) => v.prodotto.luogo === l.id).map((v) => `${v.prodotto.nome}: ${v.quantita}${v.nota ? ` (${v.nota.replace(/\s+/g, ' ')})` : ''}`),
  })));
  return `${titolo('Lista della spesa')}\n\n${leggibile}\n\n${COME}\n${codifica('L', voci.map((v) => riga(v.prodotto, v.quantita, v.nota)))}`;
}
/** DAT-3: contenuto del file di copia, scorte e lista insieme. */
export function testoCopia() {
  const { casa, prodotti, lista } = leggi();
  return JSON.stringify({ app: 'HM', tipo: 'copia', formato: VERSIONE_FORMATO, dati: VERSIONE_DATI, creata: new Date().toISOString(), casa, prodotti, lista }, null, 1);
}

const ROTTO = 'Il testo è incompleto o è stato modificato. Fattelo inviare di nuovo e copialo tutto.';
/**
 * Riconosce e controlla un testo condiviso (STR-9, STR-12). Restituisce un pacchetto per importa() di dati.js,
 * oppure lancia ErroreFormato con un messaggio da mostrare all'utente. Non tocca i dati.
 */
export function leggiTesto(testo) {
  const t = String(testo ?? '');
  if (!t.trim()) throw new ErroreFormato('Incolla prima il testo ricevuto.');
  const inizio = /HM(\d+)\s*:\s*([A-Z])\s*:/.exec(t);
  if (!inizio) throw new ErroreFormato('Nel testo non c’è il codice di HM. Copia tutto il messaggio, fino all’ultima riga.');
  if ((t.match(/HM\d+\s*:\s*[A-Z]\s*:/g) ?? []).length > 1) throw new ErroreFormato('Ci sono due testi di HM. Importane uno alla volta.');
  if (Number(inizio[1]) > VERSIONE_FORMATO) throw new ErroreFormato('Il testo viene da una versione più recente di HM. Aggiorna l’app e riprova.');
  const m = /HM1:([SL]):([0-9a-f]{8}):(\d+):([A-Za-z0-9+/]*):HM/.exec(t.slice(inizio.index).replace(/\s+/g, ''));
  if (!m || Number(m[3]) !== m[4].length) throw new ErroreFormato(ROTTO);
  let righe;
  try {
    const byte = daBase64(m[4]);
    if (crc32(byte) !== m[2]) throw new Error('Codice alterato');
    righe = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(byte)).map(daRiga);
    if (m[1] === 'S') return { tipo: 'scorte', casa: '', prodotti: righe.map(verificaProdotto), lista: [] };
    return {
      tipo: 'lista', casa: '',
      prodotti: righe.map((r) => ({ ...verificaProdotto(r), quantita: 0 })),
      lista: righe.map((r, prodotto) => ({ prodotto, ...verificaVoce(r) })),
    };
  } catch { throw new ErroreFormato(ROTTO); }
}
/** DAT-4: controlla il contenuto di un file di copia. */
export function leggiCopia(testo) {
  let x;
  try { x = JSON.parse(testo); } catch { throw new ErroreFormato('Il file non è una copia di sicurezza di HM.'); }
  if (x?.app !== 'HM' || x.tipo !== 'copia') throw new ErroreFormato('Il file non è una copia di sicurezza di HM.');
  if (x.formato > VERSIONE_FORMATO || x.dati > VERSIONE_DATI) throw new ErroreFormato('La copia viene da una versione più recente di HM. Aggiorna l’app e riprova.');
  try {
    const prodotti = x.prodotti.map(verificaProdotto);
    const indice = new Map(x.prodotti.map((p, i) => [p.id, i]));
    const lista = x.lista.map((v) => {
      if (!indice.has(v.prodottoId)) throw new Error('Voce senza prodotto');
      return { prodotto: indice.get(v.prodottoId), ...verificaVoce(v) };
    });
    return { tipo: 'copia', casa: typeof x.casa === 'string' ? x.casa.trim().slice(0, 40) : '', prodotti, lista };
  } catch { throw new ErroreFormato('Il file è danneggiato o incompleto. I tuoi dati non sono cambiati.'); }
}
/** STR-10: numeri per l'anteprima. → {prodotti, voci, perLuogo:[{luogo, numero}]} */
export function riassumi(pacchetto) {
  const conta = pacchetto.tipo === 'lista' ? pacchetto.lista.map((v) => pacchetto.prodotti[v.prodotto]) : pacchetto.prodotti.filter((p) => p.quantita > 0);
  return {
    prodotti: pacchetto.prodotti.filter((p) => p.quantita > 0).length,
    voci: pacchetto.lista.length,
    perLuogo: LUOGHI.map((l) => ({ luogo: luogoDi(l.id), numero: conta.filter((p) => p.luogo === l.id).length })),
  };
}
