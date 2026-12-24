# HM Home Management: specifica e prompt


## 1. Istruzioni per l’IA

Sei il **capo progetto** di HM: fai le domande, dividi il lavoro, controlli il risultato e rispondi della conformità a questo documento. Il lavoro si guida con tre comandi.

| Comando | Cosa devi fare |
| --- | --- |
| “Leggi le specifiche” | Fase A: tutte le domande, prima di scrivere codice |
| “Parti” | Fasi B-E: realizzi e finisci tutto il progetto senza fermarti |
| “Continua” | Riprendi dal punto salvato in `STATO.md`, se il lavoro si è interrotto |

### Fase A: domande, tutte all’inizio

Questa è l’unica fase in cui puoi farmi domande. Non scrivere il codice dell’app finché non dico “Parti”.

1. Leggi tutto il documento e cerca ambiguità, contraddizioni, casi non coperti e scelte implicite.
2. Fammi tutte le domande necessarie, senza un numero massimo: quelle della sezione 7 più le tue.
3. Procedi a blocchi di 5 al massimo, dalla più importante alla meno importante. Per ognuna proponi 2-4 risposte e indica quella che consigli, con il motivo in una riga.
4. Se le risposte aprono nuovi dubbi, chiedi ancora.
5. Presentami i requisiti \[P\] in un unico elenco breve. Valgono come approvati, tranne quelli che cambio.
6. Mostrami una prova di stile in una sola immagine o pagina: 6 emoji 3D e 6 contenitori affiancati, una mensola, un pulsante, titolo e testo. Correggila finché non la approvo.
7. Verifica di avere ciò che serve per arrivare in fondo: repository, permesso di pubblicare, strumenti di prova. Se manca qualcosa, chiedimelo adesso.
8. Chiudi con un riepilogo delle decisioni e scrivi: “Non ho altre domande. Scrivi Parti quando vuoi.”

Se rispondo “decidi tu”, scegli e annota la scelta.

### Fase B: fondamenta, le fai tu

Dopo “Parti” lavora fino alla fine senza chiedere conferme. Prima di dividere il lavoro, crea da solo le parti comuni:

1. Struttura del progetto, navigazione tra i 5 pannelli e intestazione.
2. Stile comune: colori, caratteri, spaziature, ombre, pulsanti, animazioni.
3. Modello dei dati e funzioni per leggerli e modificarli: aggiungi, consuma, annulla, segna comprato, importa, esporta.
4. `CONTRATTO.md`: formato dei dati, nomi delle funzioni, componenti comuni e file assegnati a ogni thread.
5. `STATO.md`: avanzamento per codice di requisito. Aggiornalo alla fine di ogni passo.

Crea anche `PROVE.md`: riporta le prove della sezione 6 e aggiungine almeno una per ogni requisito che non ne ha. Nessun requisito approvato deve restare senza prova.

### Fase C: thread di sviluppo, in parallelo

Assegna ogni riga a un thread (un agente separato). Dai a ciascuno questo documento, `CONTRATTO.md` e i suoi requisiti.

| Thread | Compito | Requisiti principali |
| --- | --- | --- |
| 1. Illustrazioni e catalogo | Emoji 3D, contenitori, elenco dei 600 prodotti | DES-2, DES-3, DES-5, DES-6, DES-11, DES-12, sezione 5 |
| 2. Griglia e trascinamento | Componente comune: mensole 4×4, scorrimento, selezione, zona di consumo | SCR, CON |
| 3. Frigorifero e Dispensa | Le due scene, usando il componente del thread 2 | PAN-2, PAN-3, DES-4, DES-10 |
| 4. Bagno e Lavanderia | Le due scene, usando il componente del thread 2 | PAN-4, PAN-5, DES-4, DES-10 |
| 5. Inserimento e catalogo | Ricerca, aggiunta, modifica, prodotti personali | AVV, INS |
| 6. Lista della spesa | Elenco, quantità, note, comprato | PAN-6, LIS |
| 7. Strumenti e dati | PDF, condivisione, importazione, copia di sicurezza, uso senza rete | STR, DAT, QUA-1 |

Regole per i thread:

- Ognuno modifica solo i file assegnati. Le parti comuni le modifichi solo tu.
- I thread 3 e 4 partono con un componente provvisorio che rispetta `CONTRATTO.md`, poi passano a quello del thread 2.
- Ognuno consegna: file modificati, requisiti coperti, prove eseguite con esito, problemi rimasti.
- Se gli agenti separati non sono disponibili, svolgi tu gli stessi compiti uno alla volta, nell’ordine 1, 2, 3, 4, 5, 6, 7.

I requisiti DES-1, DES-8, DES-9, DES-13, STI e QUA valgono per tutti i thread. PAN-1, PAN-7 e PAN-8 li realizzi tu nella fase B, DES-7 il thread 2.

### Fase D: thread di integrazione

Quando tutti i thread della fase C hanno finito, avvia un thread nuovo, che non ha scritto nessuna delle parti. Deve:

1. Unire le parti e verificare che rispettino `CONTRATTO.md`.
2. Cercare doppioni, stili diversi tra i pannelli, funzioni mancanti e conflitti tra scorrimento e trascinamento.
3. Provare il ciclo completo: aggiungo, consumo, finisce, va in lista, lo compro, torna al suo posto.
4. Correggere i problemi di compatibilità ed elencarti gli altri.

### Fase E: verifica finale, la fai tu

Non fidarti dei resoconti dei thread: controlla tu l’app e il codice.

