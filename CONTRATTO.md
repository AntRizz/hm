# Contratto tra i thread

App web senza dipendenze né compilazione: moduli ES in `app/`, pubblicata su GitHub Pages sotto `/hm/` (usare solo percorsi relativi). Prove: Node 22 (`node --test`) e Playwright globale. Codice e commenti in italiano; nei commenti si citano i codici dei requisiti. Specifica: `docs/SPECIFICHE.md`; decisioni di Anto e del capo progetto: `DECISIONI.md`, che **prevale** sulla specifica.

## File e proprietari

| File | Chi |
| --- | --- |
| `app/index.html`, `app/css/base.css`, `app/js/{app,dati,formato,luoghi,disposizione,illustrazione,ui,icone,annullabile}.js`, `test/aiuto.mjs`, `test/dati.test.mjs`, `scripts/server.mjs`, i file `.md` | capo progetto: **non modificarli**. Se serve un cambiamento, scrivilo nella consegna |
| `app/js/catalogo.js`, `app/js/forme.js`, `app/img/**`, `scripts/disegni/**`, `test/catalogo.test.mjs`, `docs/LICENZE-IMMAGINI.md` | thread 1 |
| `app/js/griglia.js`, `app/js/consumo.js`, `app/css/griglia.css`, `test/griglia.test.mjs`, `test/consumo.test.mjs` | thread 2 |
| `app/js/scene/{frigorifero,dispensa}.js`, `app/css/frigo-dispensa.css`, `test/frigo-dispensa.test.mjs` | thread 3 |
| `app/js/scene/{bagno,lavanderia}.js`, `app/css/bagno-lavanderia.css`, `test/bagno-lavanderia.test.mjs` | thread 4 |
| `app/js/inserimento.js` (e `app/js/inserimento/*.js`), `app/css/inserimento.css`, `test/inserimento.test.mjs` | thread 5 |
| `app/js/lista.js`, `app/css/lista.css`, `test/lista.test.mjs` | thread 6 |
| `app/js/{strumenti,offline,pdf}.js`, `app/js/vendor/**`, `app/css/strumenti.css`, `app/sw.js`, `app/manifest.webmanifest`, `app/icone/**`, `scripts/pubblica.mjs`, `.github/workflows/**`, `test/strumenti.test.mjs`, `test/offline.test.mjs` | thread 7 |

I file oggi "PROVVISORIO" vanno sostituiti dal proprietario. Tutti lavorano nella stessa cartella nello stesso momento: niente `git` che scriva (commit, stash, checkout, reset); i commit li fa il capo progetto. File temporanei solo in `/tmp/<thread>/`.

## Dati (`dati.js`)

