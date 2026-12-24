// Generatore PDF minimo, senza librerie e senza rete (STR-2, STR-3). Caricato solo quando serve.
// Usa i caratteri che ogni lettore PDF ha già (Helvetica e Times, codifica WinAnsi): file di pochi KB e testo selezionabile.

// Larghezze dei caratteri da 32 a 255, in millesimi del corpo (metriche pubbliche Adobe).
const CARATTERI = {
  testo: { nome: 'Helvetica', larghezze: '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584 350 556 350 222 556 333 1000 556 556 333 1000 667 333 1000 350 611 350 350 222 222 333 333 350 556 1000 333 1000 500 333 944 350 500 667 278 333 556 556 556 556 260 556 333 737 370 556 584 333 737 333 400 584 333 333 333 556 537 278 333 333 365 556 834 834 834 611 667 667 667 667 667 667 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 500 556 556 556 556 278 278 278 278 556 556 556 556 556 556 556 584 611 556 556 556 556 500 556 500'.split(' ').map(Number) },
  forte: { nome: 'Helvetica-Bold', larghezze: '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584 350 556 350 278 556 500 1000 556 556 333 1000 667 333 1000 350 611 350 350 278 278 500 500 350 556 1000 333 1000 556 333 944 350 500 667 278 333 556 556 556 556 280 556 333 737 370 556 584 333 737 333 400 584 333 333 333 611 556 278 333 333 365 556 834 834 834 611 722 722 722 722 722 722 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 556 556 556 556 556 278 278 278 278 611 611 611 611 611 611 611 584 611 611 611 611 611 556 611 556'.split(' ').map(Number) },
  titolo: { nome: 'Times-Roman', larghezze: '250 333 408 500 500 833 778 180 333 333 500 564 250 333 250 278 500 500 500 500 500 500 500 500 500 500 278 278 564 564 564 444 921 722 667 667 722 611 556 722 722 333 389 722 611 889 722 722 556 722 667 556 611 722 722 944 722 722 611 333 278 333 469 500 333 444 500 444 500 444 333 500 500 278 278 500 278 778 500 500 500 500 333 389 278 500 500 722 500 500 444 480 200 480 541 350 500 350 333 500 444 1000 500 500 333 1000 556 333 889 350 611 350 350 333 333 444 444 350 500 1000 333 980 389 333 722 350 444 722 250 333 500 500 500 500 200 500 333 760 276 500 564 333 760 333 400 564 300 300 333 500 453 250 333 300 310 500 750 750 750 444 722 722 722 722 722 722 889 667 611 611 611 611 333 333 333 333 722 722 722 722 722 722 722 564 722 722 722 722 722 722 556 500 444 444 444 444 444 444 667 444 444 444 444 444 278 278 278 278 500 500 500 500 500 500 500 564 500 500 500 500 500 500 500 500'.split(' ').map(Number) },};
// Codici da 128 a 159 della codifica WinAnsi; gli altri coincidono con Unicode.
const SPECIALI = new Map([...'€\0‚ƒ„…†‡ˆ‰Š‹Œ\0Ž\0\0‘’“”•–—˜™š›œ\0žŸ'].map((c, i) => [c, 128 + i]).filter(([c]) => c !== '\0'));
const SIMILI = { ł: 'l', Ł: 'L', đ: 'd', Đ: 'D', ħ: 'h', ı: 'i', '−': '-', '‐': '-', '‑': '-', '′': '\'', '″': '"', 'ʼ': '’' };
const NON_STAMPABILE = 'Nome non stampabile';

const byteDi = (c) => { const n = c.codePointAt(0); return (n >= 32 && n < 127) || (n >= 160 && n < 256 && n !== 173) ? n : SPECIALI.get(c); };
/**
 * Testo → stringa di byte WinAnsi. Una lettera assente dal carattere perde il segno (ć → c); se è di un altro alfabeto
 * diventa "?" (una sola per gruppo); emoji e segni invisibili spariscono. Mai caratteri sbagliati.
 */
