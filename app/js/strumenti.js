// Impostazioni, PDF, condivisione, importazione e copia di sicurezza (STR, DAT-3, DAT-4, decisioni 11 e 15).
import { avvisoAnnullabile } from './annullabile.js';
import { cancellaTutto, casa, ciSonoDati, importa, impostaCasa, osserva, prodottiDi, vociLista } from './dati.js';
import { ErroreFormato, leggiCopia, leggiTesto, riassumi, testoCopia, testoLista, testoScorte } from './formato.js';
import { apriGuida } from './guida.js';
import { LUOGHI } from './luoghi.js';
import { apriFoglio, avviso, campoTesto, conferma, el, icona, plurale, pulsante } from './ui.js';

const FILE_MASSIMO = 5 * 1024 * 1024; // oltre non starebbe comunque nella memoria del browser
const quantiProdotti = () => LUOGHI.reduce((n, l) => n + prodottiDi(l.id).length, 0);
const contaProdotti = (n) => plurale(n, 'prodotto', 'prodotti');
const contaVoci = (n) => plurale(n, 'voce', 'voci');

// ---------- impostazioni (STR-1) ----------
export function apriImpostazioni() {
  const nome = riga('house', 'Cambia nome della casa', cambiaNome);
  const guida = riga('book-open', 'Guida', async () => { await chiudiTutti(foglio); apriGuida(); });
  const pdf = riga('file-text', 'Esporta PDF', apriPdf);
  const scorte = riga('share-2', 'Condividi le scorte', () => condividi('Condividi le scorte', testoScorte(), contaProdotti(quantiProdotti())));
  const testo = riga('clipboard-paste', 'Importa un testo', () => importaTesto(foglio), 'Scorte o lista ricevute da altri');
  const copia = riga('database-backup', 'Salva una copia di sicurezza', salvaCopia, 'Un file con scorte e lista');
  const file = el('input', { type: 'file', accept: '.json,application/json,text/plain,application/octet-stream', hidden: true, onChange: () => { const f = file.files[0]; file.value = ''; if (f) ripristina(f, foglio); } });
  const ripristino = riga('upload', 'Ripristina una copia', () => file.click());
  const cancella = riga('trash-2', 'Cancella tutti i dati', () => cancellaDati(foglio));
  const aggiorna = () => {
    nome.spiega(casa());
    scorte.disabled = quantiProdotti() === 0;
    pdf.disabled = quantiProdotti() === 0 && vociLista().length === 0;
    copia.disabled = !ciSonoDati();
    cancella.disabled = !ciSonoDati() && !casa();
  };
  aggiorna();
  const foglio = apriFoglio({
    titolo: 'Impostazioni', classe: 'foglio--impostazioni',
    contenuto: [el('div', { class: 'righe' }, nome, guida), el('section', {}, el('h3', { testo: 'Strumenti' }), el('div', { class: 'righe' }, pdf, scorte, testo, copia, ripristino)), el('div', { class: 'righe' }, cancella), file],
  });
  foglio.chiuso.then(osserva(aggiorna));
}
function riga(i, testo, onClick, spiegazione = '') {
  const s = el('span', { class: 'riga__spiega' });
  const b = el('button', { type: 'button', class: 'riga', onClick }, icona(i), el('span', { class: 'riga__testi' }, el('span', { testo }), s));
  b.spiega = (t) => { s.textContent = t; s.hidden = !t; };
  b.spiega(spiegazione);
  return b;
}
function cambiaNome() {
  const campo = campoTesto({ etichetta: 'Nome della casa', valore: casa(), maxlength: '40', autofocus: true, enterkeyhint: 'done', aiuto: 'Lascia vuoto per non mostrarlo.' });
  const salva = () => { if (campo.campo.value.trim() !== casa()) impostaCasa(campo.campo.value); f.chiudi(); };
  campo.campo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); salva(); } });
  const f = apriFoglio({ titolo: 'La tua casa', contenuto: campo, azioni: [pulsante({ testo: 'Salva', tipo: 'primario', largo: true, onClick: salva })] });
}
async function cancellaDati(foglio) {
  if (!await conferma({ titolo: 'Cancellare tutti i dati?', testo: 'Scorte, lista della spesa e nome della casa vengono cancellati da questo dispositivo. Non si può annullare.', si: 'Cancella tutto', no: 'Non cancellare', pericolo: true })) return;
  cancellaTutto();
  await chiudiTutti(foglio);
  avviso('Tutti i dati sono stati cancellati');
}
const chiudiTutti = (...fogli) => Promise.all(fogli.map((f) => { f.chiudi(); return f.chiuso; }));