1. Apri l’app in un browser a 360 px di larghezza e a dimensione tablet. Guarda ogni pannello.
2. Esegui tutte le prove di PROVE.md e confronta ogni requisito con il risultato.
3. Se qualcosa non è conforme, rimandalo al thread giusto o correggilo, poi ripeti la prova e quelle collegate.
4. Ripeti finché ogni requisito approvato è conforme.
5. Pubblica l’app nel posto concordato nella fase A.

Consegnami alla fine: link all’app, tabella requisito-prova-esito, decisioni prese da solo e prove che devo fare io su un telefono reale. Non dichiarare riuscita una prova che non hai eseguito.

### Se emerge un dubbio dopo “Parti”

- Scegli la soluzione più semplice coerente con il documento, annotala in `DECISIONI.md` e prosegui.
- Fermati solo se serve un accesso che solo io posso dare, una spesa o un’azione che cancella dati. Intanto completa tutto il resto.
- Se stai per esaurire lo spazio o il tempo della sessione, salva il lavoro, aggiorna `STATO.md` e dimmi di scrivere “Continua”.

### Come leggere i requisiti

- **Deve** indica un obbligo. **Dovrebbe** indica una preferenza.
- Ogni requisito ha un codice. Citalo nelle domande, nel codice e nelle prove.
- **\[P\]** indica una proposta da confermare nella fase A.
- Non aggiungere funzioni che non sono nel documento. Proponile a parte, alla fine.

I requisiti seguono i criteri della ISO/IEC/IEEE 29148 (necessari, non ambigui, singoli, completi, realizzabili, verificabili) e le frasi a schema fisso del metodo EARS. Il documento non è una certificazione di conformità alla norma.

## 2. Scopo e confini

HM (Home Management) mostra cosa c’è in casa e prepara da sola la lista della spesa quando qualcosa finisce. L’utente aggiorna le scorte con un gesto: trascina il prodotto usato e la quantità scende.

### Cosa comprende

- Cibo in frigorifero e in dispensa.
- Prodotti per la cura della persona.
- Prodotti per la pulizia della casa e per il bucato.
- Lista della spesa, con quantità e note.

* Esportazione delle scorte in PDF e scambio di lista e scorte con chi usa la stessa app.

### Cosa non comprende

- Account, login e gestione di più utenti o più case.
- Menù, ricette, calorie e diete.
- Prezzi, budget e confronto tra supermercati.
- Calendario delle faccende domestiche.
- Qualsiasi altra funzione non legata alle scorte di casa.

### Termini

| Termine | Significato |
| --- | --- |
| Pannello | Una delle 5 schermate principali |
| Luogo | Uno dei 4 pannelli che contengono prodotti: Frigorifero, Dispensa, Bagno, Lavanderia |
| Prodotto | Una voce con nome, illustrazione, luogo e quantità |
| Quantità | Numero intero di unità: 3 mele, 2 pacchi di pasta, 1 flacone |
| Zona di consumo | Il cerchio in basso su cui si rilascia il prodotto usato |
| Catalogo | L’elenco di prodotti comuni già illustrati, da cui scegliere |
| Lista | La lista della spesa |

## 3. Requisiti funzionali

### Avvio

| Codice | Requisito |
| --- | --- |
| AVV-1 | Quando l’utente apre l’app, HM deve mostrare direttamente un pannello, senza login. |
| AVV-2 | Al primo avvio, HM deve proporre di scrivere il nome della casa. |
| AVV-3 | HM deve permettere di saltare il nome della casa. |
| AVV-4 | Mentre un nome è impostato, HM deve mostrarlo nell’intestazione. Il nome è solo decorativo. |
| AVV-5 \[P\] | Dal secondo avvio, HM deve aprire l’ultimo pannello usato. |

### Pannelli

| Codice | Requisito |
| --- | --- |
| PAN-1 | HM deve avere 5 pannelli: Frigorifero, Dispensa, Bagno, Lavanderia, Lista della spesa. |
| PAN-2 | Il pannello Frigorifero deve rappresentare l’interno di un frigorifero, con ripiani e cassetti. |
| PAN-3 | Il pannello Dispensa deve rappresentare un armadio o uno scaffale con mensole. |
| PAN-4 | Il pannello Bagno deve rappresentare uno scaffale da bagno e contenere i prodotti per la cura della persona. |
| PAN-5 | Il pannello Lavanderia deve rappresentare uno scaffale da lavanderia e contenere detersivi, sgrassatori, ammorbidenti e prodotti per pavimenti e superfici. |
| PAN-6 | Il pannello Lista deve essere un elenco, non una scena illustrata. |
| PAN-7 \[P\] | HM deve permettere di raggiungere ogni pannello con un solo tocco da una barra fissa. |
| PAN-8 | Mentre i prodotti superano lo spazio visibile, il luogo deve scorrere in verticale secondo i requisiti SCR, senza rimpicciolire le illustrazioni. |

### Griglia e scorrimento

Ogni luogo mostra 16 prodotti alla volta, su 4 mensole da 4. Si scorre con la naturalezza di una chat, ma quando il movimento finisce le mensole sono sempre intere. Il comportamento si chiama “scorrimento con aggancio” (scroll snap): la mensola è il punto di aggancio.

Esempio: 50 prodotti occupano 13 mensole, 12 piene e una con 2 prodotti. All’apertura si vedono le mensole 1-4. Un gesto breve porta alle mensole 2-5, uno più deciso ne supera diverse e si ferma, per esempio, sulle 7-10.

