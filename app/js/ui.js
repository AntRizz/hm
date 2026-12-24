// Componenti comuni dell'interfaccia: usare solo questi per pulsanti, fogli, avvisi e contatori (DES-1).
import { ICONE } from './icone.js';

/** Crea un elemento. props: class, testo, on{Evento}, dataset, stile (variabili CSS), proprietà o attributi. */
export function el(nome, props = {}, ...figli) {
  const e = document.createElement(nome);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'testo') e.textContent = v;
    else if (k === 'dataset') Object.assign(e.dataset, v);
    else if (k === 'stile') for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k in e && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...figli.flat().filter((f) => f !== null && f !== undefined && f !== false));
  return e;
}

/** Icona Lucide 24 px, decorativa. */
export function icona(nome, lato = 24) {
  if (!ICONE[nome]) throw new Error(`Icona assente: ${nome}`);
  const t = document.createElement('template');
  t.innerHTML = `<svg class="icona" width="${lato}" height="${lato}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONE[nome]}</svg>`;
  return t.content.firstChild;
}

/** tipo: 'primario' | 'secondario' | 'testo' | 'pericolo' */
export function pulsante({ testo, icona: i, tipo = 'secondario', onClick, largo = false, ...altro }) {
  return el('button', { type: 'button', class: `pulsante pulsante--${tipo}${largo ? ' pulsante--largo' : ''}`, onClick, ...altro }, i && icona(i, 20), el('span', { testo }));
}
/** Pulsante con sola icona, 48x48; l'etichetta è letta dai lettori di schermo. */
export function pulsanteIcona({ icona: i, etichetta, onClick, ...altro }) {
  return el('button', { type: 'button', class: 'pulsante-icona', 'aria-label': etichetta, onClick, ...altro }, icona(i));
}

/**
 * Contatore − n +. modificabile: si può anche scrivere il numero.
 * Restituisce l'elemento con .valore (lettura e scrittura) e .imposta({min, max}).
 */
export function contatore({ valore = 1, min = 1, max = 999, etichetta = 'Quantità', onCambia, modificabile = true }) {
  let n = valore;
  const campo = el('input', { class: 'contatore__numero', type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '3', 'aria-label': etichetta, readOnly: !modificabile });
  const meno = pulsanteIcona({ icona: 'minus', etichetta: `${etichetta}: uno in meno`, onClick: () => cambia(n - 1) });
  const piu = pulsanteIcona({ icona: 'plus', etichetta: `${etichetta}: uno in più`, onClick: () => cambia(n + 1) });
  const e = el('div', { class: 'contatore', role: 'group', 'aria-label': etichetta }, meno, campo, piu);
  function mostra() { campo.value = String(n); meno.disabled = n <= min; piu.disabled = n >= max; }
  function cambia(x) {
    const prima = n;
    n = Math.min(max, Math.max(min, Math.round(Number(x)) || min));
    mostra();
    if (n !== prima) onCambia?.(n);
  }
  campo.addEventListener('focus', () => modificabile && campo.select());
  campo.addEventListener('input', () => { campo.value = campo.value.trim().split(/\D/)[0]; if (campo.value && +campo.value >= min && +campo.value <= max && +campo.value !== n) { n = +campo.value; meno.disabled = n <= min; piu.disabled = n >= max; onCambia?.(n); } });
  campo.addEventListener('blur', () => cambia(campo.value === '' ? n : campo.value));
  campo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); campo.blur(); } });
  mostra();
  Object.defineProperty(e, 'valore', { get: () => n, set: (x) => { n = Math.min(max, Math.max(min, x)); mostra(); } });
  e.imposta = (x) => { min = x.min ?? min; max = x.max ?? max; cambia(n); };
  return e;
}

