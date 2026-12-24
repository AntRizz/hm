// Griglia di un luogo: 4 mensole da 4, scorrimento con aggancio, selezione (SCR, CON-5, CON-7, CON-10, CON-11).
import { osserva, prodotto, prodottiDi } from './dati.js';
import { MENSOLE_VISIBILI, disponi } from './disposizione.js';
import { consumaConAvviso, iniziaTrascinamento } from './consumo.js';
import { disegno, nomeMostrato } from './illustrazione.js';
import { apriAggiungi, apriModifica } from './inserimento.js';
import { contatore, el, pulsante, pulsanteIcona, riduciMovimento } from './ui.js';

const PRESSIONE = 300; // ms di pressione ferma prima del trascinamento (CON-10)
const TOLLERANZA = 8; // px di tremolio ammessi durante la pressione
const FERMO = 0.2; // px/ms: sotto questa velocità il dito ha accompagnato, non lanciato
const LANCIO = 1; // px/ms: sotto, un gesto più corto di una mensola ne sposta una sola (SCR-7)
const limita = (n, min, max) => Math.min(max, Math.max(min, n));

/**
 * Motore di scorrimento. Le posizioni sono in px, 0 = prima mensola in alto.
 * Al rilascio il punto d'arrivo è già una mensola intera e la curva è una sola: x(t) = arrivo − distanza·(1−t/durata)^p.
 * La velocità iniziale è quella del dito e può solo calare: l'allineamento è la coda del rallentamento (SCR-3, SCR-4, SCR-6).
 */
function creaScorrimento(dipingi) {
  let riga = 1; let mensole = MENSOLE_VISIBILI;
  let y = 0; let arrivo = 0; // arrivo: mensola su cui si è fermi o verso cui si va
  let volo = null; let richiesto = 0;
  const ultima = () => Math.max(0, mensole - MENSOLE_VISIBILI);
  const chiedi = () => { richiesto ||= requestAnimationFrame(fotogramma); };

  function fotogramma(ora) {
    richiesto = 0;
    if (volo) {
      const t = limita((ora - volo.inizio) / volo.durata, 0, 1);
      y = volo.a - (volo.a - volo.da) * (1 - t) ** volo.p;
      if (t === 1) { y = volo.a; volo = null; } else chiedi();
    }
    dipingi(y, riga, mensole);
  }
  /** v: velocità di partenza in px/ms (positiva verso le mensole in basso). */
  function vai(mensola, { v = 0, massimo = 2000 } = {}) {
    arrivo = limita(mensola, 0, ultima());
    const a = arrivo * riga; const distanza = Math.abs(a - y);
    volo = null;
    if (distanza < 0.01 || riduciMovimento()) { y = a; chiedi(); return; } // STI-13
    const verso = Math.max(0, v * Math.sign(a - y));
    let p = 3; let durata = 300;
    if (verso > 0) {
      const tetto = Math.min(massimo, 440 + distanza);
      durata = limita(p * distanza / verso, 200, tetto);
      if (durata === tetto) p = limita(verso * durata / distanza, 2, 3);
    }
    volo = { da: y, a, durata, p, inizio: performance.now() };
    chiedi();
  }
  // Effetto elastico ai due estremi (SCR-9): il contenuto cede sempre meno e mai più di mezza mensola.
  const cede = (x) => { const max = riga / 2; return max * x / (x + 2 * max); };
  const tira = (e) => { const max = riga / 2; return 2 * max * e / Math.max(1, max - e); };
  const conElastico = (f, x) => { const fine = ultima() * riga; return x < 0 ? -f(-x) : x > fine ? fine + f(x - fine) : x; };

  return {
    get arrivo() { return arrivo; },
    get riga() { return riga; },
    vai,
    /** Blocca il movimento dov'è (SCR-8). true se le mensole si stavano davvero muovendo. */
    ferma() {
      if (!volo) return false;
      const t = limita((performance.now() - volo.inizio) / volo.durata, 0, 1);
      y = volo.a - (volo.a - volo.da) * (1 - t) ** volo.p;
      const resto = Math.abs(volo.a - y);
      if (resto < 1) y = volo.a;
      volo = null; chiedi();
      return resto >= 1;
    },
    /** Inizia a seguire il dito: restituisce la funzione che riceve lo spostamento in px. */
    segui() {
      volo = null;
      const da = conElastico(tira, y);
      return (d) => { y = conElastico(cede, da + d); chiedi(); };
    },
    /** Il dito si solleva con velocità v dopo aver percorso `strada` px. */
    rilascia(v, strada) {
      const forza = Math.abs(v); const verso = Math.sign(v); const qui = y / riga;
      if (forza < FERMO) { vai(Math.round(qui), { v }); return; }
      const prossima = verso > 0 ? Math.floor(qui + 0.001) + 1 : Math.ceil(qui - 0.001) - 1;
      const naturale = Math.round((y + verso * 250 * forza ** 1.7) / riga); // più forza, più mensole
      const breve = forza < LANCIO && Math.abs(strada) < riga;
      vai(breve ? prossima : verso > 0 ? Math.max(prossima, naturale) : Math.min(prossima, naturale), { v });
    },
    /** Nuove misure o nuovo numero di mensole: si resta sulla stessa mensola, entro i limiti. */
    imposta(nuovaRiga, quante) {
      if (nuovaRiga === riga && quante === mensole) return;
      const cambia = nuovaRiga !== riga;
      riga = nuovaRiga; mensole = quante;
      const dentro = limita(arrivo, 0, ultima());
      if (cambia || dentro !== arrivo) { arrivo = dentro; volo = null; y = arrivo * riga; }
      dipingi(y, riga, mensole);
    },
    /** Arriva subito, senza animazione. */
    concludi() { volo = null; y = arrivo * riga; dipingi(y, riga, mensole); },
  };
}

