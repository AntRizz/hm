// Modello dei dati: unica porta per leggere e modificare scorte e lista. Solo sul dispositivo (DAT-1, DAT-5).
import { CATALOGO } from './catalogo.js';
import { FORME, COLORI, SIMBOLI } from './forme.js';
import { ALTRO, LUOGHI, TUTTE_LE_CATEGORIE, luogoDi, ordineCategoria } from './luoghi.js';

export const VERSIONE_DATI = 1;
export const QUANTITA_MASSIMA = 999;
export const NOME_MASSIMO = 60;
export const NOTA_MASSIMA = 200;
const CHIAVE = 'hm.dati';
const CHIAVE_VISTA = 'hm.vista';

const perId = new Map(CATALOGO.map((c) => [c.id, c]));
export const voceDiCatalogo = (id) => perId.get(id) ?? null;

let archivio = null;
let stato = vuoto();
let revisione = 0;
const osservatori = new Set();

function vuoto() {
  return { versione: VERSIONE_DATI, casa: '', avviato: false, prossimoId: 1, prodotti: [], lista: [] };
}

// ---------- utilità ----------
/** Chiave per confrontare i nomi: senza maiuscole, accenti, apostrofi diversi e spazi doppi. */
export function normalizza(testo) {
  return String(testo).normalize('NFD').replace(/[\u0300-\u036f\u00ad]/g, '').toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim();
}
const pulisci = (testo, max) => String(testo ?? '').replace(/\s+/g, ' ').trim().slice(0, max).trim();
const pulisciNota = (testo) => String(testo ?? '').replace(/\r/g, '').trim().slice(0, NOTA_MASSIMA).trim();
const limita = (n, min) => Math.min(QUANTITA_MASSIMA, Math.max(min, Math.round(Number(n)) || 0));
const nuovoId = () => `x${stato.prossimoId++}`;
const copia = (x) => structuredClone(x);
/** Due note insieme: una sola se uguali, altrimenti entrambe (decisione 9). */
export function unisciNote(a, b) {
  const x = (a ?? '').trim(); const y = (b ?? '').trim();
  if (!x || normalizza(x) === normalizza(y)) return y && !x ? y : x;
  if (!y || normalizza(x).split('; ').includes(normalizza(y))) return x;
  return `${x}; ${y}`.slice(0, NOTA_MASSIMA);
}
const cerca = (id) => stato.prodotti.find((p) => p.id === id);
const voceDelProdotto = (id) => stato.lista.find((v) => v.prodottoId === id);
/** Stesso prodotto = stesso nome nello stesso luogo (INS-8, LIS-7, decisione 16). */
const stesso = (nome, luogo) => stato.prodotti.find((p) => p.luogo === luogo && normalizza(p.nome) === normalizza(nome));
const collatore = new Intl.Collator('it', { sensitivity: 'base', numeric: true });
const confronta = (a, b) => LUOGHI.findIndex((l) => l.id === a.luogo) - LUOGHI.findIndex((l) => l.id === b.luogo)
  || ordineCategoria(a.luogo, a.categoria) - ordineCategoria(b.luogo, b.categoria)
  || collatore.compare(a.nome, b.nome);

// ---------- salvataggio ----------
function salva(evento) {
  revisione++;
  let ok = true;
  try { archivio?.setItem(CHIAVE, JSON.stringify(stato)); } catch { ok = false; }
  for (const f of [...osservatori]) f({ ...evento, salvato: ok });
}
/** Esegue una modifica in un colpo solo: se qualcosa va storto i dati restano com'erano. */
function modifica(tipo, azione) {
  const prima = copia(stato);
  let esito;
  try { esito = azione(); } catch (e) { stato = prima; throw e; }
  salva({ tipo });
  return { ...esito, token: { revisione, prima } };
}