// ---------- consegna di file e testi ----------
const dueCifre = (n) => String(n).padStart(2, '0');
const oggi = () => { const d = new Date(); return `${d.getFullYear()}-${dueCifre(d.getMonth() + 1)}-${dueCifre(d.getDate())}`; };
/** iPhone e iPad: dall'app installata lo scaricamento non è affidabile, il menu di condivisione ha "Salva su File". */
const suApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const siCondivide = (file) => !!navigator.share && !!navigator.canShare?.({ files: [file] });

function scarica(file) {
  const url = URL.createObjectURL(file);
  const a = el('a', { href: url, download: file.name, hidden: true });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  avviso(`File salvato: ${file.name}`);
}
/** Apre il menu del telefono. → 'fatto' | 'annullato' | 'impossibile' */
async function invia(dati) {
  try { await navigator.share(dati); return 'fatto'; } catch (e) { return e.name === 'AbortError' ? 'annullato' : 'impossibile'; }
}
/** Alcuni telefoni accettano il file ma poi lo rifiutano: in quel caso si scarica. */
async function inviaFile(file) { if (await invia({ files: [file] }) === 'impossibile') scarica(file); }

// ---------- PDF (STR-2, STR-3, decisione 11) ----------
async function apriPdf() {
  // Caricato prima del tocco finale: il telefono apre la condivisione solo subito dopo un tocco.
  let creaPdf;
  try { ({ creaPdf } = await import('./pdf.js')); } catch { avviso('Non riesco a preparare il PDF. Controlla la connessione e riprova.', { errore: true }); return; }
  const caselle = [...LUOGHI.map((l) => casella(l.nome, true)), casella('Lista della spesa', false)];
  const crea = () => {
    const scelti = LUOGHI.filter((_, i) => caselle[i].campo.checked);
    const sezioni = scelti.map((l) => ({ titolo: l.nome, vuota: 'Nessun prodotto', gruppi: raggruppa(prodottiDi(l.id), (p) => p.categoria, (p) => ({ nome: p.nome, quantita: p.quantita })) }));
    if (caselle[4].campo.checked) {
      sezioni.push({ titolo: scelti.length ? 'Lista della spesa' : '', vuota: 'La lista è vuota', gruppi: raggruppa(vociLista(), (v) => LUOGHI.find((l) => l.id === v.prodotto.luogo).nome, (v) => ({ nome: v.prodotto.nome, quantita: v.quantita, nota: v.nota })) });
    }
    const byte = creaPdf({ casa: casa(), titolo: scelti.length ? 'Scorte di casa' : 'Lista della spesa', data: new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }), sezioni });
    return new File([byte], `HM-${scelti.length ? 'scorte' : 'lista'}-${oggi()}.pdf`, { type: 'application/pdf' });
  };
  const condivide = siCondivide(new File([''], 'x.pdf', { type: 'application/pdf' }));
  const azioni = [
    condivide && pulsante({ testo: 'Condividi', icona: 'share-2', tipo: 'primario', largo: true, onClick: () => inviaFile(crea()) }),
    !(condivide && suApple()) && pulsante({ testo: 'Scarica', icona: 'download', tipo: condivide ? 'secondario' : 'primario', largo: true, onClick: () => scarica(crea()) }),
  ].filter(Boolean);
  const gruppo = el('div', { class: 'righe', role: 'group', 'aria-label': 'Cosa mettere nel PDF', onChange: () => { for (const a of azioni) a.disabled = !caselle.some((c) => c.campo.checked); } }, caselle);
  apriFoglio({ titolo: 'Esporta PDF', contenuto: gruppo, azioni });
}
function casella(testo, checked) {
  const campo = el('input', { type: 'checkbox', checked });
  const e = el('label', { class: 'riga' }, campo, el('span', { testo }));
  e.campo = campo;
  return e;
}
function raggruppa(elenco, chiave, trasforma) {
  const gruppi = new Map();
  for (const x of elenco) { const k = chiave(x); if (!gruppi.has(k)) gruppi.set(k, { nome: k, righe: [] }); gruppi.get(k).righe.push(trasforma(x)); }
  return [...gruppi.values()];
}