export function creaPannelloLuogo(luogo, scena) {
  const nastro = el('ul', { class: 'nastro' });
  const invito = el('div', { class: 'invito' }, el('h2', { testo: scena.invito.titolo }), el('p', { testo: scena.invito.testo }));
  const vista = el('div', { class: 'vista' }, nastro, invito);
  const mobile = el('div', { class: 'mobile' }, scena.sopra?.(), vista, scena.sotto?.());
  // Fa capire che ci sono altre mensole; compare solo se servono
  const cursore = el('span', { class: 'posizione__cursore' });
  const posizione = el('div', { class: 'posizione', 'aria-hidden': 'true', hidden: true }, cursore);
  const spazio = el('div', { class: 'spazio' }, mobile, posizione);
  const aggiungi = pulsante({ testo: 'Aggiungi prodotto', icona: 'plus', tipo: 'primario', largo: true, onClick: () => apriAggiungi({ luogo }) });
  const striscia = el('div', { class: 'striscia' }, aggiungi);
  const elemento = el('section', { class: `luogo luogo--${luogo}` }, spazio, striscia);

  let visibile = false;
  let vecchio = true; // i dati sono cambiati mentre il pannello era nascosto
  let righe = []; // [{elemento, posti, nomi, zona}]
  let celle = new Map(); // id prodotto → {posto, targa, mensola, ...}
  let scelta = null; // {id, n}
  let gesto = null;
  let ignoraClic = false;

  const scorri = creaScorrimento((y, riga, mensole) => {
    nastro.style.transform = `translate3d(0,${-y}px,0)`;
    if (mensole > MENSOLE_VISIBILI) cursore.style.transform = `translate3d(0,${limita(y / riga, 0, mensole - MENSOLE_VISIBILI) / mensole * MENSOLE_VISIBILI * riga}px,0)`;
  });

  // ---------- mensole ----------
  function creaCella() {
    const posto = el('button', { type: 'button', class: 'posto', 'aria-pressed': 'false' }, el('span', { class: 'posto__disegno' }));
    const targa = el('span', { class: 'targa' }, el('b', { class: 'targa__quantita' }), el('span', { class: 'targa__nome' }));
    return { posto, targa };
  }
  /** Scrive solo ciò che è cambiato (INS-4, DES-13). */
  function aggiornaCella(c, p) {
    const immagine = p.catalogoId ?? JSON.stringify(p.ill);
    if (c.immagine !== immagine) { c.immagine = immagine; c.posto.firstChild.replaceChildren(disegno(p)); }
    if (c.nome === p.nome && c.quantita === p.quantita) return;
    c.nome = p.nome; c.quantita = p.quantita;
    c.posto.dataset.id = p.id; c.targa.dataset.id = p.id;
    c.posto.setAttribute('aria-label', `${p.nome}, ${p.quantita}`);
    c.targa.firstChild.textContent = String(p.quantita);
    c.targa.lastChild.textContent = nomeMostrato(p);
  }
  const uguali = (genitore, figli) => figli.every((f, i) => genitore.children[i] === f);

  function disegna() {
    vecchio = false;
    const prodotti = prodottiDi(luogo);
    const attivo = nastro.contains(document.activeElement) ? document.activeElement : null;
    const prima = celle;
    celle = new Map();
    invito.hidden = prodotti.length > 0;
    const mensole = disponi(luogo, prodotti);
    while (righe.length > mensole.length) righe.pop().elemento.remove();
    mensole.forEach(({ zona, prodotti: qui }, m) => {
      let r = righe[m];
      if (!r) {
        const posti = el('div', { class: 'mensola__posti' }); const nomi = el('div', { class: 'mensola__nomi', 'aria-hidden': 'true' });
        r = { posti, nomi, zona: null, elemento: el('li', {}, posti, el('div', { class: 'mensola__piano' }), nomi) };
        righe.push(r); nastro.append(r.elemento);
      }
      if (r.zona !== zona) { r.zona = zona; r.elemento.className = `mensola mensola--${zona}`; }
      const posti = []; const targhe = [];
      for (let i = 0; i < 4; i++) {
        const p = qui[i];
        if (p) {
          const c = prima.get(p.id) ?? creaCella();
          aggiornaCella(c, p); c.mensola = m;
          celle.set(p.id, c); posti.push(c.posto); targhe.push(c.targa);
        } else {
          const v = r.posti.children[i];
          const libero = v?.classList.contains('posto--vuoto');
          posti.push(libero ? v : el('span', { class: 'posto posto--vuoto' }));
          targhe.push(libero ? r.nomi.children[i] : el('span', { class: 'targa' }));
        }
      }
      if (r.posti.children.length !== 4 || !uguali(r.posti, posti)) { r.posti.replaceChildren(...posti); r.nomi.replaceChildren(...targhe); }
    });
    if (attivo?.isConnected && attivo !== document.activeElement) attivo.focus({ preventScroll: true });
    if (visibile) misura();
    if (scelta) {
      const c = celle.get(scelta.id);
      if (!c) lascia(); else if (c.quantita !== scelta.quantita) mostraComandi();
    }
    return prima;
  }

  /** 4 mensole intere in px interi, qualunque sia lo schermo (SCR-12). */
  function misura() {
    const libero = spazio.clientHeight;
    if (!libero) return;
    const cornice = mobile.offsetHeight - vista.offsetHeight;
    const riga = Math.floor((libero - cornice) / MENSOLE_VISIBILI);
    if (riga < 1) return;
    vista.style.setProperty('--riga', `${riga}px`);
    scorri.imposta(riga, righe.length);
    posizione.hidden = righe.length <= MENSOLE_VISIBILI;
    if (!posizione.hidden) {
      const v = vista.getBoundingClientRect(); const m = mobile.getBoundingClientRect(); const s = spazio.getBoundingClientRect();
      Object.assign(posizione.style, { top: `${v.top - s.top}px`, height: `${v.height}px`, left: `${m.right - s.left + 8}px` });
      cursore.style.height = `${v.height * MENSOLE_VISIBILI / righe.length}px`;
    }
  }
  /** Porta in vista una mensola con il minimo spostamento. */
  function scopri(m) {
    if (m < scorri.arrivo) scorri.vai(m);
    else if (m >= scorri.arrivo + MENSOLE_VISIBILI) scorri.vai(m - MENSOLE_VISIBILI + 1);
  }

  // ---------- selezione (CON-5, CON-11) ----------
  function segna(id, si) {
    const c = celle.get(id);
    c?.posto.setAttribute('aria-pressed', String(si));
    c?.posto.classList.toggle('posto--scelto', si);
  }
  function mostraComandi() {
    const p = prodotto(scelta.id);
    scelta.quantita = p.quantita;
    scelta.n = Math.min(scelta.n, p.quantita); // CON-7
    const usa = pulsante({ testo: 'Consuma', tipo: 'primario', onClick: () => {
      const { id, n } = scelta;
      const daTastiera = striscia.contains(document.activeElement);
      lascia();
      consumaConAvviso(id, n);
      if (daTastiera) (celle.get(id)?.posto ?? aggiungi).focus({ preventScroll: true });
    } });
    const modifica = pulsanteIcona({ icona: 'pencil', etichetta: `Modifica ${p.nome}`, onClick: () => {
      const { id } = scelta;
      lascia();
      celle.get(id)?.posto.focus({ preventScroll: true });
      apriModifica(id);
    } });
    const quanti = p.quantita > 1 && contatore({ valore: scelta.n, max: p.quantita, modificabile: false, etichetta: 'Unità da consumare', onCambia: (n) => { scelta.n = n; } });
    striscia.replaceChildren(...[quanti, usa, modifica].filter(Boolean));
    striscia.setAttribute('role', 'group');
    striscia.setAttribute('aria-label', p.nome);
    return usa;
  }
  function scegli(id, daTastiera) {
    if (scelta?.id === id) { lascia(); return; }
    if (scelta) segna(scelta.id, false);
    scelta = { id, n: 1 };
    segna(id, true);
    document.body.classList.add('striscia-in-uso');
    const usa = mostraComandi();
    scopri(celle.get(id).mensola);
    if (daTastiera) usa.focus({ preventScroll: true });
  }
  function lascia() {
    if (!scelta) return;
    segna(scelta.id, false);
    scelta = null;
    striscia.replaceChildren(aggiungi);
    striscia.removeAttribute('role'); striscia.removeAttribute('aria-label');
    document.body.classList.remove('striscia-in-uso');
  }

  // ---------- gesti: tocco, scorrimento o trascinamento (CON-10, SCR-2, SCR-8) ----------
  const idDi = (e) => e.target.closest?.('[data-id]')?.dataset.id;
  function cattura(e) { try { vista.setPointerCapture(e.pointerId); } catch { /* dito già sollevato */ } }

  vista.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    ignoraClic = false;
    const fermato = scorri.ferma();
    const id = idDi(e);
    gesto = { dito: e.pointerId, fase: 'attesa', x: e.clientX, y: e.clientY, fermato, id, campioni: [{ t: e.timeStamp, y: e.clientY }] };
    if (id && !fermato) gesto.orologio = setTimeout(stacca, PRESSIONE, e);
  });
  function stacca(e) {
    const { id } = gesto;
    if (!celle.has(id)) return;
    gesto.fase = 'trascina';
    cattura(e);
    if (scelta && scelta.id !== id) lascia();
    gesto.trascinamento = iniziaTrascinamento({ luogo, id, posto: celle.get(id).posto, n: scelta?.n ?? 1, x: gesto.xOra ?? gesto.x, y: gesto.yOra ?? gesto.y });
  }
  vista.addEventListener('pointermove', (e) => {
    if (gesto?.dito !== e.pointerId) return;
    gesto.xOra = e.clientX; gesto.yOra = e.clientY;
    if (gesto.fase === 'trascina') { gesto.trascinamento.muovi(e.clientX, e.clientY); return; }
    gesto.campioni.push({ t: e.timeStamp, y: e.clientY });
    while (e.timeStamp - gesto.campioni[0].t > 100) gesto.campioni.shift();
    if (gesto.fase === 'attesa') {
      if (Math.hypot(e.clientX - gesto.x, e.clientY - gesto.y) <= TOLLERANZA) return;
      clearTimeout(gesto.orologio);
      gesto.fase = 'scorre';
      gesto.da = e.clientY; // si parte da qui, senza il salto della tolleranza
      gesto.segui = scorri.segui();
      cattura(e);
    }
    gesto.segui(gesto.da - e.clientY);
  });
  vista.addEventListener('pointerup', (e) => {
    if (gesto?.dito !== e.pointerId) return;
    const g = gesto; gesto = null;
    clearTimeout(g.orologio);
    ignoraClic = g.fase !== 'attesa' || g.fermato;
    if (g.fase === 'scorre') {
      const primo = g.campioni[0]; const ultimo = g.campioni.at(-1);
      const recente = e.timeStamp - ultimo.t < 80 && ultimo.t > primo.t; // un dito fermo prima di sollevarsi non lancia
      scorri.rilascia(recente ? (primo.y - ultimo.y) / (ultimo.t - primo.t) : 0, g.y - ultimo.y);
    } else if (g.fase === 'trascina') {
      const mosso = Math.hypot(e.clientX - g.x, e.clientY - g.y) > TOLLERANZA;
      const consumato = g.trascinamento.rilascia(e.clientX, e.clientY);
      if (consumato) { lascia(); consumaConAvviso(g.id, g.trascinamento.n); }
      else if (!mosso && scelta?.id !== g.id) scegli(g.id); // tocco lento: vale come un tocco
    } else if (g.fermato) scorri.rilascia(0, 0);
    else if (!g.id) lascia(); // tocco altrove
  });
  function annullaGesto() {
    if (!gesto) return;
    const g = gesto; gesto = null;
    clearTimeout(g.orologio);
    ignoraClic = true;
    if (g.fase === 'trascina') g.trascinamento.annulla();
    else scorri.rilascia(0, 0);
  }
  vista.addEventListener('pointercancel', (e) => { if (gesto?.dito === e.pointerId) annullaGesto(); });
  // Senza questo, dopo un rilascio in velocità Chrome crede a uno scorrimento suo e ignora il tocco successivo
  vista.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  vista.addEventListener('contextmenu', (e) => e.preventDefault());
  vista.addEventListener('click', (e) => {
    if (ignoraClic && e.detail > 0) { ignoraClic = false; return; }
    const id = idDi(e);
    if (id) scegli(id, e.detail === 0);
  });
  addEventListener('pointerdown', (e) => {
    if (!visibile) return;
    if (gesto) annullaGesto(); // secondo dito
    else if (scelta && !vista.contains(e.target) && !striscia.contains(e.target) && !e.target.closest?.('.avviso, dialog')) lascia();
  }, true);
  addEventListener('blur', annullaGesto);
  document.addEventListener('visibilitychange', () => document.hidden && annullaGesto());

  // ---------- rotella, tastiera, focus ----------
  let rotella = 0; let ultimaRotella = 0;
  vista.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return; // ingrandimento della pagina
    e.preventDefault();
    if (gesto) return;
    const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 320 : 1);
    if (e.timeStamp - ultimaRotella > 200 || d * rotella < 0) rotella = 0;
    ultimaRotella = e.timeStamp;
    rotella += d;
    const passi = Math.trunc(rotella / 80);
    if (passi) { rotella -= passi * 80; scorri.vai(scorri.arrivo + passi); }
  }, { passive: false });
  document.addEventListener('keydown', (e) => {
    if (!visibile || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') {
      if (gesto) annullaGesto();
      else if (scelta) { const c = celle.get(scelta.id); lascia(); c.posto.focus({ preventScroll: true }); }
      return;
    }
    if (gesto || e.target.closest?.('input, textarea')) return;
    const { arrivo } = scorri;
    const meta = { ArrowDown: arrivo + 1, ArrowUp: arrivo - 1, PageDown: arrivo + MENSOLE_VISIBILI, PageUp: arrivo - MENSOLE_VISIBILI, Home: 0, End: righe.length }[e.key];
    if (meta === undefined) return;
    e.preventDefault();
    scorri.vai(meta);
  });
  nastro.addEventListener('focusin', (e) => { const c = celle.get(idDi(e)); if (c && !gesto) scopri(c.mensola); });
  // Senza overflow: clip il browser potrebbe scorrere la vista da solo
  vista.addEventListener('scroll', () => { vista.scrollTop = 0; });

  // ---------- vita del pannello ----------
  osserva(({ tipo }) => {
    if (!visibile) { vecchio = true; return; }
    const prima = new Map([...celle].map(([id, c]) => [id, c.quantita]));
    if (gesto?.fase === 'trascina' && !(prodotto(gesto.id)?.quantita > 0)) annullaGesto();
    disegna();
    if (tipo !== 'aggiungi') return;
    // Il prodotto appena aggiunto si deve vedere (INS-3)
    for (const [id, c] of celle) if (c.quantita > (prima.get(id) ?? 0)) { scopri(c.mensola); break; }
  });
  new ResizeObserver(() => { if (visibile) misura(); }).observe(spazio);

  return {
    elemento,
    mostra() { visibile = true; if (vecchio) disegna(); else misura(); },
    /** La mensola raggiunta resta ricordata (SCR-13). */
    nascondi() { annullaGesto(); lascia(); scorri.concludi(); visibile = false; },
  };
}