/** Da chiamare una volta all'avvio. Restituisce {recuperato:false} se i dati salvati erano illeggibili. */
export function inizia(dove = globalThis.localStorage) {
  archivio = dove;
  const esito = ricarica();
  globalThis.addEventListener?.('storage', (e) => {
    if (e.key === CHIAVE || e.key === null) { ricarica(); revisione++; for (const f of [...osservatori]) f({ tipo: 'altra-finestra', salvato: true }); }
  });
  return esito;
}
function ricarica() {
  let testo = null;
  try { testo = archivio?.getItem(CHIAVE) ?? null; } catch { /* archivio non disponibile */ }
  stato = vuoto();
  if (testo === null) return { recuperato: true };
  try { stato = verificaStato(JSON.parse(testo)); return { recuperato: true }; } catch {
    try { archivio.setItem(`${CHIAVE}.illeggibili`, testo); } catch { /* niente da fare */ }
    return { recuperato: false };
  }
}

/** f riceve {tipo, salvato} dopo ogni modifica. Restituisce la funzione per smettere. */
export function osserva(f) { osservatori.add(f); return () => osservatori.delete(f); }

// ---------- lettura (gli oggetti restituiti non vanno modificati) ----------
export const leggi = () => stato;
export const casa = () => stato.casa;
export const avviato = () => stato.avviato;
export const prodotto = (id) => cerca(id) ?? null;
export const voce = (id) => stato.lista.find((v) => v.id === id) ?? null;
export const voceDi = (prodottoId) => voceDelProdotto(prodottoId) ?? null;
/** Prodotti presenti (quantità > 0) in un luogo, per categoria e poi in ordine alfabetico (decisione 13). */
export const prodottiDi = (luogo) => stato.prodotti.filter((p) => p.luogo === luogo && p.quantita > 0).sort(confronta);
/** Prodotti creati dall'utente, anche finiti: si ritrovano nella ricerca. */
export const prodottiPersonali = () => stato.prodotti.filter((p) => !p.catalogoId).sort(confronta);
/** Voci della lista ordinate per luogo: [{...voce, prodotto}]. */
export const vociLista = () => stato.lista.map((v) => ({ ...v, prodotto: cerca(v.prodottoId) })).sort((a, b) => confronta(a.prodotto, b.prodotto));
export const ciSonoDati = () => stato.prodotti.length > 0 || stato.lista.length > 0;
/** Prodotto con quel nome già registrato nel luogo, anche a quantità 0. */
export const giaPresente = (nome, luogo) => stesso(nome, luogo) ?? null;

// ---------- scrittura ----------
/**
 * Costruisce un prodotto valido. origine è {catalogoId} oppure {nome, categoria?, ill:{forma,colore,simbolo}}.
 */
function crea(origine, luogo) {
  if (!luogoDi(luogo)) throw new Error('Luogo sconosciuto');
  const c = origine.catalogoId ? perId.get(origine.catalogoId) : null;
  if (origine.catalogoId && !c) throw new Error('Prodotto non presente nel catalogo');
  const nome = pulisci(origine.nome ?? c?.nome, NOME_MASSIMO);
  if (!nome) throw new Error('Manca il nome del prodotto');
  const categoria = c ? c.categoria : TUTTE_LE_CATEGORIE.includes(origine.categoria) ? origine.categoria : ALTRO;
  return { id: nuovoId(), catalogoId: c?.id ?? null, nome, ill: c ? null : verificaIll(origine.ill), luogo, categoria, quantita: 0, nota: '' };
}
function trovaOCrea(origine, luogo) {
  const nome = pulisci(origine.nome ?? perId.get(origine.catalogoId)?.nome, NOME_MASSIMO);
  const gia = stesso(nome, luogo);
  if (gia) {
    // Un prodotto personale finito e ricreato prende il nuovo aspetto
    if (!gia.catalogoId && gia.quantita === 0 && origine.ill) { gia.ill = verificaIll(origine.ill); if (TUTTE_LE_CATEGORIE.includes(origine.categoria)) gia.categoria = origine.categoria; }
    return gia;
  }
  const p = crea(origine, luogo);
  stato.prodotti.push(p);
  return p;
}
/** Cambia la quantità e applica le regole della lista: a 0 entra (LIS-1), da 0 in su esce (decisione 7). */
function portaA(p, quantita) {
  const prima = p.quantita;
  p.quantita = limita(quantita, 0);
  if (prima > 0 && p.quantita === 0) metti(p, 1);
  if (prima === 0 && p.quantita > 0) stato.lista = stato.lista.filter((v) => v.prodottoId !== p.id);
}
function metti(p, quantita) {
  const gia = voceDelProdotto(p.id);
  if (gia) return { voceId: gia.id, giaInLista: true };
  const v = { id: nuovoId(), prodottoId: p.id, quantita: limita(quantita, 1), nota: p.nota, stato: 'da-comprare' };
  stato.lista.push(v);
  return { voceId: v.id, giaInLista: false };
}