// ---------- condivisione dei testi (STR-4, STR-6, STR-8) ----------
export function condividiLista() {
  const n = vociLista().length;
  if (!n) { avviso('La lista è vuota: non c’è niente da condividere'); return; }
  condividi('Condividi la lista', testoLista(), contaVoci(n));
}
function condividi(titolo, testo, quanti) {
  const righe = testo.split('\n');
  const breve = righe.slice(0, 8).join('\n').trim();
  const azioni = [
    navigator.share && pulsante({ testo: 'Invia', icona: 'share-2', tipo: 'primario', largo: true, onClick: async () => { if (await invia({ text: testo }) === 'impossibile') avviso('Non riesco ad aprire il menu del telefono. Usa “Copia”.', { errore: true }); } }),
    pulsante({ testo: 'Copia', icona: 'copy', tipo: navigator.share ? 'secondario' : 'primario', largo: true, onClick: async () => { if (await copia(testo, foglio.corpo)) avviso('Testo copiato'); else avviso('Non riesco a copiare il testo.', { errore: true }); } }),
  ].filter(Boolean);
  const foglio = apriFoglio({ titolo, azioni, contenuto: [el('p', { testo: quanti }), el('p', { class: 'anteprima-testo', testo: `${breve}\n…` })] });
}
async function copia(testo, dentro) {
  try { await navigator.clipboard.writeText(testo); return true; } catch { /* ripiego per i browser che negano gli appunti */ }
  // Dentro il foglio: fuori da un foglio modale il testo non si potrebbe selezionare.
  const t = el('textarea', { class: 'solo-lettore', readOnly: true, 'aria-hidden': 'true' });
  t.value = testo; dentro.append(t);
  const prima = document.activeElement;
  t.select(); t.setSelectionRange(0, testo.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* non disponibile */ }
  t.remove(); prima?.focus();
  return ok;
}