let contaId = 0;
let ultimoTocco = { x: 0, y: 0 };
addEventListener('click', (ev) => { if (ev.detail > 0) ultimoTocco = { x: ev.clientX, y: ev.clientY }; }, true);
/** Campo di testo con etichetta. Restituisce il contenitore; .campo è l'input o la textarea, .errore('…') mostra un errore. */
export function campoTesto({ etichetta, valore = '', righe = 0, aiuto, ...attributi }) {
  const id = `campo-${++contaId}`;
  const campo = el(righe ? 'textarea' : 'input', { id, class: 'campo__input', autocomplete: 'off', 'aria-describedby': `${id}-aiuto`, ...(righe ? { rows: String(righe) } : { type: 'text' }), ...attributi });
  campo.value = valore;
  const nota = el('p', { id: `${id}-aiuto`, class: 'campo__aiuto', testo: aiuto ?? '', 'aria-live': 'polite' });
  const e = el('div', { class: 'campo' }, el('label', { class: 'campo__etichetta', for: id, testo: etichetta }), campo, nota);
  e.campo = campo;
  e.errore = (t) => { nota.textContent = t || aiuto || ''; e.classList.toggle('campo--errore', !!t); campo.setAttribute('aria-invalid', String(!!t)); };
  campo.addEventListener('input', () => e.classList.contains('campo--errore') && e.errore(''));
  return e;
}

/**
 * Foglio dal basso (al centro sui tablet), modale. Si chiude con X, tocco fuori, Esc o tasto Indietro di Android.
 * contenuto: elemento o elenco; azioni: pulsanti fissi in fondo; alto: true = altezza piena (ricerca, elenchi lunghi).
 * Restituisce {elemento, corpo, chiudi(esito), chiuso: Promise<esito>}.
 */
export function apriFoglio({ titolo, contenuto, azioni = [], alto = false, classe = '' }) {
  const idTitolo = `foglio-${++contaId}`;
  const corpo = el('div', { class: 'foglio__corpo' }, contenuto);
  const d = el('dialog', { class: `foglio${alto ? ' foglio--alto' : ''} ${classe}`, 'aria-labelledby': idTitolo },
    el('header', { class: 'foglio__testa' }, el('h2', { id: idTitolo, testo: titolo, tabindex: '-1' }), pulsanteIcona({ icona: 'x', etichetta: 'Chiudi', onClick: () => chiudi() })),
    corpo, azioni.length > 0 && el('footer', { class: 'foglio__azioni' }, azioni));
  let risolvi; let esito; let finito = false;
  const chiuso = new Promise((r) => { risolvi = r; });
  function chiudi(x) {
    if (finito) return;
    finito = true; esito = x;
    d.classList.add('foglio--esce');
    setTimeout(() => { salvaAvviso(d); d.close(); d.remove(); risolvi(esito); }, riduciMovimento() ? 0 : 200);
  }
  d.addEventListener('cancel', (ev) => { ev.preventDefault(); chiudi(); });
  d.addEventListener('close', () => { if (!finito) { finito = true; salvaAvviso(d); d.remove(); risolvi(undefined); } });
  // Il secondo colpo di un doppio tocco cade sul foglio appena aperto, nello stesso punto: non deve chiuderlo né premere un suo pulsante
  const nato = performance.now(); const { x, y } = ultimoTocco;
  d.addEventListener('click', (ev) => { if (ev.detail > 0 && ev.timeStamp - nato < 300 && Math.hypot(ev.clientX - x, ev.clientY - y) < 32) { ev.preventDefault(); ev.stopPropagation(); } }, true);
  let giu = null;
  d.addEventListener('pointerdown', (ev) => { giu = ev.target; });
  d.addEventListener('click', (ev) => { if (ev.target === d && giu === d) chiudi(); });
  document.body.append(d);
  d.showModal();
  // Un "Annulla" ancora aperto nel pannello resta raggiungibile sopra il foglio (CON-9)
  if (avvisoCorrente?.elemento.parentElement === document.body) mettiAvviso(d);
  if (!d.querySelector('[autofocus]')) d.querySelector('h2').focus({ preventScroll: true });
  const foglio = { elemento: d, corpo, chiudi, chiuso };
  seguiTastiera(foglio);
  return foglio;
}

/**
 * La tastiera di Android e iPhone copre la pagina senza rimpicciolirla: il foglio si sposta sopra,
 * così i pulsanti di conferma restano raggiungibili.
 */