export function inWinAnsi(testo) {
  let s = '';
  for (const c of String(testo).normalize('NFC').replace(/\s+/g, ' ')) {
    const parti = byteDi(c) !== undefined ? [c] : [...(SIMILI[c] ?? c.normalize('NFKD').replace(/\p{M}/gu, ''))];
    for (const x of parti) {
      const b = byteDi(x);
      if (b !== undefined) s += String.fromCharCode(b);
      else if (/[\p{L}\p{N}]/u.test(x) && !s.endsWith('?')) s += '?';
    }
  }
  s = s.replace(/ +/g, ' ').trim();
  return /[^? ]/.test(s) || !String(testo).trim() ? s : NON_STAMPABILE;
}
const largo = (s, stile, corpo) => { let t = 0; for (let i = 0; i < s.length; i++) t += CARATTERI[stile].larghezze[s.charCodeAt(i) - 32]; return t * corpo / 1000; };
/** Divide in righe larghe al massimo max; una parola troppo lunga si spezza. */
function aCapo(s, stile, corpo, max) {
  const righe = ['']; const sta = (x) => largo(x, stile, corpo) <= max;
  for (let parola of s.split(' ')) {
    const unita = righe.at(-1) ? `${righe.at(-1)} ${parola}` : parola;
    if (sta(unita)) { righe[righe.length - 1] = unita; continue; }
    if (righe.at(-1)) righe.push('');
    while (!sta(parola)) {
      let n = parola.length; while (n > 1 && !sta(parola.slice(0, n))) n--;
      righe[righe.length - 1] = parola.slice(0, n); righe.push(''); parola = parola.slice(n);
    }
    righe[righe.length - 1] = parola;
  }
  return righe;
}

// A4 in punti, con due colonne uguali.
const L = 595; const A = 842; const MARGINE = 48; const SPAZIO = 28;
const COLONNA = (L - 2 * MARGINE - SPAZIO) / 2;
const FONDO = A - 64;
const INCHIOSTRO = '.149 .133 .118'; const TENUE = '.42 .384 .349'; const LINEA = '.88 .84 .79'; const ACCENTO = '.647 .333 .239';

/**
 * Crea il PDF. → Uint8Array
 * sezioni: [{titolo, vuota: testo se non c'è niente, gruppi: [{nome, righe: [{nome, quantita, nota?}]}]}]
 */
