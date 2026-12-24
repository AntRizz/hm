# Prove

T1-T33 vengono dalla specifica; da T34 in poi sono aggiunte, almeno una per ogni requisito che non ne aveva. Gli esiti stanno in `STATO.md`.

| Prova | Situazione | Azione | Risultato atteso | Requisiti |
| --- | --- | --- | --- | --- |
| T1 | App appena installata | Apro HM e salto il nome | Vedo un pannello, senza login | AVV-1, AVV-3 |
| T2 | Frigorifero vuoto | Aggiungo 5 mele | Vedo la mela con quantità 5 | INS-1, INS-2, INS-3, INS-4 |
| T3 | 5 mele | Trascino la mela sul tavolo | Restano 4 mele | CON-1, CON-2, CON-4, CON-6 |
| T4 | 4 mele | Seleziono 2 e trascino | Restano 2 mele | CON-4, CON-5 |
| T5 | 2 mele | Rilascio la mela fuori dal cerchio | Restano 2 mele, la mela torna al suo posto | CON-8 |
| T6 | 2 mele | Provo a selezionarne 3 | Il massimo selezionabile è 2 | CON-7 |
| T7 | 2 mele | Consumo 2 mele | La mela lascia il frigo e compare una sola volta in lista | LIS-1, LIS-7, LIS-12 |
| T8 | Mela appena finita | Tocco “Annulla” entro 5 secondi | Tornano 2 mele e la voce sparisce dalla lista | CON-9 |
| T9 | 1 ammorbidente in Lavanderia | Lo trascino sull’icona della casa | Va a 0 e compare in lista | CON-3, LIS-1 |
| T10 | Ammorbidente in lista | Scelgo 2 e scrivo “da 1 litro” | Vedo quantità 2 e la nota sotto il nome | LIS-3, LIS-4, LIS-5, LIS-6 |
| T11 | Voce di T10 | La segno come comprata | Sparisce dalla lista e in Lavanderia ce ne sono 2 | LIS-9, LIS-10 |
| T12 | Dati presenti | Chiudo l’app, attivo la modalità aereo, riapro | Ritrovo tutto e posso consumare un prodotto | DAT-1, DAT-2 |
| T13 | Dati presenti | Esporto, cancello i dati dell’app, importo | Ritrovo prodotti, quantità e note | DAT-3 |
| T14 | Dati presenti | Importo un file non valido | Vedo un errore e i dati restano intatti | DAT-4 |
| T15 | 4 luoghi con prodotti | Scorro i pannelli uno dopo l’altro | Riconosco ogni mobile e lo stile è lo stesso | PAN-2, PAN-3, PAN-4, PAN-5, DES-1, DES-4 |
| T16 | A ha prodotti in tutti e 4 i luoghi | Esporto in PDF | Il PDF contiene ogni prodotto con la quantità giusta, diviso per luogo | STR-1, STR-2, STR-3 |
| T17 | A ha scorte, B è vuota | Invio il testo delle scorte e lo importo in B | B ha gli stessi prodotti, quantità e luoghi di A | STR-4, STR-5, STR-14 |
| T18 | A ha una lista con note, B è vuota | Condivido la lista e la importo in B | B ha le stesse voci, quantità e note | STR-6, STR-7 |
| T19 | B ha già dei dati | Importo il testo di A | B mostra l’anteprima e chiede se sostituire o unire | STR-10, STR-11 |
| T20 | B ha già dei dati | Importo un testo tagliato a metà | B spiega l’errore e i dati restano intatti | STR-12 |
| T21 | A e B hanno la stessa lista | Tolgo una voce in A | La lista di B non cambia | STR-7 |
| T22 | Prova di stile pronta | Guardo 6 emoji e 6 contenitori affiancati | Sembrano della stessa raccolta e li approvo | DES-2, DES-3, DES-5, DES-6 |
| T23 | Catalogo completo | Conto i prodotti di ogni luogo | Sono 150 per luogo e nessuno è senza illustrazione | DES-2, DES-5 |
| T24 | Catalogo aperto | Cerco “ammorbidente” | Lo trovo, con un flacone riconoscibile e il nome sotto | INS-5, DES-5, DES-13 |
| T25 | Pannello appena aperto | Guardo lo schermo senza toccarlo | Vedo 16 prodotti su 4 mensole intere | SCR-1, SCR-12 |
| T26 | Mensole 1-4 visibili | Scorro 20 volte con forza diversa | Ogni volta si ferma con 4 mensole intere | SCR-4, SCR-5, SCR-7 |
| T27 | Mensole 1-4 visibili | Scorro lentamente e rilascio a metà mensola | Si allinea con un movimento unico e morbido | SCR-2, SCR-3, SCR-6 |
| T28 | Mensole 1-4 visibili | Scorro fino in fondo | Vedo l’ultima mensola, con 2 prodotti, per intero | SCR-4, SCR-9 |
| T29 | Una mensola qualsiasi | Tengo premuto un prodotto e lo trascino | Parte il trascinamento e le mensole restano ferme | CON-10 |
| T30 | Ogni luogo aperto a 360 px | Misuro margini e celle | Destra e sinistra sono uguali, illustrazioni centrate | STI-1, STI-2, STI-3 |
| T31 | 5 pannelli affiancati in immagini | Confronto caratteri, colori, icone e pulsanti | Sono gli stessi ovunque | DES-1, STI-4, STI-5, STI-7 |
| T32 | App vuota | Aggiungo, consumo fino a 0, compro dalla lista | Il prodotto torna al suo posto con la quantità comprata | INS-1, CON-4, LIS-1, LIS-10 |
| T33 | Progetto finito | Confronto l’elenco dei requisiti con la tabella degli esiti | Nessun requisito approvato manca o è senza esito | Tutti |
| T34 | Primo avvio | Scrivo "Casa Blu" e confermo | "Casa Blu" appare sopra il titolo; con un nome lungo il titolo resta intero | AVV-2, AVV-4 |
| T35 | Uso la Lavanderia | Chiudo e riapro HM | Si apre la Lavanderia | AVV-5 |
| T36 | App aperta | Tocco ognuna delle 5 voci della barra | Ogni pannello si apre con un tocco; la Lista è un elenco | PAN-1, PAN-6, PAN-7 |
| T37 | 30 e 90 prodotti nello stesso luogo | Confronto la grandezza dei disegni | È identica; le mensole in più si raggiungono scorrendo | PAN-8 |
| T38 | Mensole in movimento veloce | Tocco lo schermo e sollevo | Il movimento si ferma sotto il dito e si allinea | SCR-8 |
| T39 | 50 prodotti | Scorro e guardo intestazione, barra e cornice | Non si muovono | SCR-10 |
| T40 | 3 prodotti | Guardo il luogo | 4 mensole, posti liberi vuoti | SCR-11 |
| T41 | Mensole 5-8 visibili | Cambio pannello e torno | Ritrovo le mensole 5-8 | SCR-13 |
| T42 | Prodotto assente dal catalogo | Lo creo con nome, forma, colore e simbolo | Appare nel luogo con quel disegno e quel nome | INS-6 |
| T43 | Scelgo il latte dal catalogo | Guardo il luogo proposto e lo cambio in Dispensa | Propone Frigorifero; finisce in Dispensa | INS-7 |
| T44 | 3 mele in frigorifero | Aggiungo altre 2 mele | Una sola mela con quantità 5 | INS-8 |
| T45 | Un prodotto presente | Ne correggo quantità, nome e luogo | I tre dati cambiano; se si unisce a uno uguale le quantità si sommano | INS-9 |
| T46 | Un prodotto presente | Lo elimino | Sparisce e non è in lista; "Annulla" lo riporta | INS-10 |
| T47 | 3 yogurt | Tocco lo yogurt, scelgo 2, premo "Consuma" | Resta 1 yogurt | CON-11 |
| T48 | 1 olio | Lo apro e guardo i comandi | Solo numeri interi; resta 1 finché non lo consumo | CON-12 |
| T49 | Mele presenti | Le aggiungo a mano in lista | La voce c'è e in frigorifero le mele restano | LIS-8 |
| T50 | Voce comprata che aveva una nota | Finisco di nuovo il prodotto | La voce nuova ripropone la nota | LIS-11 |
| T51 | Testo delle scorte pronto | Tocco "Copia" e poi "Invia" | Il testo è negli appunti; si apre il menu del telefono | STR-8 |
| T52 | Testo scorte e testo lista | Li incollo nello stesso campo | HM riconosce ciascuno | STR-9 |
| T53 | Testo con versione 2 | Lo importo | Rifiuto con invito ad aggiornare; il testo creato ha HM1 | STR-13 |
| T54 | Trascinamento in corso | Entro ed esco dal cerchio | Il disegno segue il dito, il cerchio si evidenzia solo quando è raggiunto | DES-7 |
| T55 | Ogni schermata a 360 px | Misuro le aree toccabili | Tutte almeno 48×48 | DES-8 |
| T56 | Ogni schermata a 360 px | Misuro i testi | Tutti almeno 14 px, in italiano | DES-9 |
| T57 | Luogo vuoto | Lo apro | Mobile vuoto e invito ad aggiungere | DES-10 |
| T58 | App pubblicata | Elenco le risorse richieste | Nessuna richiesta ad altri siti; disegni inclusi, nessuna emoji di sistema | DES-11, DAT-5 |
| T59 | 600 disegni | Li guardo tutti | Nessun marchio o confezione reale | DES-12 |
| T60 | Codice CSS | Controllo distanze e famiglie di caratteri | Multipli di 4 px; 2 famiglie, 3 spessori; file inclusi con licenza | STI-6, STI-8, STI-9 |
| T61 | Ogni schermata | Calcolo il contrasto dei testi | Almeno 4,5:1; un solo accento, fondo chiaro | STI-10, STI-11 |
| T62 | Codice CSS e JS | Controllo le durate; poi attivo "riduci animazioni" | 150-300 ms; con la riduzione quasi istantanee | STI-12, STI-13 |
| T63 | Ogni schermata | Cerco elementi superflui | Ogni testo e pulsante serve all'azione in corso | STI-14 |
| T64 | App pubblicata | Controllo i requisiti di installazione | Manifest, icone e service worker validi | QUA-1 |
| T65 | 360 px e tablet da 13 pollici, nei due versi | Apro ogni pannello | Nessuno scorrimento orizzontale; griglia intera e centrata | QUA-2, QUA-3 |
| T66 | 200 prodotti, processore rallentato 4 volte | Apro HM | Primo pannello entro 2 secondi | QUA-4 |
| T67 | 50 prodotti nello stesso luogo, processore rallentato 4 volte | Trascino e scorro | Fotogrammi regolari | QUA-5 |
| T68 | Impostazioni | Cambio nome della casa; cancello tutto | Nome aggiornato; dopo la conferma l'app è vuota | Decisione di Anto 15 |
| T69 | Tre prodotti finiti in luoghi diversi | Apro la Lista | Leggo il nome di ognuno, divisi per luogo | LIS-2 |