function seguiTastiera({ elemento, chiuso }) {
  const vista = globalThis.visualViewport;
  if (!vista) return;
  const adatta = () => {
    const coperta = vista.scale > 1.01 ? 0 : Math.round(innerHeight - vista.height - vista.offsetTop);
    const aperta = coperta > 100;
    elemento.classList.toggle('foglio--tastiera', aperta);
    elemento.style.setProperty('--tastiera', `${aperta ? coperta : 0}px`);
    if (aperta && elemento.contains(document.activeElement)) document.activeElement.scrollIntoView({ block: 'nearest' });
  };
  vista.addEventListener('resize', adatta);
  vista.addEventListener('scroll', adatta);
  adatta();
  chiuso.then(() => { vista.removeEventListener('resize', adatta); vista.removeEventListener('scroll', adatta); });
}
/** Domanda con più risposte. scelte: [{testo, valore, tipo}]. Chiudere vale undefined. */
export function chiedi({ titolo, testo, scelte }) {
  const f = apriFoglio({
    titolo, contenuto: el('p', { testo }), classe: 'foglio--domanda',
    azioni: scelte.map((s) => pulsante({ testo: s.testo, tipo: s.tipo ?? 'secondario', largo: true, onClick: () => f.chiudi(s.valore) })),
  });
  return f.chiuso;
}
/** Conferma sì/no → Promise<boolean> */
export const conferma = async ({ titolo, testo, si = 'Conferma', no = 'Annulla', pericolo = false }) => (await chiedi({
  titolo, testo, scelte: [{ testo: si, valore: true, tipo: pericolo ? 'pericolo' : 'primario' }, { testo: no, valore: false }],
})) === true;

let avvisoCorrente = null;
/** Se il foglio che si chiude contiene l'avviso, lo riporta nella pagina: "Annulla" resta per tutti i 5 secondi. */
function salvaAvviso(foglio) {
  const e = avvisoCorrente?.elemento;
  if (!e || !foglio.contains(e)) return;
  // Un foglio modale rende inerte il resto della pagina: l'avviso va in quello ancora aperto, se c'è.
  const aperti = [...document.querySelectorAll('dialog[open]')].filter((d) => d !== foglio);
  mettiAvviso(aperti.at(-1) ?? document.body);
}
function mettiAvviso(dentro) {
  dentro.append(avvisoCorrente.elemento);
  avvisoCorrente.elemento.showPopover?.();
}
/**
 * Avviso breve in basso, uno alla volta. Con azione resta 5 secondi (CON-9), altrimenti 3.
 * Restituisce {chiudi}. Si vede anche sopra i fogli aperti.
 */
export function avviso(testo, { azione, onAzione, durata = azione ? 5000 : 3000, errore = false } = {}) {
  // Un errore (es. memoria piena) non viene coperto dall'avviso dell'azione che lo ha appena causato; dalle azioni successive sì.
  if (avvisoCorrente?.errore && !errore && performance.now() - avvisoCorrente.nato < 500) return { chiudi() {} };
  avvisoCorrente?.chiudi();
  const e = el('div', { class: `avviso${errore ? ' avviso--errore' : ''}`, role: errore ? 'alert' : 'status', popover: 'manual' }, el('span', { testo }),
    azione && el('button', { type: 'button', class: 'avviso__azione', testo: azione, onClick: () => { a.chiudi(); onAzione?.(); } }));
  if (!azione) e.addEventListener('click', () => a.chiudi()); // libera subito il pulsante che copre
  const aperti = document.querySelectorAll('dialog[open]');
  (aperti[aperti.length - 1] ?? document.body).append(e);
  e.showPopover?.();
  const tempo = setTimeout(() => a.chiudi(), durata);
  const a = { elemento: e, errore, nato: performance.now(), chiudi() { clearTimeout(tempo); e.remove(); if (avvisoCorrente === a) avvisoCorrente = null; } };
  avvisoCorrente = a;
  return a;
}
export const chiudiAvviso = () => avvisoCorrente?.chiudi();

export const riduciMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const plurale = (n, uno, molti) => `${n} ${n === 1 ? uno : molti}`;