| Codice | Requisito |
| --- | --- |
| SCR-1 | In Frigorifero, Dispensa, Bagno e Lavanderia, HM deve mostrare una griglia di 4 colonne per 4 mensole. |
| SCR-2 | Quando l’utente scorre in verticale, le mensole devono seguire il dito in modo continuo, senza scatti. |
| SCR-3 | Quando l’utente solleva il dito, lo scorrimento deve proseguire per inerzia, in proporzione alla velocità del gesto, e rallentare gradualmente. |
| SCR-4 | Quando lo scorrimento si ferma, HM deve allineare la mensola più vicina al bordo superiore, così che 4 mensole siano visibili per intero. |
| SCR-5 | HM non deve mai restare ferma con una mensola o un prodotto tagliato a metà. |
| SCR-6 | L’allineamento deve essere la parte finale del rallentamento, non un secondo movimento separato o un salto. |
| SCR-7 \[P\] | Un gesto breve deve spostare di 1 mensola. Un gesto veloce deve poterne superare più di una. |
| SCR-8 \[P\] | Se l’utente tocca lo schermo durante lo scorrimento, allora il movimento deve fermarsi sotto il dito e allinearsi al rilascio. |
| SCR-9 \[P\] | All’inizio e alla fine dell’elenco, HM deve mostrare un leggero effetto elastico. |
| SCR-10 \[P\] | Mentre i prodotti scorrono, intestazione, barra dei pannelli e cornice del mobile devono restare ferme. |
| SCR-11 \[P\] | Se i prodotti sono meno di 16, allora HM deve mostrare comunque 4 mensole, lasciando vuoti i posti liberi. |
| SCR-12 \[P\] | HM deve adattare l’altezza delle mensole allo schermo, così che siano sempre 4 intere. |
| SCR-13 \[P\] | Quando l’utente torna su un pannello, HM deve ritrovarlo alla stessa mensola. |

### Inserimento e modifica

| Codice | Requisito |
| --- | --- |
| INS-1 | HM deve permettere di aggiungere un prodotto a un luogo scegliendolo dal catalogo. |
| INS-2 | Quando l’utente aggiunge un prodotto, HM deve chiedere la quantità, con valore iniziale 1. |
| INS-3 | Quando il prodotto è aggiunto, HM deve mostrarne l’illustrazione nel luogo scelto. |
| INS-4 | HM deve mostrare la quantità accanto a ogni prodotto. |
| INS-5 \[P\] | HM deve permettere di cercare nel catalogo per nome e di sfogliarlo per categoria. |
| INS-6 \[P\] | HM deve permettere di creare un prodotto assente dal catalogo, scegliendo nome, forma del contenitore, colore e simbolo. |
| INS-7 \[P\] | HM deve proporre il luogo abituale del prodotto e permettere di cambiarlo. |
| INS-8 \[P\] | Se il prodotto è già presente nel luogo, allora HM deve sommare la quantità, senza creare un doppione. |
| INS-9 \[P\] | HM deve permettere di correggere quantità, nome e luogo di un prodotto. |
| INS-10 \[P\] | HM deve permettere di eliminare un prodotto senza metterlo in lista. |

### Consumo con trascinamento

| Codice | Requisito |
| --- | --- |
| CON-1 | Quando l’utente inizia a trascinare un prodotto, HM deve mostrare in basso la zona di consumo. |
| CON-2 | In Frigorifero e Dispensa, la zona di consumo deve mostrare un tavolo apparecchiato oppure forchetta e coltello. |
| CON-3 | In Bagno e Lavanderia, la zona di consumo deve mostrare una casa oppure un cestino. |
| CON-4 | Quando l’utente rilascia un prodotto nella zona di consumo, HM deve ridurre la quantità del numero selezionato. |
| CON-5 | HM deve permettere di selezionare quante unità consumare prima di trascinare. |
| CON-6 | Se l’utente non seleziona un numero, allora HM deve consumare 1 unità. |
| CON-7 \[P\] | HM deve limitare la selezione alla quantità disponibile. |
| CON-8 \[P\] | Se il prodotto viene rilasciato fuori dalla zona, allora HM deve riportarlo al suo posto senza cambiare la quantità. |
| CON-9 \[P\] | Dopo ogni consumo, HM deve mostrare per 5 secondi il comando “Annulla”. |
| CON-10 \[P\] | HM deve distinguere il trascinamento dallo scorrimento: il trascinamento inizia dopo una pressione di circa 0,3 secondi. |
| CON-11 \[P\] | HM deve offrire lo stesso consumo anche con un pulsante, per chi non riesce a trascinare. |

**CON-12.** HM deve contare i prodotti a confezioni intere. Un prodotto usato a poco a poco, come olio o detersivo, resta al suo posto finché l’utente non lo trascina quando è finito.

### Lista della spesa