/** INS-1, INS-8. → {id, unito, token}: unito = era già presente e la quantità è stata sommata. */
export function aggiungi(origine, luogo, quantita = 1) {
  return modifica('aggiungi', () => {
    const p = trovaOCrea(origine, luogo);
    const unito = p.quantita > 0;
    portaA(p, p.quantita + limita(quantita, 1));
    return { id: p.id, unito };
  });
}
/** CON-4, CON-7. → {consumate, finito, token} */
export function consuma(id, quantita = 1) {
  return modifica('consuma', () => {
    const p = cerca(id);
    if (!p || p.quantita < 1) throw new Error('Prodotto non disponibile');
    const n = Math.min(p.quantita, limita(quantita, 1));
    portaA(p, p.quantita - n);
    return { consumate: n, finito: p.quantita === 0 };
  });
}
/** CON-9. Riporta i dati a prima dell'azione che ha dato il token. false se nel frattempo c'è stata un'altra modifica. */
export function annulla(token) {
  if (!puoAnnullare(token)) return false;
  stato = copia(token.prima);
  salva({ tipo: 'annulla' });
  return true;
}
export const puoAnnullare = (token) => !!token && token.revisione === revisione;

/** INS-9. campi: {nome, luogo, quantita, categoria, ill}, tutti facoltativi. → {id, unito, token} (id può cambiare se si unisce). */
export function modificaProdotto(id, campi) {
  return modifica('modifica', () => {
    const p = cerca(id);
    if (!p) throw new Error('Prodotto non trovato');
    const nome = campi.nome === undefined ? p.nome : pulisci(campi.nome, NOME_MASSIMO);
    if (!nome) throw new Error('Manca il nome del prodotto');
    const luogo = campi.luogo ?? p.luogo;
    if (!luogoDi(luogo)) throw new Error('Luogo sconosciuto');
    if (!p.catalogoId) {
      if (TUTTE_LE_CATEGORIE.includes(campi.categoria)) p.categoria = campi.categoria;
      if (campi.ill) p.ill = verificaIll(campi.ill);
    }
    if (campi.quantita !== undefined) portaA(p, campi.quantita);
    const altro = stesso(nome, luogo);
    if (altro && altro !== p) { fondi(altro, p); return { id: altro.id, unito: true }; }
    p.nome = nome; p.luogo = luogo;
    return { id: p.id, unito: false };
  });
}
/** Versa il prodotto b (già registrato) dentro a. */
function fondi(a, b) {
  const totale = limita(a.quantita + b.quantita, 0);
  // La voce di un prodotto finito esce dalla lista se con l'unione torna presente (decisione 7).
  const tenute = [a, b].filter((p) => p.quantita > 0 || totale === 0).map((p) => voceDelProdotto(p.id)).filter(Boolean);
  stato.lista = stato.lista.filter((v) => v.prodottoId !== a.id && v.prodottoId !== b.id);
  if (tenute.length) {
    const [v, w] = tenute;
    stato.lista.push({ ...v, prodottoId: a.id, quantita: limita(v.quantita + (w?.quantita ?? 0), 1), nota: unisciNote(v.nota, w?.nota) });
  }
  a.nota = unisciNote(a.nota, b.nota);
  a.quantita = totale;
  stato.prodotti = stato.prodotti.filter((p) => p !== b);
}
/** INS-10: toglie il prodotto senza metterlo in lista. Se era già in lista, la voce resta. */
export function eliminaProdotto(id) {
  return modifica('elimina', () => {
    const p = cerca(id);
    if (!p) throw new Error('Prodotto non trovato');
    if (voceDelProdotto(id)) p.quantita = 0;
    else stato.prodotti = stato.prodotti.filter((x) => x !== p);
    return {};
  });
}