```
prodotto: { id, catalogoId | null, nome, ill: null | {forma, colore, simbolo}, luogo, categoria, quantita, nota }
voce:     { id, prodottoId, quantita, nota, stato: 'da-comprare' }
```
- `quantita` 0 = finito: non si vede sulla mensola, i dati restano (LIS-12). Una voce comprata esce subito dalla lista, quindi lo stato salvato è sempre `da-comprare`.
- Stesso prodotto = stesso nome (senza badare a maiuscole e accenti) nello stesso luogo.
- Leggere: `prodottiDi(luogo)`, `prodotto(id)`, `prodottiPersonali()`, `giaPresente(nome, luogo)`, `vociLista()` (ogni voce ha `.prodotto`), `voce(id)`, `voceDi(prodottoId)`, `voceDiCatalogo(id)`, `casa()`, `ciSonoDati()`. Gli oggetti letti non si modificano.
- Scrivere: `aggiungi(origine, luogo, n)`, `consuma(id, n)`, `modificaProdotto(id, campi)`, `eliminaProdotto(id)`, `aggiungiALista(id, n)`, `aggiungiNuovoALista(origine, luogo, n)`, `modificaVoce(id, {quantita, nota})`, `segnaComprata(id)`, `togliDallaLista(id)`, `impostaCasa(nome)`, `cancellaTutto()`, `importa(pacchetto, 'unisci'|'sostituisci')`. Salvano da sole (DAT-1) e lanciano `Error` se i valori non sono validi. `origine` = `{catalogoId}` oppure `{nome, categoria, ill}`.
- Quasi tutte restituiscono un `token`: `avvisoAnnullabile(testo, token)` di `annullabile.js` mostra "Annulla" per 5 secondi.
- `osserva(f)`: f viene chiamata dopo ogni modifica; ogni pannello si ridisegna così.
- `formato.js`: `testoScorte()`, `testoLista()`, `testoCopia()`, `leggiTesto(t)`, `leggiCopia(t)` (lanciano `ErroreFormato` con il messaggio per l'utente), `riassumi(pacchetto)`.

## Catalogo e disegni

- `CATALOGO`: `{ id, nome, completo, luogo, categoria, img, aCapo? }`. **Gli `id` non cambiano mai.** `nome` = mostrato, abbreviato se lungo; `completo` = nome della specifica, usato anche dalla ricerca; `aCapo` = `nome` con trattini morbidi `\u00AD` se una parola non entra in 76 px a Inter 14 px; `img` → `app/img/p/<img>.webp`.
- Immagini: 256×256 WebP trasparente, soggetto centrato in orizzontale e appoggiato in basso (4 px dal bordo inferiore), ingombro massimo 240 px, ombra non inclusa.
- `forme.js`: `FORME` (11), `COLORI`, `SIMBOLI` per i prodotti personali. File `img/forme/<forma>-<colore>.webp` e `img/simboli/<simbolo>.webp` (128×128). Gli id provvisori `flacone`, `azzurro`, `fiore` restano validi.
- `disegno(p)`, `disegnoPersonale(ill)`, `nomeMostrato(p)` di `illustrazione.js`: unico modo di mostrare un prodotto.

## Pannelli

Ogni modulo di pannello restituisce `{ elemento, mostra(), nascondi() }`. `app.js` crea il pannello alla prima apertura, poi lo tiene in pagina con `hidden`.

- `creaPannelloLuogo(luogo, scena)` in `griglia.js` (thread 2).
- `creaPannelloLista()` in `lista.js` (thread 6).
- `apriAggiungi({ luogo, perLista = false })`, `apriModifica(prodottoId)`, `apriPrimoAvvio()` in `inserimento.js` (thread 5). Con `perLista: true` il prodotto scelto va in lista con `aggiungiNuovoALista`, non nel luogo.
- `apriImpostazioni()`, `condividiLista()` in `strumenti.js` (thread 7).
- `apriGuida()` in `guida.js`; `app.js` le dà il cambio di pannello con `preparaGuida(vaiA)`.

### Struttura di un luogo

```
section.luogo.luogo--<id>
  div.spazio                      riempie l'altezza libera, centra il mobile, padding laterale --margine
    div.posizione                 indicatore sottile nel margine, solo con più di 4 mensole
    div.mobile                    cornice, FERMA. Ci dipinge la scena (fianchi, sfondo interno, bordo)
      [scena.sopra()]             elemento fermo sopra la vista (cappello, luce, cornicione), facoltativo
      div.vista                   finestra con 4 mensole esatte, overflow nascosto; --riga = altezza di una mensola in px interi
        ul.nastro                 si muove con transform
          li.mensola.mensola--<zona>   zona: ripiano | cassetto | congelatore; altezza --riga
            div.mensola__posti         4 colonne uguali, disegni appoggiati in basso
              button.posto[data-id] > span.posto__disegno     oppure span.posto.posto--vuoto
            div.mensola__piano         il ripiano: la scena decide spessore e colore (altezza fissa, multipla di 4)
            div.mensola__nomi          4 colonne: span.targa > b.targa__quantita + span.targa__nome
        div.invito                luogo vuoto: h2 + p, testi da scena.invito (DES-10)
      [scena.sotto()]             elemento fermo sotto la vista (zoccolo, piedini), facoltativo
  div.striscia                    72 px: pulsante "Aggiungi prodotto", oppure comandi del prodotto selezionato
```
- `SCENA` esportata da `scene/<luogo>.js`: `{ invito: {titolo, testo}, sopra?: () => Element, sotto?: () => Element }`. La scena dipinge con CSS su queste classi, sempre sotto `.luogo--<id>`; geometria della griglia, scorrimento e trascinamento sono di `griglia.css`. `sopra` + `sotto` insieme al massimo 32 px a 360 px di larghezza. Tutto simmetrico (STI-1).
- `griglia.css` definisce su `.mobile` le misure comuni `--nomi`, `--piano`, `--fianco` e la posizione dell'invito: le scene le cambiano solo dove serve, senza ripeterle.
- `disponi(luogo, prodotti)` in `disposizione.js` dà le mensole con le zone, già completate fino a 4.
- Zona di consumo: `luogoDi(luogo).consumo` = `tavola` (forchetta e coltello) o `casa`.
- Quando la striscia mostra i comandi del prodotto selezionato, `document.body` ha la classe `striscia-in-uso`: l'avviso "Annulla" si alza.

## Stile

- Colori, distanze, caratteri, durate: solo variabili di `base.css`. Distanze multiple di 4 px. Testo minimo `--t-piccolo` (14 px). Pesi: Inter 400 e 500, Source Serif 4 500 per i titoli. I colori dei mobili sono definiti nei CSS delle scene.
- Componenti: `ui.js` (`el`, `icona`, `pulsante`, `pulsanteIcona`, `contatore`, `campoTesto`, `apriFoglio`, `chiedi`, `conferma`, `avviso`, `plurale`, `riduciMovimento`). Non crearne di simili.
- Aree toccabili almeno 48×48. Contrasto 4,5:1. Transizioni 150-300 ms, `prefers-reduced-motion` rispettato. Niente testi che spiegano l'ovvio (STI-14).
- I nomi scritti dall'utente si inseriscono solo come testo (`testo:` di `el`), mai come HTML.

## Prove

`test/aiuto.mjs`: `apriHM({dati, pannello, schermo})`, `dito(pagina)` (tocchi veri), `datiSalvati`, `centro`, `pausa`. Ogni `test()` porta nel nome i codici di prova e requisito (es. `T3 CON-4: …`). Ogni file deve finire in circa un minuto: un browser per file, più prove in parallelo dove si può. `errori` della pagina deve restare vuoto. `HM_APP=<cartella>` prova un'altra copia dell'app, per esempio quella pubblicata.

## Consegna di ogni thread

File modificati; requisiti coperti; prove eseguite con esito reale; problemi rimasti e cambiamenti chiesti ai file comuni.