| Codice | Requisito |
| --- | --- |
| LIS-1 | Quando la quantità di un prodotto arriva a 0, HM deve aggiungerlo alla lista in automatico. |
| LIS-2 | HM deve mostrare per ogni voce il nome del prodotto finito. |
| LIS-3 | HM deve permettere di scegliere quante unità comprare, con numeri interi da 1 in su. |
| LIS-4 | Quando l’utente tocca una voce, HM deve aprirne il dettaglio con una nota libera, per esempio “da 1 kg” o “da 1 litro”. |
| LIS-5 | HM deve permettere la nota per tutti i prodotti, non solo per il cibo. |
| LIS-6 \[P\] | Mentre una nota è presente, HM deve mostrarla sotto il nome nell’elenco. |
| LIS-7 \[P\] | Se il prodotto è già in lista, allora HM non deve creare un doppione. |
| LIS-8 \[P\] | HM deve permettere di aggiungere a mano un prodotto non ancora finito. |
| LIS-9 \[P\] | Quando l’utente segna una voce come comprata, HM deve toglierla dalla lista. |
| LIS-10 \[P\] | Quando l’utente segna una voce come comprata, HM deve aggiungere le unità comprate al luogo di origine. |
| LIS-11 \[P\] | HM deve ricordare l’ultima nota di ogni prodotto e riproporla. |
| LIS-12 \[P\] | Quando un prodotto arriva a 0, HM deve toglierne l’illustrazione dal luogo e conservarne i dati. |

LIS-9 e LIS-10 chiudono il ciclo: senza, dopo la spesa ogni prodotto andrebbe reinserito a mano.

### Strumenti e condivisione

La condivisione crea una copia: dopo l’importazione, le modifiche di una persona non arrivano all’altra.

| Codice | Requisito |
| --- | --- |
| STR-1 | HM deve avere, nelle impostazioni, un menu Strumenti con le funzioni di esportazione e importazione. |
| STR-2 | HM deve esportare in PDF tutte le scorte dei 4 luoghi. |
| STR-3 \[P\] | Il PDF deve riportare nome della casa, data e, per ogni luogo, prodotti e quantità. |
| STR-4 | HM deve esportare tutte le scorte dei 4 luoghi in un testo da inviare a un’altra persona. |
| STR-5 | Quando un’altra persona importa il testo delle scorte, HM deve ricreare gli stessi prodotti, con le stesse quantità e negli stessi luoghi. |
| STR-6 | Il pannello Lista deve avere un comando “Condividi”, che crea un testo con la lista della spesa. |
| STR-7 | Quando un’altra persona importa il testo della lista, HM deve ricreare le stesse voci, con quantità e note. |
| STR-8 \[P\] | HM deve permettere di copiare il testo o di inviarlo con il menu di condivisione del telefono, per esempio su WhatsApp. |
| STR-9 \[P\] | HM deve importare il testo incollato in un campo e riconoscere da solo se contiene scorte o lista. |
| STR-10 \[P\] | Prima di importare, HM deve mostrare un’anteprima con il numero di prodotti e chiedere conferma. |
| STR-11 | Se sono già presenti dati, allora HM deve chiedere ogni volta se sostituirli o unirli a quelli importati. |
| STR-12 \[P\] | Se il testo è incompleto o non valido, allora HM deve rifiutarlo, spiegare il motivo e lasciare intatti i dati presenti. |
| STR-13 \[P\] | Il testo deve contenere un numero di versione del formato, così le versioni future di HM possono ancora leggerlo. |
| STR-14 \[P\] | Il testo deve includere anche i prodotti creati dall’utente e assenti dal catalogo. |

## 4. Design, dati e qualità

### Design