/** LIS-8: prodotto già in casa. → {voceId, giaInLista, token} */
export function aggiungiALista(prodottoId, quantita = 1) {
  return modifica('lista', () => {
    const p = cerca(prodottoId);
    if (!p) throw new Error('Prodotto non trovato');
    return metti(p, quantita);
  });
}
/** LIS-8: prodotto scelto dal catalogo o personale, anche se in casa non c'è. */
export function aggiungiNuovoALista(origine, luogo, quantita = 1) {
  return modifica('lista', () => metti(trovaOCrea(origine, luogo), quantita));
}
/** LIS-3, LIS-4, LIS-11: la nota resta ricordata anche nel prodotto. */
export function modificaVoce(voceId, { quantita, nota }) {
  return modifica('lista', () => {
    const v = voce(voceId);
    if (!v) throw new Error('Voce non trovata');
    if (quantita !== undefined) v.quantita = limita(quantita, 1);
    if (nota !== undefined) { v.nota = pulisciNota(nota); cerca(v.prodottoId).nota = v.nota; }
    return {};
  });
}
/** LIS-9, LIS-10. → {prodottoId, quantita, token} */
export function segnaComprata(voceId) {
  return modifica('comprata', () => {
    const v = voce(voceId);
    if (!v) throw new Error('Voce non trovata');
    const p = cerca(v.prodottoId);
    stato.lista = stato.lista.filter((x) => x !== v);
    p.quantita = limita(p.quantita + v.quantita, 1);
    return { prodottoId: p.id, quantita: v.quantita };
  });
}
/** Decisione 7: toglie la voce senza comprare. I dati del prodotto restano. */
export function togliDallaLista(voceId) {
  return modifica('lista', () => {
    if (!voce(voceId)) throw new Error('Voce non trovata');
    stato.lista = stato.lista.filter((v) => v.id !== voceId);
    return {};
  });
}

/** AVV-2, AVV-3: nome vuoto = saltato. Segna anche che il primo avvio è finito. */
export function impostaCasa(nome) {
  return modifica('casa', () => { stato.casa = pulisci(nome, 40); stato.avviato = true; return {}; });
}
/** Decisione 19: cancella tutti i dati. L'interfaccia deve prima chiedere conferma. */
export function cancellaTutto() {
  stato = { ...vuoto(), avviato: true };
  try { archivio?.removeItem(CHIAVE_VISTA); archivio?.removeItem(`${CHIAVE}.illeggibili`); } catch { /* niente */ }
  salva({ tipo: 'cancella' });
}

// ---------- pacchetti di importazione (formato.js li crea già verificati) ----------
/**
 * pacchetto: {tipo:'scorte'|'lista'|'copia', casa, prodotti:[{catalogoId|null, nome, ill, luogo, categoria, quantita, nota}],
 *             lista:[{prodotto: indice in prodotti, quantita, nota}]}
 * modo: 'sostituisci' | 'unisci'. Le scorte non toccano la lista e viceversa, salvo le regole di decisione 7.
 */
