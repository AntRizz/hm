// Pannello Lista della spesa: un elenco diviso per luogo, non una scena (PAN-6, LIS-1…12, STR-6).
import { avvisoAnnullabile } from './annullabile.js';
import { NOTA_MASSIMA, modificaVoce, osserva, segnaComprata, togliDallaLista, voce, vociLista } from './dati.js';
import { disegno, nomeMostrato } from './illustrazione.js';
import { apriAggiungi } from './inserimento.js';
import { LUOGHI, luogoDi } from './luoghi.js';
import { condividiLista } from './strumenti.js';
import { apriFoglio, campoTesto, contatore, el, icona, pulsante, riduciMovimento } from './ui.js';

const DISSOLVENZA = 240; // la voce tolta svanisce, ma il suo spazio resta (uguale a lista.css)
const QUIETE = 700; // dopo l'ultimo tocco lo spazio si chiude: con spunte rapide le righe non scappano da sotto il dito

export function creaPannelloLista() {
  const righe = new Map(); // id della voce → riga
  let aperta = null; // riga con il contatore aperto (solo telefono)
  let timer = 0;
  let ditoGiu = false;
  let posizione = 0;

  const gruppi = LUOGHI.map((l) => {
    const titolo = el('h2', { id: `lista-${l.id}`, class: 'lista__luogo', testo: l.nome });
    const elenco = el('ul', { role: 'list', 'aria-labelledby': titolo.id });
    return { luogo: l.id, elenco, elemento: el('section', { class: 'lista__gruppo', hidden: true }, titolo, elenco) };
  });
  const vuota = el('div', { class: 'lista__vuota' }, el('h2', { testo: 'Non manca niente' }), el('p', { testo: 'Quando un prodotto finisce, lo trovi qui.' }));
  const scorri = el('div', { class: 'lista__scorri' }, el('div', { class: 'lista__colonna' }, gruppi.map((g) => g.elemento)), vuota);
  const aggiungi = pulsante({ testo: 'Aggiungi', icona: 'plus', tipo: 'primario', largo: true, onClick: () => apriAggiungi({ luogo: 'frigorifero', perLista: true }) });
  const condividi = pulsante({ testo: 'Condividi', icona: 'share-2', largo: true, onClick: () => condividiLista() });
  const elemento = el('section', { class: 'lista' }, scorri, el('div', { class: 'striscia' }, aggiungi, condividi));

  // ---------- una riga ----------
  function creaRiga(id) {
    const nome = el('span', { class: 'voce__nome' });
    const nota = el('span', { class: 'voce__nota' });
    const figura = el('span', { class: 'voce__disegno' });
    const cifra = el('span');
    const spunta = el('button', { type: 'button', class: 'voce__spunta', onClick: () => compra(r) }, el('span', { class: 'voce__cerchio' }, icona('check', 16)));
    const apri = el('button', { type: 'button', class: 'voce__apri', 'aria-haspopup': 'dialog', onClick: () => apriDettaglio(r) }, figura, el('span', { class: 'voce__testi' }, nome, nota));
    const numero = el('button', { type: 'button', class: 'voce__numero', 'aria-expanded': 'false', onClick: () => apriContatore(r) }, cifra);
    const r = { id, esce: false, elemento: el('li', { class: 'voce', dataset: { id } }, spunta, apri, numero), spunta, apri, numero, conta: null };
    let chiave = '';
    r.aggiorna = (v) => {
      const p = v.prodotto;
      const nuova = JSON.stringify([p.nome, p.catalogoId, p.ill]);
      if (nuova !== chiave) {
        chiave = nuova;
        nome.textContent = nomeMostrato(p);
        figura.replaceChildren(disegno(p));
        spunta.setAttribute('aria-label', `Segna comprata: ${p.nome}`);
        const conta = contatore({ valore: v.quantita, etichetta: `Quantità di ${p.nome}`, onCambia: (n) => voce(id) && modificaVoce(id, { quantita: n }) });
        if (r.conta) r.conta.replaceWith(conta); else r.elemento.append(conta);
        r.conta = conta;
      }
      nota.textContent = v.nota;
      nota.hidden = !v.nota;
      cifra.textContent = String(v.quantita);
      numero.setAttribute('aria-label', `Quantità di ${p.nome}: ${v.quantita}. Cambia`);
      if (r.conta.valore !== v.quantita) r.conta.valore = v.quantita;
    };
    return r;
  }

  // ---------- quantità sulla voce (LIS-3, decisione 6) ----------
  function apriContatore(r) {
    chiudiContatore();
    aperta = r;
    r.elemento.classList.add('voce--aperta');
    r.numero.setAttribute('aria-expanded', 'true');
    r.conta.lastElementChild.focus({ preventScroll: true }); // "+" prende il posto del numero: un altro tocco aggiunge 1
  }
  function chiudiContatore(ridaiFuoco = false) {
    if (!aperta) return;
    const r = aperta;
    aperta = null;
    r.elemento.classList.remove('voce--aperta');
    r.numero.setAttribute('aria-expanded', 'false');
    if (ridaiFuoco) r.numero.focus();
  }
  // Al clic e non al primo contatto: altrimenti le righe si sposterebbero prima che il tocco sia finito.
  elemento.addEventListener('click', (ev) => { if (aperta && !ev.composedPath().includes(aperta.elemento)) chiudiContatore(); }, true);
  elemento.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') chiudiContatore(true); });

  // ---------- comprata (LIS-9, LIS-10) ----------
  function compra(r) {
    if (r.esce || !voce(r.id)) return;
    const { prodotto } = vociLista().find((v) => v.id === r.id);
    const accanto = vicina(r)?.spunta ?? aggiungi;
    const conTastiera = r.spunta.matches(':focus-visible');
    r.elemento.classList.add('voce--comprata');
    const { quantita, token } = segnaComprata(r.id);
    accanto.focus({ preventScroll: !conTastiera });
    avvisoAnnullabile(`${prodotto.nome}: +${quantita} ${luogoDi(prodotto.luogo).in}`, token);
  }
  /** Riga che riceve il fuoco quando r sparisce: la successiva, altrimenti la precedente. */
  function vicina(r) {
    const vive = [...scorri.querySelectorAll('.voce')].map((e) => righe.get(e.dataset.id)).filter((x) => x === r || !x.esce);
    const i = vive.indexOf(r);
    return vive[i + 1] ?? vive[i - 1];
  }

  // ---------- dettaglio (LIS-4, LIS-5, LIS-11, decisione 7) ----------
  function apriDettaglio(r) {
    const v = vociLista().find((x) => x.id === r.id);
    if (!v) return;
    chiudiContatore();
    const { prodotto } = v;
    const conta = contatore({ valore: v.quantita, onCambia: (n) => voce(r.id) && modificaVoce(r.id, { quantita: n }) });
    const nota = campoTesto({ etichetta: 'Nota (facoltativa)', valore: v.nota, righe: 2, placeholder: 'Esempio: da 1 kg', maxlength: String(NOTA_MASSIMA) });
    let salvata = v.nota;
    // La nota si salva quando si lascia il campo, si chiude il foglio o si esce dall'app: non a ogni lettera, che renderebbe vecchio l'"Annulla".
    const salvaNota = () => {
      const testo = nota.campo.value.trim();
      if (testo === salvata || !voce(r.id)) return;
      salvata = testo;
      modificaVoce(r.id, { nota: testo });
    };
    const uscita = () => document.visibilityState === 'hidden' && salvaNota();
    nota.campo.addEventListener('change', salvaNota);
    document.addEventListener('visibilitychange', uscita);

    let accanto = null;
    const togli = () => {
      salvaNota();
      if (!voce(r.id)) return;
      accanto = vicina(r)?.apri ?? aggiungi;
      const { token } = togliDallaLista(r.id); // il foglio si chiude da solo: la voce non c'è più
      avvisoAnnullabile(`Tolto dalla lista: ${prodotto.nome}`, token);
    };
    const f = apriFoglio({
      titolo: prodotto.nome, classe: 'dettaglio',
      contenuto: [el('div', { class: 'dettaglio__quantita' }, el('span', { class: 'dettaglio__disegno' }, disegno(prodotto)), el('span', { class: 'dettaglio__luogo', testo: luogoDi(prodotto.luogo).nome }), conta), nota],
      azioni: [pulsante({ testo: 'Fatto', tipo: 'primario', largo: true, onClick: () => f.chiudi() }), pulsante({ testo: 'Togli dalla lista', tipo: 'testo', largo: true, onClick: togli })],
    });
    const smetti = osserva(() => {
      const ora = voce(r.id);
      if (!ora) { f.chiudi(); return; }
      if (conta.valore !== ora.quantita) conta.valore = ora.quantita;
      if (ora.nota !== salvata && nota.campo.value.trim() === salvata) { salvata = ora.nota; nota.campo.value = ora.nota; }
    });
    f.chiuso.then(() => {
      smetti();
      document.removeEventListener('visibilitychange', uscita);
      salvaNota();
      if (accanto?.isConnected) accanto.focus({ preventScroll: true });
    });
  }

  // ---------- ridisegno mirato: si toccano solo le righe cambiate ----------
  function aggiorna({ tipo } = {}) {
    const voci = vociLista();
    const presenti = new Set(voci.map((v) => v.id));
    for (const r of righe.values()) {
      const esce = !presenti.has(r.id);
      if (esce === r.esce) continue;
      r.esce = esce;
      r.elemento.inert = esce;
      r.elemento.classList.toggle('voce--esce', esce);
      if (!esce) r.elemento.classList.remove('voce--comprata'); // "Annulla": la riga torna dov'era
      if (esce && aperta === r) chiudiContatore();
    }
    for (const g of gruppi) {
      const sue = voci.filter((v) => v.prodotto.luogo === g.luogo);
      let qui = g.elenco.firstElementChild;
      const salta = () => { while (qui && righe.get(qui.dataset.id).esce) qui = qui.nextElementSibling; };
      for (const v of sue) {
        if (!righe.has(v.id)) righe.set(v.id, creaRiga(v.id));
        const r = righe.get(v.id);
        r.aggiorna(v);
        salta();
        if (qui === r.elemento) qui = qui.nextElementSibling; else g.elenco.insertBefore(r.elemento, qui);
      }
      g.elemento.classList.toggle('lista__gruppo--esce', sue.length === 0);
      if (sue.length) g.elemento.hidden = false;
    }
    condividi.hidden = voci.length === 0;
    if (voci.length) vuota.hidden = true;
    const subito = elemento.hidden || !elemento.isConnected || !['comprata', 'lista', 'annulla'].includes(tipo);
    if (subito) compatta(); else rimanda(voci.length ? QUIETE : DISSOLVENZA);
  }

  /** Chiude gli spazi lasciati dalle voci tolte, tutti insieme e quando nessuno sta toccando. */
  function compatta() {
    clearTimeout(timer);
    timer = 0;
    const uscite = [...righe.values()].filter((r) => r.esce);
    const mobili = uscite.length && !elemento.hidden && !riduciMovimento() ? [...scorri.querySelectorAll('.lista__luogo, .voce:not(.voce--esce)')] : [];
    const prima = mobili.map((e) => e.getBoundingClientRect().top);
    for (const r of uscite) { r.elemento.remove(); righe.delete(r.id); }
    for (const g of gruppi) g.elemento.hidden = !g.elenco.firstElementChild;
    vuota.hidden = righe.size > 0;
    const dopo = mobili.map((e) => e.getBoundingClientRect().top);
    mobili.forEach((e, i) => {
      const salto = prima[i] - dopo[i];
      if (salto && e.offsetParent) e.animate([{ transform: `translateY(${salto}px)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2, 0, 0, 1)' });
    });
  }
  function rimanda(attesa) {
    clearTimeout(timer);
    timer = setTimeout(() => (ditoGiu ? rimanda(QUIETE) : compatta()), attesa);
  }
  for (const t of ['touchstart', 'touchend', 'touchcancel']) scorri.addEventListener(t, (ev) => { ditoGiu = ev.touches.length > 0; }, { passive: true });
  scorri.addEventListener('scroll', () => { if (timer && righe.size) rimanda(QUIETE); }, { passive: true });

  osserva(aggiorna);
  aggiorna();
  return {
    elemento,
    mostra() { scorri.scrollTop = posizione; },
    nascondi() { chiudiContatore(); compatta(); posizione = scorri.scrollTop; },
  };
}