export function creaPdf({ casa = '', titolo, data, sezioni }) {
  const pagine = []; let p; let y;
  const n = (x) => +x.toFixed(2);
  const scrivi = (s, x, sotto, stile, corpo, colore) => p.push(`BT /${stile} ${corpo} Tf ${colore} rg ${n(x)} ${n(A - sotto)} Td (${s.replace(/[\\()]/g, '\\$&')}) Tj ET`);
  const linea = (x, sotto, w, colore, spessore = 0.5) => p.push(`${colore} RG ${spessore} w ${n(x)} ${n(A - sotto)} m ${n(x + w)} ${n(A - sotto)} l S`);
  const nuovaPagina = () => { p = []; pagine.push(p); y = MARGINE; };

  nuovaPagina();
  if (casa) { y += 12; for (const r of aCapo(inWinAnsi(casa), 'testo', 11, L - 2 * MARGINE)) { scrivi(r, MARGINE, y, 'testo', 11, TENUE); y += 15; } y -= 3; }
  y += 24; scrivi(inWinAnsi(titolo), MARGINE, y, 'titolo', 28, INCHIOSTRO);
  y += 20; scrivi(inWinAnsi(data), MARGINE, y, 'testo', 11, TENUE);
  y += 12;

  for (const s of sezioni) {
    const blocchi = s.gruppi.flatMap((g) => [{ categoria: inWinAnsi(g.nome), alto: 26 }, ...g.righe.map((r) => preparaRiga(r, inWinAnsi(g.nome)))]);
    let i = 0;
    do {
      let TESTA = !s.titolo ? 12 : y > MARGINE ? 56 : 32;
      let prova = disponi(blocchi, i, FONDO - y - TESTA);
      // Poco spazio e la sezione non ci sta: meglio cominciarla in una pagina nuova.
      if (prova.fine < blocchi.length && FONDO - y - TESTA < 140) { nuovaPagina(); TESTA = 32; prova = disponi(blocchi, i, FONDO - y - TESTA); }
      if (!blocchi.length && FONDO - y - TESTA < 24) { nuovaPagina(); TESTA = 32; }
      if (prova.fine === blocchi.length) prova = bilancia(blocchi, i, FONDO - y - TESTA) ?? prova;
      if (s.titolo) {
        scrivi(inWinAnsi(i ? `${s.titolo} (segue)` : s.titolo), MARGINE, y + TESTA - 12, 'titolo', 18, INCHIOSTRO);
        linea(MARGINE, y + TESTA - 4, L - 2 * MARGINE, ACCENTO, 0.75);
      }
      y += TESTA;
      if (!blocchi.length) { scrivi(inWinAnsi(s.vuota), MARGINE, y + 14, 'testo', 10.5, TENUE); y += 24; }
      let fondo = y;
      prova.colonne.forEach((colonna, c) => {
        const x = MARGINE + c * (COLONNA + SPAZIO); let qui = y;
        for (const b of colonna) { disegnaBlocco(b, x, qui); qui += b.alto; }
        fondo = Math.max(fondo, qui);
      });
      y = fondo; i = prova.fine;
      if (i < blocchi.length) nuovaPagina();
    } while (i < blocchi.length);
  }

  function preparaRiga(r, categoria) {
    const quantita = String(r.quantita);
    const nome = aCapo(inWinAnsi(r.nome), 'testo', 10.5, COLONNA - largo(quantita, 'forte', 10.5) - 12);
    const nota = r.nota?.trim() ? aCapo(inWinAnsi(r.nota).replace(NON_STAMPABILE, 'Nota non stampabile'), 'testo', 9, COLONNA - 40) : [];
    return { nome, nota, quantita, di: categoria, alto: 6 + nome.length * 13 + nota.length * 12 };
  }
  function disegnaBlocco(b, x, sopra) {
    if (b.categoria) { scrivi(b.categoria, x, sopra + 20, 'forte', 9, TENUE); linea(x, sopra + b.alto, COLONNA, LINEA); return; }
    let r = sopra + 13;
    scrivi(b.nome[0], x, r, 'testo', 10.5, INCHIOSTRO);
    scrivi(b.quantita, x + COLONNA - largo(b.quantita, 'forte', 10.5), r, 'forte', 10.5, INCHIOSTRO);
    for (const t of b.nome.slice(1)) { r += 13; scrivi(t, x, r, 'testo', 10.5, INCHIOSTRO); }
    for (const t of b.nota) { r += 12; scrivi(t, x, r, 'testo', 9, TENUE); }
    linea(x, sopra + b.alto, COLONNA, LINEA);
  }

  pagine.forEach((q, k) => { p = q; const t = `Pagina ${k + 1} di ${pagine.length}`; scrivi(t, (L - largo(t, 'testo', 9)) / 2, A - 32, 'testo', 9, TENUE); });
  return componi(pagine, titolo);
}
/** Riempie due colonne alte al massimo h partendo dal blocco da. Una categoria non resta mai sola in fondo. */
function disponi(blocchi, da, h) {
  const colonne = [[], []]; let i = da;
  for (const c of colonne) {
    let usato = 0;
    if (blocchi[i]?.di) { c.push({ categoria: `${blocchi[i].di} (segue)`, alto: 26 }); usato = 26; }
    const primo = i;
    while (i < blocchi.length && usato + blocchi[i].alto + (blocchi[i].categoria ? blocchi[i + 1].alto : 0) <= h) { usato += blocchi[i].alto; c.push(blocchi[i++]); }
    if (i === primo) c.length = 0;
  }
  return { colonne, fine: i };
}
/** Colonne più basse possibile; se costa poco, senza dividere una categoria tra le due. */
function bilancia(blocchi, da, massimo) {
  let migliore = null; let limite = massimo;
  for (let h = 24; h <= limite; h += 4) {
    const q = disponi(blocchi, da, h);
    if (q.fine < blocchi.length) continue;
    const divisa = q.colonne[1][0]?.categoria.endsWith('(segue)');
    if (!migliore || !divisa) migliore = q;
    if (!divisa) break;
    if (limite === massimo) limite = Math.min(massimo, h * 1.3 + 40);
  }
  return migliore;
}
/** Scrive la struttura del file: oggetti, indice e coda. */
function componi(pagine, titolo) {
  const stili = Object.entries(CARATTERI);
  const primaPagina = 4 + stili.length;
  const oggetti = [
    '<< /Type /Catalog /Pages 2 0 R /Lang (it-IT) /ViewerPreferences << /DisplayDocTitle true >> >>',
    `<< /Type /Pages /Count ${pagine.length} /Kids [${pagine.map((_, i) => `${primaPagina + i * 2} 0 R`).join(' ')}] /MediaBox [0 0 ${L} ${A}] /Resources << /Font << ${stili.map(([k], i) => `/${k} ${4 + i} 0 R`).join(' ')} >> >> >>`,
    `<< /Title <FEFF${[...titolo].map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('')}> /Producer (HM) >>`,
    ...stili.map(([, f]) => `<< /Type /Font /Subtype /Type1 /BaseFont /${f.nome} /Encoding /WinAnsiEncoding >>`),
    ...pagine.flatMap((p, i) => { const s = p.join('\n'); return [`<< /Type /Page /Parent 2 0 R /Contents ${primaPagina + i * 2 + 1} 0 R >>`, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`]; }),
  ];
  let file = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const inizi = [];
  oggetti.forEach((o, i) => { inizi.push(file.length); file += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const indice = file.length;
  file += `xref\n0 ${oggetti.length + 1}\n0000000000 65535 f \n${inizi.map((x) => `${String(x).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${oggetti.length + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${indice}\n%%EOF\n`;
  return Uint8Array.from(file, (c) => c.charCodeAt(0));
}