export function importa(pacchetto, modo) {
  if (modo !== 'sostituisci' && modo !== 'unisci') throw new Error('Modo sconosciuto');
  return modifica('importa', () => {
    const { tipo } = pacchetto;
    const eranoPresenti = new Set(stato.prodotti.filter((p) => p.quantita > 0).map((p) => p.id));
    if (modo === 'sostituisci') {
      if (tipo !== 'lista') for (const p of stato.prodotti) p.quantita = 0;
      if (tipo !== 'scorte') stato.lista = [];
      if (tipo === 'copia') { stato.prodotti = []; stato.casa = pacchetto.casa ?? ''; }
      if (tipo === 'scorte') stato.prodotti = stato.prodotti.filter((p) => voceDelProdotto(p.id));
    } else if (tipo === 'copia' && !stato.casa) stato.casa = pacchetto.casa ?? '';
    const locali = pacchetto.prodotti.map((x) => {
      const p = trovaOCrea(x, x.luogo);
      p.quantita = limita(p.quantita + x.quantita, 0);
      if (x.nota) p.nota = unisciNote(p.nota, x.nota);
      return p;
    });
    const tornati = new Set(locali.filter((p) => p.quantita > 0 && !eranoPresenti.has(p.id)).map((p) => p.id));
    stato.lista = stato.lista.filter((v) => !tornati.has(v.prodottoId));
    for (const x of pacchetto.lista) {
      const p = locali[x.prodotto];
      const gia = voceDelProdotto(p.id);
      if (gia) { gia.quantita = limita(gia.quantita + x.quantita, 1); gia.nota = unisciNote(gia.nota, x.nota); } else {
        stato.lista.push({ id: nuovoId(), prodottoId: p.id, quantita: limita(x.quantita, 1), nota: pulisciNota(x.nota), stato: 'da-comprare' });
      }
      if (x.nota) p.nota = voceDelProdotto(p.id).nota;
    }
    stato.avviato = true;
    return {};
  });
}

// ---------- verifica ----------
function verificaIll(ill) {
  const c = (elenco, id) => elenco.some((x) => x.id === id);
  if (!ill || !c(FORME, ill.forma) || !c(COLORI, ill.colore) || !c(SIMBOLI, ill.simbolo)) throw new Error('Illustrazione non valida');
  return { forma: ill.forma, colore: ill.colore, simbolo: ill.simbolo };
}
const intero = (n, min) => { if (!Number.isInteger(n) || n < min || n > QUANTITA_MASSIMA) throw new Error('Quantità non valida'); return n; };
const stringa = (s) => { if (typeof s !== 'string') throw new Error('Testo non valido'); return s; };
/** Controlla un prodotto importato o salvato: lancia un errore se qualcosa non torna. */
export function verificaProdotto(x) {
  if (!luogoDi(x.luogo)) throw new Error('Luogo sconosciuto');
  const c = x.catalogoId ? perId.get(x.catalogoId) : null;
  if (x.catalogoId && !c) throw new Error('Prodotto non presente nel catalogo');
  const nome = pulisci(stringa(x.nome), NOME_MASSIMO);
  if (!nome) throw new Error('Prodotto senza nome');
  if (!c && !TUTTE_LE_CATEGORIE.includes(x.categoria)) throw new Error('Categoria sconosciuta');
  return { catalogoId: c?.id ?? null, nome, ill: c ? null : verificaIll(x.ill), luogo: x.luogo, categoria: c?.categoria ?? x.categoria, quantita: intero(x.quantita, 0), nota: pulisciNota(stringa(x.nota)) };
}
export function verificaVoce(x) { return { quantita: intero(x.quantita, 1), nota: pulisciNota(stringa(x.nota)) }; }
function verificaStato(x) {
  if (x?.versione !== VERSIONE_DATI || !Array.isArray(x.prodotti) || !Array.isArray(x.lista)) throw new Error('Dati non riconosciuti');
  const prodotti = x.prodotti.map((p) => ({ id: stringa(p.id), ...verificaProdotto(p) }));
  const noti = new Set(prodotti.map((p) => p.id));
  const lista = x.lista.map((v) => {
    if (!noti.has(v.prodottoId)) throw new Error('Voce senza prodotto');
    return { id: stringa(v.id), prodottoId: v.prodottoId, ...verificaVoce(v), stato: 'da-comprare' };
  });
  if (!Number.isInteger(x.prossimoId)) throw new Error('Dati non riconosciuti');
  return { versione: VERSIONE_DATI, casa: pulisci(x.casa, 40), avviato: !!x.avviato, prossimoId: x.prossimoId, prodotti, lista };
}

// ---------- vista: ultimo pannello usato (AVV-5). Separata dai dati, non entra nelle copie ----------
export function leggiVista() { try { return JSON.parse(archivio?.getItem(CHIAVE_VISTA)) ?? {}; } catch { return {}; } }
export function salvaVista(v) { try { archivio?.setItem(CHIAVE_VISTA, JSON.stringify({ ...leggiVista(), ...v })); } catch { /* non essenziale */ } }
