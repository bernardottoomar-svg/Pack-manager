# Pack Manager

Ramo di sviluppo **v2.0-documents**, anteprima **2.0.0-dev.3 – STEP 09D**. La versione candidata V1.0 (`main`, 1.0.0-rc.1) e GitHub Pages restano invariate.

PWA statica, IndexedDB locale, Open-Meteo. Il tab Documenti condivide i viaggi della V1.0; le sei categorie consentono creazione, modifica, spostamento e cancellazione dei record testuali, disponibili offline. Importazione multipla PDF, apertura offline mediante viewer del browser, condivisione se supportata e download locale, rimozione singola. Schema dati 3 con migrazione additiva e backup JSON completo (Blob in Base64, verifica SHA-256), compatibile in ingresso con schema 1 e 2. Limiti prudenziali: 15 MiB/file, 50 MiB totali PDF, 80 MiB backup. Replica prevista nello STEP 09E. Test automatici 34/34 su ciascuna base V1/09B/09C; viewer PDF e condivisione nativa Safari/PWA reali pendenti.

Per visualizzare il ramo da iPhone: aprire il repository GitHub in Safari, selezionare `v2.0-documents` dal selettore dei branch e consultare `MASTER.md`. Il ramo non costituisce un sito di collaudo pubblicato: attendere un ambiente isolato prima di provare la nuova PWA su iPhone/iPad. Non modificare la sorgente GitHub Pages di produzione. Non caricare dati personali o backup; il backup è JSON non cifrato.