| Codice | Requisito |
| --- | --- |
| DES-1 | HM deve avere uno stile moderno e coerente: stessi colori, caratteri, ombre e pulsanti in tutti i pannelli. |
| DES-2 | Se esiste un’emoji 3D che rappresenta il prodotto, allora HM deve usarla come illustrazione. Raccolta di riferimento: [Fluent Emoji di Microsoft](https://github.com/microsoft/fluentui-emoji), versione 3D, licenza MIT. |
| DES-3 | Le illustrazioni devono avere tutte la stessa prospettiva, luce e livello di dettaglio. |
| DES-4 | Frigorifero, mensole e scaffali devono essere riconoscibili senza leggere il titolo. |
| DES-5 | Se non esiste un’emoji adatta, allora HM deve usare un contenitore generico, distinto da colore e simbolo sull’etichetta. Esempio: ammorbidente = flacone grande azzurro con un fiore. |
| DES-6 | I contenitori devono essere disegnati nello stesso stile delle emoji 3D. Forme di partenza: barattolo di vetro, lattina, bottiglia, flacone grande, spruzzino, tubetto, pacco, scatola, vasetto, rotolo, sacchetto. |
| DES-7 \[P\] | Mentre il prodotto è trascinato, l’illustrazione deve seguire il dito e la zona di consumo deve evidenziarsi quando viene raggiunta. |
| DES-8 \[P\] | Le aree toccabili devono misurare almeno 48 × 48 dp. |
| DES-9 \[P\] | I testi devono essere in italiano e avere dimensione minima di 14 sp. |
| DES-10 \[P\] | Un luogo vuoto deve mostrare il mobile vuoto e un invito ad aggiungere il primo prodotto. |
| DES-11 | Le illustrazioni devono essere incluse nell’app. HM non deve usare le emoji del telefono, che cambiano aspetto da una marca all’altra. |
| DES-12 \[P\] | HM non deve mostrare marchi o confezioni reali. |
| DES-13 \[P\] | HM deve mostrare il nome sotto ogni illustrazione, perché prodotti simili possono avere lo stesso disegno. |

### Stile visivo

HM deve sembrare un’app minimal ed elegante di oggi: molto spazio libero, pochi elementi, tutto allineato. L’unica parte ricca di dettagli sono i prodotti sulle mensole.

| Codice | Requisito |
| --- | --- |
| STI-1 | I mobili devono essere simmetrici rispetto all’asse verticale dello schermo: cornice, mensole e cassetti uguali a destra e a sinistra. |
| STI-2 | I margini sinistro e destro devono essere uguali in ogni schermata. |
| STI-3 | Ogni illustrazione deve essere centrata nella propria cella e appoggiata alla mensola. |
| STI-4 | Le icone dell’interfaccia devono appartenere a una sola raccolta, con lo stesso spessore, ed essere simmetriche quando il soggetto lo permette. |
| STI-5 | Le 5 voci della barra dei pannelli devono avere la stessa larghezza e l’icona centrata. |
| STI-6 \[P\] | Le distanze devono essere multipli di 4 px, senza valori scelti a occhio. |
| STI-7 | I caratteri devono essere minimal, nello spirito di quelli usati da Anthropic: titoli con grazie eleganti, testi lineari e puliti. |
| STI-8 \[P\] | HM deve usare al massimo 2 famiglie di caratteri e 3 spessori. Proposta: Source Serif 4 per i titoli, Inter per i testi. |
| STI-9 \[P\] | I caratteri devono avere una licenza che ne permetta l’uso ed essere inclusi nell’app. |
| STI-10 \[P\] | HM deve usare fondo chiaro e caldo, testi quasi neri e un solo colore d’accento. |
| STI-11 \[P\] | Il contrasto tra testo e fondo deve essere almeno 4,5:1. |
| STI-12 \[P\] | Le transizioni devono durare tra 150 e 300 ms, senza rimbalzi vistosi. Lo scorrimento segue i requisiti SCR. |
| STI-13 \[P\] | Se il telefono chiede di ridurre le animazioni, allora HM deve ridurle. |
| STI-14 | HM non deve mostrare decorazioni, testi o pulsanti che non servono all’azione in corso. |

### Dati

| Codice | Requisito |
| --- | --- |
| DAT-1 \[P\] | HM deve salvare i dati sul dispositivo a ogni modifica, senza un pulsante “Salva”. |
| DAT-2 \[P\] | HM deve funzionare senza connessione. |
| DAT-3 \[P\] | HM deve permettere una copia di sicurezza completa, scorte e lista insieme, da salvare in un file e reimportare. |
| DAT-4 \[P\] | Se il file importato non è valido, allora HM deve rifiutarlo e lasciare intatti i dati presenti. |
| DAT-5 | HM deve tenere i dati solo sul dispositivo. Escono solo quando l’utente li esporta o li condivide. |

Per ogni prodotto servono: codice interno, nome, illustrazione, luogo, quantità, ultima nota. Per ogni voce della lista servono: prodotto, quantità da comprare, nota, stato (da comprare o comprata).

### Piattaforma e prestazioni

| Codice | Requisito |
| --- | --- |
| QUA-1 \[P\] | HM deve funzionare su telefono Android ed essere installabile nella schermata Home. |
| QUA-2 \[P\] | HM deve essere usabile in verticale da 360 px di larghezza, senza scorrimento orizzontale. |
| QUA-3 \[P\] | HM deve adattarsi a un tablet da 13 pollici. |
| QUA-4 \[P\] | Con 200 prodotti salvati, HM deve mostrare il primo pannello entro 2 secondi su un telefono di fascia media. |
| QUA-5 \[P\] | Il trascinamento deve restare fluido, senza scatti visibili, con 50 prodotti nello stesso luogo. |

## 5. Catalogo iniziale

Il catalogo parte da 600 prodotti comuni, 150 per luogo, divisi in categorie. Per ognuno va scelta l’illustrazione secondo le regole DES-2 e DES-5: emoji 3D se esiste, altrimenti contenitore con colore e simbolo.

### Frigorifero (150)

| Categoria | Prodotti |
| --- | --- |
| Frutta (30) | mela rossa, mela verde, pera, banana, arancia, mandarino, limone, lime, pompelmo, uva, fragole, ciliegie, pesca, albicocca, prugna, kiwi, ananas, mango, avocado, melone, anguria, mirtilli, lamponi, more, fichi, cachi, melagrana, papaya, cocco, castagne |
| Verdura (40) | pomodoro, pomodorini, insalata, lattuga iceberg, rucola, spinaci, bietole, cavolo, cavolfiore, broccoli, cavolini di Bruxelles, verza, carota, sedano, finocchio, cetriolo, zucchina, melanzana, peperone, peperoncino fresco, patata, patata dolce, cipolla, cipollotto, scalogno, aglio, porro, zucca, fagiolini, piselli freschi, asparagi, carciofi, funghi, radicchio, ravanelli, barbabietola, pannocchia, zenzero, basilico, prezzemolo |
| Latticini e uova (25) | uova, latte intero, latte parzialmente scremato, latte senza lattosio, bevanda di soia, bevanda d’avena, yogurt bianco, yogurt alla frutta, yogurt greco, kefir, burro, margarina, panna da cucina, panna fresca, mozzarella, mozzarella di bufala, ricotta, fiocchi di latte, stracchino, formaggio spalmabile, parmigiano, pecorino, provola, gorgonzola, formaggio a fette |
| Carne, pesce e salumi (30) | petto di pollo, cosce di pollo, fesa di tacchino, macinato, bistecca, hamburger, salsiccia, costine, arrosto, spezzatino, würstel, prosciutto cotto, prosciutto crudo, salame, mortadella, bresaola, speck, pancetta, guanciale, ‘nduja, salmone, salmone affumicato, merluzzo, orata, branzino, tonno fresco, gamberi, calamari, cozze, vongole |
| Freschi pronti e salse (10) | pasta fresca, ravioli, gnocchi, tofu, hummus, pesto fresco, maionese, ketchup, senape, pasta per pizza |
| Congelatore (15) | ghiaccio, gelato, pizza surgelata, piselli surgelati, spinaci surgelati, minestrone surgelato, patatine surgelate, bastoncini di pesce, filetti di pesce surgelati, gamberi surgelati, verdure miste surgelate, frutti di bosco surgelati, pane surgelato, carne surgelata, ghiaccioli |

### Dispensa (150)

| Categoria | Prodotti |
| --- | --- |
| Pasta, riso e cereali (25) | spaghetti, linguine, bucatini, penne, fusilli, rigatoni, farfalle, orecchiette, pastina, lasagne secche, pasta integrale, pasta senza glutine, riso arborio, riso basmati, riso integrale, farro, orzo, cuscus, quinoa, polenta, fiocchi d’avena, cereali da colazione, muesli, bulgur, miglio |
| Pane e forno (15) | pane, pancarré, panini, piadine, tortillas, puccia, cracker, grissini, fette biscottate, taralli, gallette di riso, pangrattato, crostini, friselle, focaccia |
| Conserve e legumi (30) | passata di pomodoro, pomodori pelati, polpa di pomodoro, concentrato di pomodoro, pomodori secchi, ceci in scatola, fagioli borlotti, fagioli cannellini, fagioli neri, lenticchie in scatola, piselli in scatola, mais in scatola, tonno in scatola, sgombro in scatola, sardine in scatola, acciughe, carne in scatola, olive verdi, olive nere, capperi, sottaceti, cetriolini, carciofini sott’olio, funghi sott’olio, peperoni sott’olio, ceci secchi, lenticchie secche, fagioli secchi, zuppa pronta, sugo pronto |
| Condimenti e spezie (30) | olio extravergine, olio di semi, aceto di vino, aceto balsamico, sale fino, sale grosso, pepe, peperoncino, origano, rosmarino, basilico secco, alloro, salvia, paprika, curry, curcuma, cannella, noce moscata, zafferano, chiodi di garofano, cumino, zenzero in polvere, aglio in polvere, dado vegetale, dado di carne, salsa di soia, salsa barbecue, salsa piccante, semi di sesamo, tahina |
| Dolci e ingredienti (25) | zucchero, zucchero di canna, zucchero a velo, farina 00, farina integrale, farina di ceci, semola, amido di mais, lievito di birra, lievito per dolci, vanillina, cacao, gocce di cioccolato, cioccolato fondente, cioccolato al latte, crema spalmabile, marmellata, miele, biscotti, merendine, caramelle, budino in polvere, panettone, torrone, barrette ai cereali |
| Frutta secca e snack (10) | noci, mandorle, nocciole, pistacchi, arachidi, anacardi, uvetta, datteri, patatine in sacchetto, popcorn |
| Bevande (15) | acqua naturale, acqua frizzante, caffè macinato, caffè in capsule, caffè solubile, tè, camomilla, tisana, orzo solubile, succo di frutta, aranciata, cola, birra, vino rosso, vino bianco |

### Bagno (150)

| Categoria | Prodotti |
| --- | --- |
| Corpo (25) | sapone mani, saponetta, ricarica sapone mani, bagnoschiuma, docciaschiuma, bagnoschiuma delicato, olio doccia, sali da bagno, bombe da bagno, scrub corpo, crema corpo, latte corpo, olio corpo, burro corpo, crema mani, crema piedi, talco, deodorante spray, deodorante roll-on, deodorante stick, profumo, acqua di colonia, spugna da doccia, guanto esfoliante, pietra pomice |
| Capelli (25) | shampoo, shampoo antiforfora, shampoo secco, balsamo, maschera capelli, siero capelli, olio capelli, lozione capelli, termoprotettore, spray districante, lacca, gel capelli, cera capelli, schiuma capelli, crema ricci, tinta capelli, shampoo colorante, spazzola, pettine, elastici, mollette, forcine, fascia capelli, cuffia da doccia, shampoo antipidocchi |
| Bocca e denti (15) | dentifricio, dentifricio sbiancante, dentifricio denti sensibili, spazzolino, testine spazzolino elettrico, filo interdentale, scovolini, collutorio, pulisci lingua, adesivo per dentiere, pastiglie per dentiere, cera ortodontica, custodia spazzolino, dentifricio bimbi, spazzolino bimbi |
| Viso (20) | detergente viso, sapone viso, acqua micellare, tonico, struccante, salviette struccanti, crema viso giorno, crema viso notte, siero viso, contorno occhi, maschera viso, scrub viso, burrocacao, crema solare viso, patch per brufoli, gel per brufoli, cerotti naso, acqua termale, olio viso, dischetti di cotone |
| Barba e depilazione (12) | rasoio, rasoi usa e getta, lamette, schiuma da barba, gel da barba, sapone da barba, pennello da barba, dopobarba, olio da barba, balsamo da barba, crema depilatoria, strisce depilatorie |
| Carta, cotone e igiene intima (15) | carta igienica, carta igienica umidificata, fazzoletti, salviette umidificate, cotton fioc, cotone idrofilo, detergente intimo, salviette intime, assorbenti giorno, assorbenti notte, proteggi slip, tamponi, coppetta mestruale, assorbenti per incontinenza, preservativi |
| Trucco e unghie (15) | fondotinta, correttore, cipria, fard, ombretto, mascara, matita occhi, eyeliner, rossetto, lucidalabbra, smalto, solvente unghie, lima unghie, tagliaunghie, pinzette |
| Medicazione e sole (13) | cerotti, garze, cerotto in rotolo, disinfettante, acqua ossigenata, termometro, gel igienizzante mani, mascherine, soluzione lenti a contatto, lenti a contatto, crema solare, doposole, repellente zanzare |
| Bimbi (10) | pannolini, salviette bimbi, pasta cambio, bagnetto bimbi, shampoo bimbi, crema bimbi, olio bimbi, amido da bagno, forbicine bimbi, soluzione fisiologica |

### Lavanderia (150)

| Categoria | Prodotti |
| --- | --- |
| Bucato (35) | detersivo lavatrice liquido, detersivo lavatrice in polvere, detersivo lavatrice in capsule, detersivo capi neri, detersivo capi colorati, detersivo capi bianchi, detersivo delicati, detersivo lana, detersivo bucato a mano, sapone di Marsiglia, ammorbidente, ammorbidente concentrato, profuma bucato, foglietti asciugatrice, smacchiatore spray, smacchiatore in polvere, smacchiatore in gel, sbiancante, candeggina delicata, percarbonato, additivo igienizzante, foglietti acchiappacolore, appretto, acqua per ferro, anticalcare lavatrice, pulisci lavatrice, sacchetto per delicati, mollette per bucato, cesto bucato, stendino, grucce, copriasse da stiro, levapelucchi, antitarme, colorante per tessuti |
| Stoviglie (20) | detersivo piatti, ricarica detersivo piatti, pastiglie lavastoviglie, gel lavastoviglie, polvere lavastoviglie, brillantante, sale lavastoviglie, pulisci lavastoviglie, deodorante lavastoviglie, spugna, spugna abrasiva, spugna antigraffio, paglietta d’acciaio, spazzola piatti, panno piatti, strofinaccio, guanti in lattice, guanti in nitrile, scolapiatti, detergente biberon |
| Cucina e superfici (20) | sgrassatore, sgrassatore al sapone di Marsiglia, detergente forno, detergente piano cottura, detergente acciaio, detergente frigorifero, detergente microonde, decalcificante macchina caffè, lucida acciaio, detergente multiuso, salviette multiuso, crema abrasiva, aceto per pulizie, bicarbonato, acido citrico, soda da bucato, alcol, ammoniaca, candeggina, disinfettante superfici |
| Pulizia bagno (15) | detergente bagno, anticalcare bagno, gel WC, tavolette WC, pastiglie WC, disincrostante WC, scopino WC, ricarica scopino, antimuffa, disgorgante liquido, disgorgante in granuli, ventosa, detergente box doccia, detergente fughe, tergivetro doccia |
| Pavimenti, vetri e mobili (25) | detersivo pavimenti, detergente parquet, detergente gres, detergente marmo, cera pavimenti, lucidante pavimenti, detergente tappeti, detergente divani, detergente pelle, lucida mobili, cera per legno, olio per legno, detergente vetri, tergivetri, spray antistatico, spray antipolvere, detergente schermi, scopa, paletta, mocio, ricambio mocio, secchio, spazzolone, panni cattura polvere, piumino |
| Carta, panni e sacchi (20) | carta assorbente, tovaglioli, panno in microfibra, panno spugna, panno pavimenti, pelle di daino, sacchi indifferenziata, sacchi umido, sacchi plastica, sacchi carta, sacchi grandi, sacchetti gelo, sacchetti alimentari, pellicola trasparente, foglio di alluminio, carta forno, sacchetti aspirapolvere, filtri aspirapolvere, piatti di carta, bicchieri di carta |
| Ambiente e utilità (15) | deodorante ambienti spray, diffusore a bastoncini, candela profumata, incenso, assorbiumidità, insetticida, trappola per formiche, piastrine antizanzare, spirali antizanzare, lampadine, pile, fiammiferi, accendino, nastro adesivo, colla |

## 6. Prove di accettazione

L’IA esegue tutte le prove possibili in un browser che simula il telefono. L’accettazione finale la do io, ripetendole su un telefono Android reale.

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

### Prove di esportazione e condivisione

Servono due telefoni con HM installata, A e B.

| Prova | Situazione | Azione | Risultato atteso | Requisiti |
| --- | --- | --- | --- | --- |
| T16 | A ha prodotti in tutti e 4 i luoghi | Esporto in PDF | Il PDF contiene ogni prodotto con la quantità giusta, diviso per luogo | STR-1, STR-2, STR-3 |
| T17 | A ha scorte, B è vuota | Invio il testo delle scorte e lo importo in B | B ha gli stessi prodotti, quantità e luoghi di A | STR-4, STR-5, STR-14 |
| T18 | A ha una lista con note, B è vuota | Condivido la lista e la importo in B | B ha le stesse voci, quantità e note | STR-6, STR-7 |
| T19 | B ha già dei dati | Importo il testo di A | B mostra l’anteprima e chiede se sostituire o unire | STR-10, STR-11 |
| T20 | B ha già dei dati | Importo un testo tagliato a metà | B spiega l’errore e i dati restano intatti | STR-12 |
| T21 | A e B hanno la stessa lista | Tolgo una voce in A | La lista di B non cambia | STR-7 |

### Prove su illustrazioni e catalogo

| Prova | Situazione | Azione | Risultato atteso | Requisiti |
| --- | --- | --- | --- | --- |
| T22 | Prova di stile pronta | Guardo 6 emoji e 6 contenitori affiancati | Sembrano della stessa raccolta e li approvo | DES-2, DES-3, DES-5, DES-6 |
| T23 | Catalogo completo | Conto i prodotti di ogni luogo | Sono 150 per luogo e nessuno è senza illustrazione | DES-2, DES-5 |
| T24 | Catalogo aperto | Cerco “ammorbidente” | Lo trovo, con un flacone riconoscibile e il nome sotto | INS-5, DES-5, DES-13 |

### Prove sullo scorrimento

Servono 50 prodotti nel Frigorifero.

| Prova | Situazione | Azione | Risultato atteso | Requisiti |
| --- | --- | --- | --- | --- |
| T25 | Pannello appena aperto | Guardo lo schermo senza toccarlo | Vedo 16 prodotti su 4 mensole intere | SCR-1, SCR-12 |
| T26 | Mensole 1-4 visibili | Scorro 20 volte con forza diversa | Ogni volta si ferma con 4 mensole intere | SCR-4, SCR-5, SCR-7 |
| T27 | Mensole 1-4 visibili | Scorro lentamente e rilascio a metà mensola | Si allinea con un movimento unico e morbido | SCR-2, SCR-3, SCR-6 |
| T28 | Mensole 1-4 visibili | Scorro fino in fondo | Vedo l’ultima mensola, con 2 prodotti, per intero | SCR-4, SCR-9 |
| T29 | Una mensola qualsiasi | Tengo premuto un prodotto e lo trascino | Parte il trascinamento e le mensole restano ferme | CON-10 |

### Prove su stile e insieme

| Prova | Situazione | Azione | Risultato atteso | Requisiti |
| --- | --- | --- | --- | --- |
| T30 | Ogni luogo aperto a 360 px | Misuro margini e celle | Destra e sinistra sono uguali, illustrazioni centrate | STI-1, STI-2, STI-3 |
| T31 | 5 pannelli affiancati in immagini | Confronto caratteri, colori, icone e pulsanti | Sono gli stessi ovunque | DES-1, STI-4, STI-5, STI-7 |
| T32 | App vuota | Aggiungo, consumo fino a 0, compro dalla lista | Il prodotto torna al suo posto con la quantità comprata | INS-1, CON-4, LIS-1, LIS-10 |
| T33 | Progetto finito | Confronto l’elenco dei requisiti con la tabella degli esiti | Nessun requisito approvato manca o è senza esito | Tutti |

## 7. Domande aperte

Queste domande vanno chiuse prima di scrivere codice. L’IA deve aggiungere le proprie. La colonna “Proposta” vale solo se confermata.

| N. | Domanda | Proposta |
| --- | --- | --- |
| 1 | Se scelgo di unire e un prodotto è già presente da entrambe le parti, cosa succede? | Le quantità si sommano e resta una voce sola; se le note sono diverse, si tengono entrambe |
| 2 | Il PDF contiene solo le scorte o anche la lista della spesa? | Scorte, con la lista come aggiunta facoltativa |
| 3 | Posso esportare un solo luogo, per esempio solo il frigorifero? | Sì, con tutti i luoghi già selezionati |
| 4 | Telefono e tablet devono mostrare gli stessi dati? | No: si passa da uno all’altro con l’esportazione |
| 5 | HM è solo per uso personale o va anche pubblicata o venduta? | Personale, installabile anche da amici e familiari |
| 6 | App web installabile o app Android vera e propria? | App web installabile |
| 7 | Chi riceve la lista può avere un iPhone? | Sì, con l’app web |
| 8 | Un prodotto va in lista solo a 0 o anche quando sta per finire? | Solo a 0, più aggiunta a mano con LIS-8 |
| 9 | Dopo la spesa, i prodotti comprati tornano da soli al loro posto? | Sì, come in LIS-10 |
| 10 | Se ne compro un numero diverso dal previsto? | Quantità modificabile quando segno la voce come comprata |
| 11 | Come seleziono 2 mele: con + e − sul prodotto o toccando 2 mele disegnate? | Tocco il prodotto e uso + e − |
| 12 | Con 5 mele vedo 5 disegni o uno con il numero 5? | Un disegno con il numero |
| 13 | Serve un vano congelatore? | Sì, come zona del frigorifero, senza un pannello in più |
| 14 | Serve la data di scadenza? | No nella prima versione |
| 15 | Nel cerchio di Bagno e Lavanderia va la casa o il cestino? | La casa: il cestino fa pensare a “elimina” |
| 16 | Il cibo buttato va distinto da quello mangiato? | No |
| 17 | Decido io su quale ripiano sta un prodotto? | No, lo dispone l’app |
| 18 | Se per un prodotto non va bene nessuna delle forme previste, come si procede? | L’IA mi propone una forma nuova prima di disegnarla |
| 19 | Quali colori? Serve il tema scuro? | Fondo chiaro e un solo colore d’accento, tema scuro in seguito |
| 20 | La lista va ordinata per ordine di arrivo o per luogo? | Per luogo |
| 21 | Servono notifiche? | No |
| 22 | Dove vanno il codice e l’app pubblicata? | Un repository GitHub nuovo e GitHub Pages. Nel repository c’è solo il codice, mai i miei dati |
| 23 | Quale colore d’accento? | Terracotta tenue, da vedere nella prova di stile |