// ---------- importazione (STR-7, STR-9…12) ----------
function importaTesto(impostazioni) {
  const campo = campoTesto({ etichetta: 'Testo ricevuto', righe: 6, aiuto: 'Copia tutto il messaggio, fino all’ultima riga.', spellcheck: 'false', autocapitalize: 'off' });
  const incolla = navigator.clipboard?.readText && pulsante({ testo: 'Incolla', icona: 'clipboard-paste', largo: true, onClick: async () => {
    try { campo.campo.value = await navigator.clipboard.readText(); campo.errore(''); } catch { campo.errore('Non posso leggere gli appunti. Tieni premuto nel campo e scegli Incolla.'); }
  } });
  const continua = () => {
    const pacchetto = controlla(() => leggiTesto(campo.campo.value), campo.errore);
    if (pacchetto) anteprima(pacchetto, impostazioni, foglio);
  };
  const foglio = apriFoglio({ titolo: 'Importa un testo', contenuto: [campo, incolla], azioni: [pulsante({ testo: 'Continua', tipo: 'primario', largo: true, onClick: continua })] });
}
/** Legge senza toccare i dati; se il contenuto non va bene mostra il motivo (STR-12, DAT-4). */
function controlla(leggi, mostraErrore) {
  try {
    const p = leggi();
    if (!p.prodotti.length && !p.lista.length) throw new ErroreFormato('Non c’è nessun prodotto da importare.');
    return p;
  } catch (e) {
    if (!(e instanceof ErroreFormato)) throw e;
    mostraErrore(e.message);
    return null;
  }
}
const TIPI = {
  scorte: { titolo: 'Importa le scorte', presenti: () => { const n = quantiProdotti(); return n > 0 && `Hai già ${contaProdotti(n)} in casa.`; }, unisci: 'le quantità si sommano a quelle che hai già.', sostituisci: 'le tue scorte vengono cancellate, la lista resta.' },
  lista: { titolo: 'Importa la lista', presenti: () => { const n = vociLista().length; return n > 0 && `La tua lista ha già ${contaVoci(n)}.`; }, unisci: 'le quantità si sommano e si tengono entrambe le note.', sostituisci: 'la tua lista viene cancellata, le scorte restano.' },
  copia: { titolo: 'Ripristina la copia', presenti: () => ciSonoDati() && 'In HM ci sono già dei dati.', unisci: 'scorte e lista della copia si sommano alle tue.', sostituisci: 'scorte e lista attuali vengono cancellate e torna la copia.' },
};
/** STR-10, STR-11: numeri, poi la scelta. L'importazione parte una volta sola, a foglio chiuso. */
async function anteprima(pacchetto, ...fogli) {
  const tipo = TIPI[pacchetto.tipo];
  const r = riassumi(pacchetto);
  const inLista = pacchetto.tipo === 'lista';
  const presenti = tipo.presenti();
  const numero = (nome, n) => el('li', {}, el('span', { testo: nome }), el('b', { testo: String(n) }));
  const spiega = (nome, testo) => el('p', {}, el('b', { testo: `${nome}: ` }), testo);
  const scelta = (testo, valore, primario) => pulsante({ testo, tipo: primario ? 'primario' : 'secondario', largo: true, onClick: () => f.chiudi(valore) });
  const f = apriFoglio({
    titolo: tipo.titolo, classe: 'foglio--anteprima',
    contenuto: [
      el('p', { class: 'anteprima__totale', testo: inLista ? contaVoci(r.voci) : contaProdotti(r.prodotti) }),
      el('ul', { class: 'anteprima__luoghi' }, r.perLuogo.filter((x) => x.numero).map((x) => numero(x.luogo.nome, x.numero)), pacchetto.tipo === 'copia' && numero('Lista della spesa', r.voci)),
      presenti && el('div', { class: 'anteprima__scelta' }, el('p', { testo: presenti }), spiega('Unisci', tipo.unisci), spiega('Sostituisci', tipo.sostituisci)),
    ],
    azioni: presenti ? [scelta('Unisci', 'unisci', true), scelta('Sostituisci', 'sostituisci')]
      // Senza dati la copia riporta anche il nome della casa, se ne ha uno.
      : [scelta('Importa', pacchetto.tipo === 'copia' && pacchetto.casa ? 'sostituisci' : 'unisci', true)],
  });
  const modo = await f.chiuso;
  if (!modo) return;
  const { token } = importa(pacchetto, modo);
  await chiudiTutti(...fogli);
  avvisoAnnullabile(inLista ? `Lista importata: ${contaVoci(r.voci)}` : pacchetto.tipo === 'copia' ? 'Copia ripristinata' : `Scorte importate: ${contaProdotti(r.prodotti)}`, token);
}

// ---------- copia di sicurezza (DAT-3, DAT-4) ----------
async function salvaCopia() {
  const file = new File([testoCopia()], `HM-copia-${oggi()}.json`, { type: 'application/json' });
  if (suApple() && siCondivide(file)) await inviaFile(file); else scarica(file);
}
async function ripristina(file, impostazioni) {
  const errore = (testo) => avviso(testo, { errore: true, durata: 5000 });
  if (file.size > FILE_MASSIMO) { errore('Il file è troppo grande per essere una copia di sicurezza di HM.'); return; }
  let testo;
  try { testo = await file.text(); } catch { errore('Non riesco a leggere il file.'); return; }
  const pacchetto = controlla(() => leggiCopia(testo), errore);
  if (pacchetto) anteprima(pacchetto, impostazioni);
}
