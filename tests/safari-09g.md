# STEP 09G — Collaudo Safari/PWA isolato (iPhone)
**Stato al 18 dicembre 2026: 14/14 PASS dopo retest dichiarato dall'utente iPhone; iPad e migrazione in-place Safari non collaudati.**

- [Banco prova privato](https://pack-manager-collaudo-iphone-v2.feymangrove8.chatgpt.site/). Accesso tramite il proprio account ChatGPT; non è il sito di produzione.
- Candidato 2.0.0-dev.5, schema 3, commit `b549d3de832198bdf979d2448b904e44b2c1d9cd`; tutti i 22 file app corrispondono al commit certificato tramite Git blob SHA. Entrare nella PWA usando il pulsante Apri il candidato V2.0.
- Origine separata da GitHub Pages. Mai importare backup veri o PDF personali, mai cambiare la PWA originale, mai cancellare dati Safari o usarne le impostazioni distruttive in produzione. Scaricare le fixture in File. Aprire Safari normale; installare il candidato con Condividi → Aggiungi alla schermata Home → Pack Manager TEST. Dopo apertura dall'icona, attendere di nuovo «Risorse offline inizializzate». Verificare che l'icona originale rimanga separata.
- Dopo il collaudo conservare soltanto eventuali backup sintetici e restituire gli esiti. La cancellazione del sito/PWA di prova non è inclusa in questo step. La pagina banco prova salva solo esiti locali nel proprio localStorage; non legge IndexedDB del candidato.
- Per evitare ambiguità i risultati del test native devono indicare dispositivo, versione iOS, modalità Safari/PWA; eventuali FAIL devono avere riproduzione, versione, prova e descrizione. N/A non equivale a PASS. Se l'autenticazione dell'anteprima, installazione, cache o quota impediscono il collaudo, registrare il blocco e non provare sulla V1 reale.
 
| ID | Prova | Risultato atteso |
| --- | --- | --- |
| S01 | Apri in Safari e installa TEST | 4 tab, versione 2.0.0-dev.5, risorse offline inizializzate; app separata |
| S02 | Import backup schema V1, prima annulla poi conferma in TEST | 3 viaggi, 1 bagaglio fisico, 1 outfit, 2 oggetti, 1 pronto, 1 template, zero PDF; avviso sostituzione |
| S03 | Bagagli, picklist e template | Spunte condivise, template/import selettivo e dati persistenti |
| S04 | Aggiungi 2 PDF da File a un record Trasporti in TEST Milano | 2 PDF unici, 2 riferimenti; nome/descrizione salvati |
| S05 | Apri PDF, multipagina, zoom, QR dimostrativo | Entrambe le pagine leggibili, si torna all'app |
| S06 | Download, share/File e annullamento | PDF presente in File; condivisione nativa o fallback download |
| S07 | Replica in TEST Roma e TEST Archivio, rinomina copia, elimina originale | 6 riferimenti/2 unici prima; 4 riferimenti/2 unici dopo, copie indipendenti |
| S08 | Meteo live e cache offline | Previsione o messaggio appropriato; ultima previsione presente offline se disponibile |
| S09 | Modalità aereo, Wi-Fi disattivato, chiusura e riapertura della PWA | Shell, dati, PDF e modifiche persistono offline |
| S10 | Backup piccolo e backup invalido | Export File, rifiuto senza modifiche, annullamento e ripristino con backup preventivo |
| S11 | Archivio 50 MiB, partendo da zero PDF solo TEST (salvare prima il backup piccolo) | Caricare quattro PDF 15+15+15+5 MiB, 4 unici, 50.0 MiB; quinto nuovo PDF respinto senza modifiche |
| S12 | Backup 50 MiB, recupero, verifica | Export sotto 80 MiB, import V1 di prova, ripristino backup 50 MiB, conteggi, apertura/download, chiusura/riapertura offline, ritorno al backup piccolo |
| S13 | Orientamento e layout | Controlli leggibili e raggiungibili, tastiera, dialoghi e scroll funzionanti |
| S14 | Controllo V1 dalla sua icona originale, sola lettura | Versione e dati noti invariati; nessuna operazione distruttiva |

Il PDF grande è un PDF sintetico con stream di contenuto testuale e padding; la dimensione è esatta. La pagina genera i file sul dispositivo, non li carica online. Verifica preliminare in Node: 15 MiB n.1 SHA-256 `0edac9da364cb4ed23d1a6f7a518dbeb67b06fb66610888cd51958f90ff57f68`; n.2 `5bd26b4af99ef90d9e6a427eea72c81e17c882c503ea7e3b3f2a2ea6de8220bd`; n.3 `52cad8fd409ca0b56382cd2ba10b2e6af5fec94bc388ed694ecb45ec1548fd27`; 5 MiB n.4 `d1879eceb934661037b2d56142d3c1b2fe51df692419c31117ce0a601c46f4dd`. Confermato 50 MiB fisici complessivi, validazione PDF candidato, parser legacy, rifiuto schema 99, PDF multipagina 2 pagine. Nessun test nativo osservato.

**Nota:** l'import legacy è un test del percorso backup su dispositivo; non sostituisce la migrazione in-place della PWA da 1.0, già provata in Chromium e da valutare in ambiente isolato per Safari se necessaria. Non modificare la produzione. iPad resta pendente. 09H richiede approvazione esplicita separata.

Quando completato, usa «Copia esiti per ChatGPT» nel banco prova e incolla in chat; l'approvazione finale resta dell'utente.

## Esiti del 18/12/2026 e retest mirato

Esito riportato: S01–S10 PASS, S11 FAIL, S12–S14 PASS. S12 è dichiarato PASS dall'utente, ma non è confermato il round-trip a pieno carico dopo il FAIL S11. Nota: PDF visualizzati come 15,7 MB, limite "15". Il limite tecnico di 15 MiB equivale a 15.728.640 byte (circa 15,73 MB) ed è inclusivo. Il parser effettivo in Node accetta le quattro fixture originali al limite e rifiuta limite + 1 byte; non è una prova Safari. Il messaggio esatto e i byte del file selezionato non sono noti.

Retest consegnato tramite ZIP (non utilizzare copie PDF singole potenzialmente ricodificate):
1. Aprire solo Pack Manager TEST, salvare backup sintetico delle prove precedenti.
2. Partire da zero PDF fisici (per esempio ripristinando esclusivamente il backup V1 sintetico in TEST).
3. Facoltativamente importare il PDF della cartella limite-singolo, che misura esattamente 15 MiB. Se respinto, annotare messaggio esatto e dimensione da File; se accettato, rimuoverlo dal solo TEST prima del carico.
4. Importare i cinque PDF distinti della cartella archivio-50MiB, da 10 MiB ciascuno, controllando salvataggio e conteggi. Attesi 5 file unici e 50.0 MiB fisici; rifiuto di un ulteriore piccolo PDF. Non importare il PDF limite-singolo insieme ai cinque.
5. Con 50 MiB effettivi ripetere S12 e ripristinare il backup sintetico precedente; annotare memoria, errori, riapertura, conteggi.
6. Riferire il risultato, oppure screenshot del messaggio esatto se un file è rifiutato. Non aumentare i limiti o eseguire operazioni sulla V1.0 di produzione. S11 e verifica pieno carico S12 restano aperti.

## Esito retest (18/12/2026)

L'utente ha risposto «Apposto test superati» alla richiesta di ripetizione del carico S11 (cinque file da 10 MiB, totale 50 MiB) e del backup completo S12. Si registra PASS del retest riferito dall'utente e 14/14 esiti complessivi, conservando il FAIL iniziale nello storico. Nessuna osservazione diretta o log del dispositivo; non è riportato separatamente l'esito del file facoltativo da 15 MiB. La causa del rifiuto iniziale non è stata isolata. La prova in-place da V1 su Safari non è stata eseguita; iPad resta pendente. Nessuna pubblicazione o intervento sui dati.
