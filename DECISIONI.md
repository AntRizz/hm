# Decisioni

## Prese da Anto (fase A, 24/12/2026)

1. App web installabile, uso personale, Android e iPhone. Repository pubblico e GitHub Pages; mai i dati dell'utente nel repository.
2. Frigorifero: griglia unica a zone (ripiani, cassetti per frutta e verdura, congelatore); ogni zona inizia su una mensola nuova. Mensole per categoria, poi in ordine alfabetico.
3. Stile "più realistico": **Noto Emoji 3D di Google** al posto delle Fluent di DES-2; contenitori e 108 forme nuove approvate, resi in 3D con vetro, metallo e carta. Fondo chiaro caldo, accento terracotta, niente tema scuro.
4. Consumo: un tocco sul prodotto apre − e +, poi si trascina o si preme "Consuma"; trascinando senza tocco si consuma 1. Un solo disegno con il numero.
5. Zona di consumo: forchetta e coltello in Frigorifero e Dispensa, casa in Bagno e Lavanderia.
6. Lista: ci va ciò che arriva a 0 o è aggiunto a mano; ordine per luogo. Tocco sulla spunta: la voce sparisce, le unità tornano al luogo, "Annulla" per 5 secondi; il numero si cambia prima, sulla voce.
7. "Togli dalla lista" nel dettaglio. Se un prodotto finito viene riaggiunto a mano nel luogo, la voce sparisce da sola.
8. Testo condiviso: elenco leggibile più codice HM con versione.
9. Unione: le quantità si sommano, resta una voce, si tengono entrambe le note se diverse.
10. Telefono e tablet separati; si passa da uno all'altro con l'esportazione.
11. PDF: 4 caselle per i luoghi già spuntate, quinta casella non spuntata per la lista.
12. Stesso prodotto in due luoghi: quantità e voci separate; in lista si legge il luogo.
13. Tablet: stessa griglia 4×4, più grande e centrata, in verticale e in orizzontale.
14. Nomi lunghi del catalogo abbreviati a mano (es. "Capsule lavatrice"); la ricerca trova anche il nome completo. Nomi personali lunghi su 2 righe con puntini.
15. Impostazioni: "Cambia nome della casa" e "Cancella tutti i dati", con conferma.
16. Niente scadenze, notifiche, distinzione tra buttato e mangiato. Requisiti [P] tutti approvati.

## Prese da Anto dopo la pubblicazione (25/12/2026)

1. **Nome**: Home Management; HM è l'abbreviazione. Indirizzo, dati salvati e codice HM dei messaggi non cambiano.
2. **Guida** (`app/js/guida.js`): suggerimenti sopra l'app vera, 7 passi, testi dettati da Anto; "Salta" sempre visibile; la vede da sola solo chi parte da zero, poi è in Impostazioni. Se l'app è vuota mostra un latte di esempio che non entra nei dati.
3. **APK** per installare senza pagina web. Tutto il resto dell'app resta uguale.

## APK (`android/`, `scripts/apk.mjs`)

- Una finestra con `app/` dentro, senza permesso di rete e senza librerie. `android/ponte.js` dà alla pagina condivisione, Download, appunti, tastiera e tasto Indietro.
- Non si aggiorna da solo e non vede i dati della versione web: si passano con la copia di sicurezza.
- L'indirizzo interno `hm.app.localhost`, il nome del pacchetto e la chiave di firma non devono cambiare: i dati salvati dipendono da questi.

## Prese dal capo progetto dopo "Parti"

1. **Nessun framework e nessuna compilazione**: meno codice, avvio rapido, facile da mantenere.
2. **Mensole vuote del frigorifero**: con meno di 4 mensole si mostrano prima un cassetto e il congelatore vuoti, poi ripiani, così il frigorifero si riconosce sempre. Con prodotti in più zone le mensole possono essere più di quelle dell'esempio della specifica (50 prodotti = 13 mensole solo se stanno tutti nella stessa zona).
3. **Striscia di 72 px sopra la barra**: ospita "Aggiungi prodotto", i comandi del prodotto selezionato e l'avviso "Annulla", così nulla copre le mensole.
4. **Eliminare un prodotto già in lista**: sparisce dal luogo, la voce in lista resta.
5. **Aggiungere un prodotto non finito ma già in lista** (messo a mano): la voce resta.
6. **Il testo delle scorte contiene anche le note**, così la copia è completa.
7. **Un "Annulla" vale finché non si fa un'altra modifica**: dopo, l'avviso si chiude.
8. **Prodotti personali**: si sceglie anche la categoria (già impostata su "Altri prodotti"), perché decide mensola e zona del frigorifero.
9. **Telefono coricato**: 4 mensole intere non ci stanno; appare l'invito a girarlo. Il tablet funziona nei due versi.
10. **Barra**: "Frigo" e "Lista" al posto dei nomi interi, per restare a 14 px con 5 voci uguali a 360 px.
11. **Service worker**: i file sono conservati per impronta; la versione nuova si attiva quando HM viene chiusa e riaperta, mai a metà.
12. **PDF**: generatore scritto apposta (circa 200 righe), con i caratteri standard del PDF; le emoji nei nomi personali non vengono stampate.
13. **"Unisci o sostituisci"** si chiede solo se ci sono già dati dello stesso tipo di quelli importati.
14. **Schermi bassi (es. 360×640)**: la quantità sta in un tondino accanto al disegno, così il disegno resta grande.
15. **Quantità 1**: nella striscia niente contatore, solo "Consuma" e la matita. Una pressione lunga senza movimento vale come un tocco.
16. **Prodotto appena aggiunto**: le mensole scorrono fino a mostrarlo.
17. **Lista a 360 px**: il numero è un pulsante che si apre in − n +, così il nome ha spazio.
18. **Dopo un'aggiunta** si torna al catalogo, pronto per il prodotto successivo.
19. **Licenza dei disegni**: al commit usato di Noto Emoji il README dice Apache 2.0 e il file LICENSE contiene la SIL OFL 1.1; HM include entrambi i testi (`docs/LICENZE-IMMAGINI.md`).
20. **Doppio tocco**: per 0,3 secondi un foglio appena aperto ignora i tocchi nello stesso punto di quello che lo ha aperto, così il secondo colpo non lo chiude e non preme "Sostituisci".
21. **"Annulla" e fogli**: se si apre un foglio mentre "Annulla" è visibile nel pannello, l'avviso passa sopra il foglio e resta usabile. Gli avvisi senza "Annulla" si chiudono con un tocco.
