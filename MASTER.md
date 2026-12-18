# PACK MANAGER — MASTER.md

**Revisione:** 0.10.6 — 18 dicembre 2026

**Versione in produzione:** V2.1.0 (18 dicembre 2026)
**Stato:** progettazione funzionale e grafica completata; STEP 01–07 approvati, STEP 08A approvato; STEP 08B approvato (iPhone 9/9, iPad da collaudare); STEP 08C approvato (iPhone 9/9); STEP 08D approvato (iPhone 15/15); STEP 08E approvato (23/23 e correzioni UX confermate); STEP 08F approvato (24/24); STEP 08G approvato dall’utente; STEP 08H candidato al rilascio, collaudo finale pendente.  
**Identità:** Pack Manager integra le funzioni documentali Travel Pocket nella V2.0. Il progetto Travel Pocket separato resta invariato; la base V1.0 è preservata sul ramo v1.0-preserved.
**STEP 09:** 09A APPROVATO integralmente il 17/12/2026; 09B APPROVATO sulla base dei 15/15 test automatici, collaudo Safari/PWA reale pendente; 09C APPROVATO sulla base dei 58 test automatici, collaudo reale pendente; 09D APPROVATO sulla base dei 102 test automatici, collaudo Safari/PWA reale pendente; 09E APPROVATO sulla base delle 124 esecuzioni automatiche, collaudo Safari/PWA reale pendente; 09F APPROVATO (83/83 test browser reali, 16/16 verifiche isolate, 50 MiB PASS); 09G APPROVATO SUL COLLAUDO AUTOMATICO (209/209 browser reali + 16/16 isolati = 225/225); collaudo iPhone 14/14 dichiarato dall'utente dopo retest S11/S12; iPad pendente; 09H COMPLETATO su iPhone, V2.0.0 certificata 225/225, backup V1 confermato, post-rilascio remoto 27/27, verifiche utente iPhone 5/5 e conservazione dati confermata dall'utente. iPad reale pendente. STEP 10A APPROVATO integralmente; STEP 10B APPROVATO sulla base della CI completa 255/255 PASS; STEP 10C APPROVATO CON RISERVA sul collaudo manuale (A01 icona Home anomala in staging, restante collaudo non eseguito, su decisione utente); STEP 10D PUBBLICATO, backup V2.0 confermato, CI build finale 255/255 PASS, post-rilascio remoto 34/34 PASS; verifica locale iPhone e icona installata pendente.

## 1. Obiettivo e principi

App personale per preparare e gestire bagagli di più viaggi, semplice, intuitiva e veloce. Sviluppabile e manutenibile interamente da iPhone. Preferire operazioni essenziali, pochi campi, nessuna configurazione obbligatoria superflua. Design minimalista, colori neutri, verde scuro principale, icone semplici, pulsanti grandi. Progettare e approvare le singole schermate prima di scrivere il codice. Nessuna estensione del perimetro senza approvazione.

## 2. Requisiti tecnici

- PWA pubblicata su GitHub Pages, installabile da Safari senza App Store; nessun costo ricorrente previsto.
- iPhone e iPad, verticale e orizzontale, layout responsive; unica applicazione. Navigazione inferiore su iPhone; menu laterale e più colonne su iPad quando lo spazio lo consente.
- Nessun backend o account obbligatorio per l'app V1.0. Persistenza locale; offline dopo la prima inizializzazione, eccetto aggiornamento del meteo.
- Importazione/esportazione JSON; archivi indipendenti tra dispositivi in V1.0, trasferibili tramite backup; nessuna sincronizzazione automatica.
- Architettura modulare, nessun dato personale pubblicato nel repository. Definire implementazione, gestione degli errori e collaudo nello STEP 08.

## 3. Navigazione

V1.0: Viaggi · Template · Impostazioni. V2.0 (approvata): Viaggi · Documenti · Template · Impostazioni. Le schermate di viaggio, bagaglio, oggetto e archivio documentale sono livelli di dettaglio.

## 4. STEP 01 — Home e creazione viaggio (APPROVATO)

- Viaggi programmati, archivio viaggi precedenti, avanzamento della preparazione.
- Creazione, modifica, duplicazione ed eliminazione dei viaggi.
- Nome, una o più destinazioni, data di partenza e ritorno, durata calcolata automaticamente (giorni inclusivi).
- Ogni nuovo viaggio nasce con liste vuote; nessuna scelta iniziale tra da zero/template/viaggio precedente. La duplicazione è un'azione separata.
- Selezionare quantità per quattro tipi: Valigia stiva 23 kg, Valigia stiva 10 kg, Zaino (bagaglio a mano), Zaino da viaggio. Si possono selezionare più bagagli dello stesso tipo; nomi e limiti modificabili successivamente. Per gli zaini il limite è personalizzabile, senza presupporre le condizioni di una compagnia.

## 5. STEP 02 — Dashboard viaggio e meteo (APPROVATO)

- Nome, destinazioni, date, meteo sintetico, avanzamento complessivo, elenco bagagli con avanzamento, aggiunta bagagli, accesso alla picklist complessiva.
- Preferire Open-Meteo, rispettandone condizioni e attribuzione. Per ogni destinazione, minima più bassa, massima più alta, condizioni generali prevalenti e icone per eventuali precipitazioni/neve nel periodo coperto.
- Se nessuna previsione copre il viaggio futuro: «È troppo presto!». Se copertura parziale, mostrare date effettive; distinguere indisponibilità temporale da errore di connessione. Conservare offline l'ultimo aggiornamento disponibile. Aggiornare all'apertura con connessione.
- Date per destinazione facoltative come definito nello STEP 08A. Non mostrare esempi di meteo come dati reali.

## 6. STEP 03 — Gestione del singolo bagaglio (APPROVATO il 15/12/2026)

### Schermata
- Intestazione con nome bagaglio, viaggio, date e accesso alla modifica.
- Indicatore percentuale e conteggio righe completate/totali. Ogni riga vale una spunta, anche se ha una quantità maggiore di uno. Nessun contatore parziale in V1.0.
- Peso effettivo facoltativo, inserito manualmente dopo la pesatura del bagaglio. Limite modificabile; quando entrambi sono disponibili, peso residuo o eccedenza e relativo avviso. Nessuna pesatura dei singoli oggetti.
- Contenuto raggruppato per categoria, con sezioni espandibili e conteggio righe pronte/totali. Mostrare soltanto categorie con almeno un oggetto. Filtri Tutti / Da preparare / Pronti.
- Spunta singola per l'intera riga; quantità visibile soltanto quando specificata. Pulsante Aggiungi oggetto.

### Categorie
Abbigliamento, Calzature, Beauty, Farmacia, Elettronica, Documenti, Accessori, Sport, Altro. Possibilità di creare categorie personalizzate; dettagli operativi approvati nello STEP 08A. Nessuna sottocategoria.

### Azioni bagaglio
Rinomina, modifica limite di peso, importa da template (flusso approvato nello STEP 06), elimina bagaglio con conferma esplicita. Nessun azzeramento collettivo delle spunte: modifica manuale per singola riga.

### Adattamento iPad
Quando la larghezza lo consente, visualizzare elenco bagagli e dettaglio selezionato contemporaneamente, con preparazione e peso affiancati e categorie in più colonne. Stesse funzionalità della versione iPhone.

## 7. STEP 04 — Gestione oggetti (APPROVATO il 15/12/2026)

- Scheda compatta dal basso su iPhone, finestra centrale su iPad quando lo spazio lo consente. Nome obbligatorio e categoria selezionabile. Nessun campo aggiuntivo oltre alla quantità facoltativa.
- Quantità disattivata di default; CTA «+ Aggiungi quantità» per attivarla con valore iniziale 1. Intero positivo, modificabile con +/− o digitazione diretta; CTA «Rimuovi quantità» per disattivarla anche dopo il salvataggio.
- Design quantità approvato: opzione B, con piccola etichetta arrotondata verde tenue accanto al nome (es. 5 pz), senza colonna dedicata e visibile soltanto quando attiva. Il selettore di inserimento è un unico controllo arrotondato con pulsanti − e + e valore centrale digitabile. Una spunta completa tutta la riga, indipendentemente dalla quantità.
- Categoria preselezionata se si parte da una categoria; altrimenti ultima usata nel bagaglio o Altro come ripiego, sempre modificabile. Categorie personalizzabili.
- «Salva oggetto» e «Salva e aggiungi un altro»: nel secondo caso mantenere categoria, azzerare nome e disattivare quantità.
- Tocco sulla spunta completa l’intera riga; tocco sul nome o menu apre modifica. Menu: modifica, sposta in altro bagaglio, elimina con conferma.
- Spostamento dell’intera riga senza duplicarla, preservando categoria, quantità e stato; ricalcolare i conteggi. Nomi uguali consentiti, nessuna unione automatica. Modifica di nome o quantità su riga pronta la riporta da preparare; sola modifica categoria mantiene la spunta.
- Stato vuoto con invito ad aggiungere il primo oggetto. Nessuna foto, nota individuale, peso unitario o catalogo automatico.

## 8. STEP 05 — Picklist (APPROVATO il 15/12/2026)

- Accesso dalla dashboard viaggio; lista unica con avanzamento complessivo per righe e spunte condivise con i singoli bagagli, aggiornate immediatamente anche offline.
- Raggruppamento selezionabile per categoria (predefinito) o bagaglio; filtro bagaglio (tutti o uno specifico); filtro stato Tutti / Da preparare / Pronti, predefinito Da preparare.
- In modalità categoria, indicare il bagaglio sotto il nome di ogni riga; in modalità bagaglio, indicare la categoria. Quantità come etichetta verde tenue accanto al nome, solo se attiva.
- Una spunta per riga; nessuna duplicazione o modifica separata dei dati. Le righe completate scompaiono dal filtro Da preparare; sono recuperabili passando a Pronti o Tutti e togliendo la spunta. Mostrare stato vuoto appropriato e messaggio di completamento solo se tutte le righe del viaggio sono pronte e almeno una esiste.
- Su iPad adattare larghezza e disposizione dei filtri; mantenere lista leggibile, senza nuove funzioni. Nessuna esportazione picklist o azzeramento globale nella V1.0.
### Outfit da viaggio (APPROVATO)
- Un solo contenitore virtuale facoltativo per viaggio, senza distinzione andata/ritorno. Attivabile alla creazione del viaggio (interruttore inizialmente disattivato) o successivamente dalla dashboard.
- Scheda dopo i bagagli fisici, sfondo verde tenue, icona maglietta, avanzamento e accesso al dettaglio. Non conta come bagaglio fisico e non ha peso effettivo o limite di peso.
- Riutilizza la gestione degli oggetti: categorie, quantità facoltative, spunte, modifica, spostamento da/verso bagagli fisici, importazione template. Categoria aggiuntiva «A portata di mano» per gli oggetti da tenere con sé.
- Incluso nella picklist, nei filtri per contenitore e nell’avanzamento complessivo. Nessuna duplicazione dei dati. Nessuna composizione automatica di outfit, foto o armadio virtuale.
- Eventuali rimozioni del contenitore con contenuto richiedono conferma, come per i bagagli; dettaglio UX da verificare in implementazione.

## 9. STEP 06 — Template (APPROVATO il 15/12/2026)

Liste riutilizzabili create e gestite manualmente, utilizzabili anche in viaggi già creati.

Funzionalità approvate:
- Tab Template: elenco con nome e numero di righe; ricerca non prevista inizialmente; creazione, modifica, duplicazione ed eliminazione con conferma. Stato vuoto con CTA Nuovo template.
- Nome obbligatorio; oggetti con nome, categoria e quantità facoltativa attivabile e reversibile, stessa grafica e inserimento consecutivo dello STEP 04. Nessun peso, spunta di preparazione, destinazione o data nel template.
- Importazione dal menu del bagaglio fisico o outfit: selezionare un template, mostrare anteprima con righe selezionabili (tutte inizialmente selezionate), confermare l’aggiunta. Copiare esclusivamente le righe selezionate come nuovi oggetti da preparare, con nuovi identificativi e senza alterare gli oggetti esistenti. Conservare categoria e quantità; nessuna unione automatica di duplicati; segnalare nomi uguali già presenti senza bloccare l’importazione.
- Copie indipendenti: modifiche al template non alterano viaggi esistenti e viceversa. Nessuna sincronizzazione tra copie, catalogo o aggiornamento automatico.
- Azione «Salva come template» dal bagaglio/outfit: copia manuale di tutte le righe senza stato di preparazione o peso, con nome scelto dall’utente.
- Su iPad elenco e dettaglio affiancati quando possibile. Tutto offline e incluso nel backup JSON (regole di backup approvate nello STEP 07).

## 10. STEP 07 — Impostazioni (APPROVATO il 15/12/2026)

Funzionalità approvate:
- Schermata unica con riepilogo locale (viaggi, template, bagagli fisici, oggetti), esportazione backup JSON, importazione backup JSON, eliminazione dati locali e informazioni sulla versione.
- Esportazione completa di viaggi, bagagli, outfit, oggetti, spunte, categorie personalizzate, template e ultimo meteo disponibile; file datato, schema versionato. Salvataggio/condivisione tramite iOS/iPadOS, nessun invio automatico.
- Importazione con validazione integrale prima di ogni scrittura, anteprima dei conteggi e conferma esplicita. Sostituzione completa anziché fusione; offrire esportazione dei dati attuali prima di confermare. Errori o annullamento non modificano i dati. Implementazione atomica da definire nello STEP 08.
- Eliminazione di tutti i dati personali con doppia conferma esplicita e possibilità di esportare prima; app e categorie iniziali restano disponibili. Nessuna cancellazione automatica.
- Spiegare che gli archivi iPhone/iPad sono indipendenti e che la cancellazione dei dati del browser o la perdita del dispositivo può causare perdita dei dati locali; backup manuali consigliati. Nessun account, cloud automatico o configurazione obbligatoria.
- Su iPad layout centrato o a due colonne, medesime funzioni. Versione app e attribuzione Open-Meteo.
- Dettagli da definire prima dello sviluppo: gestione delle date per destinazione, creazione/gestione categorie personalizzate, formato e validazione del backup, collaudo offline e importazione su dispositivi reali.

## 11. V2.0 — Priorità 2

Integrazione Travel Pocket approvata integralmente nello STEP 09A il 17/12/2026. Archivio documentale per viaggio, inclusi prenotazioni, biglietti, QR code in PDF e documenti importanti consultabili offline. Non sviluppare nella V1.0. Conservare dati personali fuori dal repository pubblico. Il progetto Travel Pocket separato rimane invariato. Specifica, roadmap e criteri nella sezione 23.

## 12. Funzionalità escluse dalla V1.0

Armadio virtuale, catalogo autogenerato, bucato, calibratura automatica delle quantità, gestione avanzata e composizione automatica degli outfit (escluso il contenitore Outfit da viaggio approvato), itinerari, sincronizzazione cloud automatica, peso e foto dei singoli oggetti, sottocategorie, contatori di preparazione parziale.

## 13. Roadmap e metodo

| STEP | Descrizione | Stato |
| --- | --- | --- |
| 01 | Home e creazione viaggio | APPROVATO |
| 02 | Dashboard viaggio e meteo | APPROVATO |
| 03 | Gestione singolo bagaglio | APPROVATO |
| 04 | Gestione oggetti | APPROVATO |
| 05 | Picklist e Outfit da viaggio | APPROVATO |
| 06 | Template | APPROVATO |
| 07 | Impostazioni | APPROVATO |
| 08 | Sviluppo e pubblicazione | 08A APPROVATO; 08B APPROVATO (iPad da verificare); 08C APPROVATO; 08D APPROVATO; 08E APPROVATO; 08F APPROVATO; 08G APPROVATO; 08H IN COLLAUDO |
| 09 | V2.0 – Integrazione documentale | 09A APPROVATO; 09B APPROVATO (15/15 AUTOMATICI; SAFARI/PWA PENDENTE); 09C APPROVATO (29/29 × 2 BASI; SAFARI/PWA PENDENTE); 09D APPROVATO (34/34 × 3 BASI; SAFARI/PWA PENDENTE); 09E APPROVATO (31/31 × 4 BASI; SAFARI/PWA PENDENTE); 09F APPROVATO (83/83 BROWSER + 16/16 ISOLATI; SAFARI/PWA PENDENTE); 09G APPROVATO SU 225/225 AUTOMATICI; IPHONE 14/14 DOPO RETEST (ESITI UTENTE); IPAD PENDENTE; 09H COMPLETATO SU IPHONE — CI PASS 225/225; BACKUP CONFERMATO; POST-RILASCIO REMOTO 27/27; POST-RILASCIO LOCALE 5/5 RIFERITO DALL'UTENTE; IPAD PENDENTE |
| 10 | Identità grafica famiglia Manager | 10A APPROVATO; 10B APPROVATO su 255/255 CI; 10C AVVIATO — banco prova privato pronto, esiti iPhone pendenti |

Ogni step termina con CTA esplicite per approvare, modificare o passare allo step successivo. Aggiornare il MASTER dopo ogni approvazione. Quando inizierà lo sviluppo, fornire istruzioni precise e sequenziali per effettuare le operazioni su GitHub direttamente da iPhone. Nessun codice applicativo prima della conclusione della progettazione.

## 14. Registro revisioni

- 0.3 (15/12/2026): consolidati STEP 01–03; aggiunta proposta STEP 04 separata dalle decisioni approvate; confermata gestione documentale come priorità 2.

- 0.4 (15/12/2026): approvato STEP 04, quantità attivabile e reversibile con etichetta integrata; aggiunta proposta STEP 05.

- 0.5 (15/12/2026): approvati STEP 05 e Outfit da viaggio; aggiornata esclusione outfit per distinguere il contenitore virtuale dalla gestione avanzata; aggiunta proposta STEP 06.

- 0.6 (15/12/2026): approvato STEP 06, inclusa azione Salva come template; aggiunta proposta STEP 07.

- 0.7 (15/12/2026): approvato STEP 07, backup con sostituzione integrale e doppia conferma di eliminazione; proposta architettura STEP 08.

- 0.7.1 (15/12/2026): esplicitata approvazione grafica opzione B e selettore arrotondato nello STEP 04; conservate le decisioni successive già presenti nel documento.

- 0.7.2 (15/12/2026): riconfermata esplicitamente la Picklist nello STEP 05, inclusi filtri, raggruppamenti e stato iniziale Da preparare. STEP 06 presentato nuovamente per revisione grafica, senza revocare le approvazioni già registrate nella specifica.

- 0.7.3 (15/12/2026): riconfermato esplicitamente STEP 06, inclusa azione Salva come template, importazione selettiva e copie indipendenti. STEP 07 presentato per revisione grafica in questa conversazione.

- 0.8.0 (15/12/2026): riconfermato STEP 07; congelato il perimetro funzionale degli STEP 01–07. Conservato Outfit da viaggio già registrato come approvato nel MASTER, da riconfermare in caso di divergenza con le istruzioni iniziali. STEP 08A resta proposta tecnica in attesa di approvazione; nessun repository creato.

## 15. STEP 08A — Architettura tecnica (APPROVATA)

### Stack e repository
HTML5, CSS3 responsive, JavaScript ES modules nativi, IndexedDB, Service Worker e manifest PWA. Nessun framework, build, dipendenza CDN, backend o account applicativo. Repository pubblico `pack-manager` su GitHub Free, branch `main`, pubblicazione Pages dalla root, HTTPS e `.nojekyll`. Solo sorgenti e dati fittizi, mai backup personali. Percorsi relativi alla sottocartella del repository, navigazione hash, icone locali. Nome database e cache specifici per Pack Manager per evitare collisioni con altre app sullo stesso origin GitHub Pages.

### Struttura proposta
```
pack-manager/
  MASTER.md
  README.md
  CHANGELOG.md
  .nojekyll
  index.html
  manifest.webmanifest
  sw.js
  assets/icons/ (192, 512, maskable, Apple touch icon)
  css/styles.css
  js/app.js
  js/db.js
  js/model.js
  js/weather.js
  js/backup.js
  js/ui.js
  js/views/trips.js
  js/views/bags.js
  js/views/picklist.js
  js/views/templates.js
  js/views/settings.js
```

### Dati e integrità
Database IndexedDB dedicato, stato versionato con collezioni trips, containers, items, categories, templates, weather; identificativi stabili UUID. Viaggio contiene destinazioni con identificativi e date facoltative; contenitore riferito al viaggio, tipo fisico oppure outfit (massimo uno); riga riferita al contenitore e categoria, quantità null o intero positivo, prepared boolean. Template contiene copie indipendenti delle righe, senza prepared. Peso effettivo e limite null o numeri validi non negativi, solo per fisici (limite positivo se presente). Avanzamento derivato dalle righe, mai salvato come secondo dato. Viaggio vuoto 0% e non completato. Duplicazione viaggio crea nuovi ID e azzera spunte e peso rilevato. Scritture transazionali, cancellazioni a cascata, validazione riferimenti, versioni e migrazioni esplicite; visualizzare errori di scrittura, non simulare successo.

### Decisioni operative approvate
- Date destinazioni: per default intervallo del viaggio, con eventuali date facoltative per singola tappa modificabili nella scheda viaggio; validare inclusione nel viaggio e ordine delle date. Senza date specifiche mostrare chiaramente che il meteo copre l'intero intervallo disponibile, non la permanenza effettiva.
- Destinazioni: nome manuale salvabile anche offline, geocoding Open-Meteo online con scelta località in caso di omonimia; memorizzare coordinate e fuso. Nessun GPS obbligatorio. Meteo: intersezione fra date locali della destinazione e giorni di previsione effettivamente restituiti (fino a 16 giorni); minima delle minime, massima delle massime, condizioni prevalenti e icone pioggia/neve; mostrare copertura e ultimo aggiornamento. Distinguere viaggio passato, troppo presto, località non risolta, errore rete e cache obsoleta. Non associare cache a destinazioni/date cambiate. Aggiornare all'apertura online con deduplicazione richieste; nessuna richiesta periodica in background. Solo località/coordinate e parametri meteo necessari inviati al fornitore; attribuzione e uso non commerciale.
- Categorie: elenco globale locale, CTA Nuova categoria nel selettore, nome non vuoto, duplicati normalizzati non consentiti. Nessuna schermata aggiuntiva di amministrazione in V1.0; rinomina/eliminazione categorie non previste per ora. Categoria A portata di mano disponibile anche se un oggetto viene trasferito fuori dall'outfit.
- Backup: oggetto con appId, schemaVersion, exportedAt e data; validazione completa di tipi, ID univoci, riferimenti, date, quantità, peso e vincoli prima di anteprima; rifiutare versioni sconosciute non migrabili; sostituzione atomica in unica transazione, annullamento senza modifiche. Offrire backup preventivo. Esportare con download/condivisione se supportata; nessun upload server. Eliminazione globale con doppia conferma, ripristino categorie iniziali.
- Offline: precache versionata di tutti i file applicativi, incluse icone; indicatore pronto offline soltanto dopo inizializzazione riuscita. Cache app separata da IndexedDB. Aggiornamento controllato al cambio versione; non eliminare database o cache di altre app. Conservare ultima previsione valida in IndexedDB con timestamp. Non garantire persistenza assoluta: iOS può eliminare dati locali, backup manuale necessario.

### Roadmap sviluppo
08A architettura e decisioni residue; 08B repository e shell PWA; 08C database e modello; 08D viaggi e meteo; 08E bagagli, outfit e oggetti; 08F picklist e template; 08G impostazioni e backup; 08H test e rilascio V1.0. Ogni blocco con file completi, istruzioni GitHub da Safari, commit descrittivo, controllo e CTA. Nessun codice prodotto in 08A.

### Collaudo minimo
Creazione e modifica viaggi; più bagagli identici, outfit facoltativo; quantità attivabile e reversibile; spunte condivise e trasferimenti; filtri e stato vuoto; import/export template e indipendenza delle copie; peso e limiti; meteo troppo presto/parziale/offline/errore; backup valido, incompatibile e corrotto senza perdita dati; annullamento e doppia conferma eliminazione; aggiornamento app senza perdita dati; riapertura in modalità aereo dopo inizializzazione; installazione e layout Safari/PWA su iPhone e iPad in entrambi gli orientamenti. Test reali da eseguire prima del rilascio.

### Precisazioni di implementazione (approvate)
- Database e cache con prefisso pack-manager; le app sullo stesso origin non costituiscono un confine di sicurezza reciproco. Non pubblicare backup nemmeno temporaneamente.
- Tutti i percorsi relativi alla root del progetto; manifest start_url e scope relativi, service worker limitato alla sottocartella. Nessuna risorsa CDN necessaria offline.
- Renderizzare i nomi inseriti come testo, non HTML; validare anche i dati importati. Versione schema dati indipendente dalla versione applicativa. Backup JSON non cifrato: conservare privatamente.
- Scritture confermate solo dopo completamento della transazione; evitare sovrascritture da stato obsoleto fra finestre aperte. Aggiornamenti app non devono cancellare i dati.
- Testare offline e salvataggio file dalla PWA installata, non soltanto dalla scheda Safari. Nessun dato di esempio nell’archivio iniziale.

### Fonti tecniche verificate
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
- https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers
- https://open-meteo.com/en/docs
- https://open-meteo.com/en/terms

## 16. STEP 08B — Shell PWA

- 0.8.1: approvato integralmente STEP 08A, incluso design system e decisioni operative. Outfit da viaggio mantenuto come contenitore virtuale.
- Shell 0.1.0 predisposta: tre sezioni navigabili, design responsive, manifest e icone provvisorie locali, cache offline dedicata. Nessun database o CRUD ancora implementato.
- Repository pubblico bernardottoomar-svg/Pack-manager, branch main, Pages attivato. Collaudo iPhone 9/9 dichiarato dall’utente il 15/12/2026; STEP 08B approvato. Collaudo iPad da effettuare prima del rilascio.
- Palette: #263F38, #638C77, #A8D5B5, #E4EDE7, #F5F6F3, #FFFFFF, #26332D, #7A877E, #B91C1C. Testo secondario scurito ove necessario per contrasto.

## 17. STEP 08C — Database e modello (APPROVATO)

- Anteprima 0.2.0: IndexedDB pack-manager-data v1, store archive, record state con schemaVersion 1 e revision incrementale, collezioni trips, containers, items, categories, templates, weather. Categorie iniziali predefinite, nessun viaggio dimostrativo. La scelta di un singolo record consente sostituzione atomica e lettura/modifica/scrittura serializzata; non confondere versione schema e versione PWA.
- js/model.js: validazione tipi, date, riferimenti, categorie, peso, quantità, unicità outfit, template e cache meteo; funzioni conteggio, avanzamento e cancellazione a cascata. js/db.js: apertura, lettura, mutazione transazionale sincrona, sostituzione con revisione attesa. Le funzionalità CRUD UI e backup arriveranno nei rispettivi step; validazione da ampliare insieme ai modelli effettivi.
- Impostazioni: diagnostica temporanea su chiave separata, non inclusa nell’archivio personale. Salva, verifica, elimina dato di prova. Da rimuovere dopo collaudo. Nessun dato trasmesso a GitHub.
- Cache 0.2.0 include i nuovi moduli; aggiornamento controllato quando possibile, senza cancellazione database. Per passare dalla 0.1.0 chiudere tutte le finestre dell’app e riaprire online, se necessario ripetere dopo che il nuovo worker è stato installato.
- Collaudo richiesto: versione 0.2.0, archivio iniziale vuoto, salvataggio diagnostico, chiusura e riapertura, lettura offline, eliminazione dato di prova e persistenza dell’eliminazione. Test effettivo IndexedDB e iPad non ancora eseguiti dall’assistente.

## 18. STEP 08D — Viaggi e meteo (APPROVATO)

- Revisione 0.8.3: utente conferma 9/9 test IndexedDB su iPhone, inclusa persistenza offline e cancellazione dato diagnostico. Aggiornamento 0.2.0 confermato su Safari e PWA installata. iPad ancora da collaudare.
- 0.3.0: Home, archivio automatico per data di ritorno, creazione/modifica/duplicazione/eliminazione viaggi, destinazioni e date facoltative, durata inclusiva, scelta quantità bagagli e outfit, dashboard, aggiunta contenitori, avanzamento derivato. Moduli ui.js, views/trips.js, weather.js. Nessun esempio personale nel repository.
- Meteo Open-Meteo: ricerca località esplicita, scelta fra risultati, nome salvabile offline, cache separata per firma destinazione/date, copertura e timestamp, stato troppo presto/passato/offline/errore, aggiornamento manuale e all’apertura dashboard; attribuzione. La scelta esplicita della località evita omonimie.
- Diagnostica temporanea rimossa da interfaccia e modulo database; schema e dati esistenti invariati. Cache 0.3.0 con attivazione dopo precache riuscita. Non cancellare i dati Safari per aggiornare.
- Limite di sicurezza dell’inserimento iniziale: massimo 20 bagagli per tipo per singola creazione; ulteriori aggiungibili dalla dashboard. Dettaglio bagaglio, modifica peso e oggetti rimandati a 08E; picklist/template a 08F, backup a 08G. Collaudo browser reale e pubblicazione Pages da verificare.

## 19. STEP 08E — Bagagli, outfit e oggetti (APPROVATO)

- Revisione 0.8.4: utente conferma 15/15 test STEP 08D su iPhone. Collaudo iPad ancora da effettuare.
- 0.4.0: dashboard con apertura dettaglio bagaglio/outfit, avanzamento per righe, categorie espandibili non vuote, filtri Tutti/Da preparare/Pronti, inserimento e modifica oggetto, quantità facoltativa con controllo arrotondato e valore digitabile, badge pz, salvataggio consecutivo con categoria mantenuta, categorie personalizzate senza duplicati normalizzati. Modifica nome o quantità azzera spunta, sola categoria la conserva; spostamento fra contenitori dello stesso viaggio mantiene stato e quantità; eliminazione con conferma. Nessuna fusione duplicati.
- Modifica nome, peso effettivo e limite facoltativi per bagaglio fisico; residuo/eccedenza; rimozione contenitore con conferma e cancellazione a cascata. Outfit senza peso. Layout dettaglio con sidebar e griglia categorie su larghezze >=800px; editor dialog dal basso su iPhone e centrale su larghezze maggiori. Ultima categoria usata mantenuta durante la sessione, ripiego Altro. Picklist e Template (incluso import/salva template) riservati allo STEP 08F.
- Modulo js/views/bags.js integrato nelle route; aggiornamento transazionale sul database già esistente, nessuna migrazione distruttiva, cache 0.4.0 con nuovo modulo. Collaudo effettivo su iPhone/iPad e deployment da verificare. Testare anche aggiornamento con viaggi già presenti, peso zero, quantità rimossa, categorie duplicate, spostamento con spunta, annullamento conferme e riapertura offline.

### Correzione 0.4.1 (revisione 0.8.5)
- Utente conferma tutti i 23 test STEP 08E superati su iPhone. Segnala salto a inizio pagina cambiando spunta e richiede rimozione azzeramento collettivo.
- Rimossa definitivamente azione Azzera spunte per bagagli e outfit; la scelta prevale su ogni descrizione precedente. Nessun comando equivalente nella Picklist. Le singole spunte restano reversibili; duplicazione viaggio conserva la regola di azzeramento delle sole copie.
- Aggiornamento vista senza schermata Caricamento durante mutazioni della stessa pagina, ricostruzione fuori DOM e ripristino posizione di scroll; filtri e categorie mantenuti. Verifica reale iPhone richiesta prima di 08F. Cache 0.4.1, nessuna modifica schema dati.

## 20. STEP 08F — Picklist, Template e revisione bagagli (APPROVATO)

- Revisione 0.8.6: utente approva definitivamente STEP 08E e nuovo mockup bagagli, incluso tipo personalizzato. Collaudo iPad da effettuare.
- 0.5.0: selezione bagagli compatta con icone monocromatiche, quantità a destra con −/+ e trattino al posto dello zero, nessuna tastiera, contatore selezionati. Quattro tipi standard invariati; bagaglio personalizzato con nome e limite positivo facoltativo, aggiunto alla lista e moltiplicabile. Outfit separato tramite switch; stesso selettore anche per aggiunta dalla dashboard. Tipo dati custom aggiunto al modello compatibile con archivi esistenti, nessuna cancellazione o migrazione distruttiva. Limite 20 per riga per singola aggiunta, come precedente limite tecnico.
- Picklist: raggruppamento categoria predefinito o bagaglio; filtro bagaglio e stato Da preparare predefinito/Tutti/Pronti; nome bagaglio o categoria sotto riga, badge quantità, spunte condivise e avanzamento totale; messaggio Pronto per partire solo con almeno una riga e tutte pronte; nessun azzeramento collettivo. Filtri conservati nella sessione.
- Template: elenco manuale, conteggio righe, creazione, modifica nome e righe, duplicazione e cancellazione con conferma; quantità facoltative e categorie personalizzate; copia indipendente con nuovi ID, importazione selettiva dal bagaglio/outfit con tutte le righe preselezionate e avviso non bloccante per nomi esistenti; Salva come template copia tutte le righe senza peso o stato preparazione. Nessuna ricerca o template precompilato. Backup integrale previsto 08G.
- Moduli bag-selector.js, views/picklist.js, views/templates.js, cache 0.5.0. Collaudo effettivo e deployment da verificare. Testare aggiornamento senza perdita viaggi, nuovo tipo, spunte condivise e scroll, tutti i filtri, indipendenza copie, import selettivo e offline; iPad da collaudare.

## 21. STEP 08G — Impostazioni e backup JSON (APPROVATO)

- Revisione 0.8.7: utente conferma 24/24 test STEP 08F superati. iPad da collaudare.
- 0.6.0: Impostazioni definitive con riepilogo archivio locale, informazioni versione, attribuzione Open-Meteo e avviso sulla persistenza locale. Esportazione JSON completa con appId pack-manager, schemaVersion 1, exportedAt ISO e data contenente le sei collezioni; nome file datato. Download locale e condivisione file se supportata. Nessun upload, nessun cloud automatico, JSON non cifrato.
- Importazione: selezione file, parsing, validazione schema e struttura, tipi, UUID e riferimenti, categorie, date, pesi, quantità, outfit, template e firma cache meteo. Anteprima conteggi e data backup; offerta backup preventivo; consenso esplicito alla sostituzione integrale. Transazione unica con controllo revisione attesa, nessuna fusione, rollback in caso di errore. File fino a 25 MB come limite prudenziale di importazione.
- Eliminazione completa: backup preventivo offerto, prima conferma con checkbox e seconda tramite digitazione ELIMINA; sostituzione atomica con stato iniziale, mantenimento categorie standard e PWA. Nessun azzeramento collettivo spunte.
- Moduli js/backup.js e js/views/settings.js; cache 0.6.0; schema IndexedDB invariato. Collaudo effettivo su Safari/PWA e iPad e deployment da verificare. Testare export in File, import valido/corrotto/incompatibile, annullamento, ripristino offline, concorrenza revisione, cancellazione e recupero; usare archivio di prova o backup verificato prima di operazioni distruttive.

## 22. STEP 08H — Redesign e candidato V1.0 (IN COLLAUDO)

- Revisione 0.8.8: utente approva STEP 08G e integralmente il redesign. Palette approvata sostituisce quella verde in tutte le schermate: espresso #493528, cuoio #84634B, oro #BC985B, sabbia #E8D8C0, lino #F5EFE6, panna #FFFDF9; oro chiaro #D9B979 per contrasto su hero. Rosso per errori e cancellazioni. Icona valigia sabbia con dettagli oro, cuoio e spunta.
- 1.0.0-rc.1: palette, icone lineari navigazione e intestazioni, card, badge, progressi, meteo in griglia, selettore e riepilogo impostazioni rifiniti. Valori nulli/undefined/booleani omessi nella creazione elementi; eliminato append nativo di null quando outfit esiste già. Contatore singolare corretto. Nessuna nuova funzionalità.
- Cache e manifest aggiornati; database/schema e backup invariati. Icona Home iOS già installata potrebbe restare quella precedente per comportamento del sistema; non disinstallare prima di backup verificato. Collaudo finale Safari/PWA, iPad verticale/orizzontale, regressione scroll, backup e offline ancora necessario; non dichiarare V1.0 finale prima della conferma.


## 23. STEP 09 — Integrazione documentale Travel Pocket (V2.0)

### 09A — Progettazione funzionale e grafica (APPROVATA INTEGRALMENTE il 17/12/2026)

Fonte: approvazione esplicita dell'utente di mockup, funzionalità e decisioni aggiuntive. Applicare la palette calda già approvata in 08H (espresso, cuoio, sabbia, lino e oro), icone lineari e layout responsive. Nessuna modifica alla V1.0 pubblicata e nessun dato personale nel repository.

- Quarta voce «Documenti» tra Viaggi e Template. Unica anagrafica dei viaggi: la schermata eredita automaticamente i viaggi programmati e quelli archiviati, con la stessa classificazione per data e gli stessi ID. Nessuna creazione separata. Accesso anche dalla dashboard viaggio; card con nome, date, conteggi record/PDF e ritorno alla dashboard.
- Sei categorie fisse, tutte visibili ed espandibili/comprimibili anche se vuote, con icone e conteggio record: Trasporti, Documenti, Alloggi, Prenotazioni, Farmaci, Altro. Nessuna sottocategoria; categorie documentali separate da quelle degli oggetti.
- Record multipli per categoria. Nome obbligatorio, descrizione facoltativa, zero o più allegati PDF (aggiungibili anche dopo il salvataggio). Creazione/modifica, spostamento tra categorie, eliminazione con conferma; menu record con modifica, replica, condivisione allegati ed eliminazione. Nessuna conferma ridondante per azioni non distruttive.
- PDF importabili anche in selezione multipla da File/iCloud Drive su iPhone/iPad e da PC. Conservazione locale persistente in IndexedDB, apertura e consultazione offline, rimozione singola, condivisione mediante menu nativo quando supportato; download locale come alternativa. Solo PDF, non upload al repository o server. Gestire in modo esplicito errori file e quota; non simulare successo.
- Replica in uno o più viaggi selezionati, mantenendo categoria, nome, descrizione e tutti i PDF. Nuovi ID record indipendenti; modifiche/eliminazioni in una copia non incidono sulle altre. Evitare duplicazione fisica non necessaria dei PDF tramite riferimenti a contenuti immutabili, mantenendo validità delle copie; rimuovere un contenuto solo quando non esistono più riferimenti. Nessuna sincronizzazione tra copie.
- Eliminazione definitiva del viaggio: conferma esplicita comprendente documenti, record e allegati associati; cancellazione a cascata, senza eliminare PDF ancora referenziati da altri record. Archivio passato consultabile. La duplicazione ordinaria del viaggio conserva la funzione V1.0 per bagagli/oggetti; i documenti vengono replicati mediante azione dedicata.
- Backup JSON integrale anche dei PDF e dei riferimenti, schema versionato e compatibilità in ingresso con backup V1.0; importazione validata prima di ogni scrittura, anteprima, backup preventivo, conferma di sostituzione integrale e operazione atomica. Migrazione non distruttiva dell'archivio IndexedDB esistente. Nessun caricamento di documenti reali durante sviluppo/collaudo. I backup non sono cifrati; indicare che contengono dati riservati e che Safari può rimuovere dati locali. Prima di ampliare il limite di importazione V1.0 definire un limite coerente di export/import e gestire spazio disponibile e file grandi.
- Nessun account, backend, costo ricorrente, cloud automatico, OCR, integrazione email, scadenze documentali, itinerario o altri automatismi. Il progetto Travel Pocket separato non viene modificato; eventuale recupero di dati già presenti in quella app richiede verifica del formato e decisione esplicita prima di migrare o cancellare alcunché.

### Roadmap approvata

| STEP | Descrizione | Stato |
| --- | --- | --- |
| 09A | Progettazione funzionale e grafica | APPROVATO |
| 09B | Navigazione e collegamento ai viaggi | APPROVATO · 15/15 AUTOMATICI · SAFARI/PWA PENDENTE |
| 09C | Categorie e gestione record | APPROVATO · 29/29 AUTOMATICI SU CIASCUNA BASE · SAFARI/PWA PENDENTE |
| 09D | Importazione e consultazione PDF offline | APPROVATO · 34/34 AUTOMATICI SU CIASCUNA BASE · SAFARI/PWA PENDENTE |
| 09E | Replica record tra viaggi | APPROVATO · 31/31 AUTOMATICI SU CIASCUNA BASE · SAFARI/PWA PENDENTE |
| 09F | Backup, ripristino e migrazione V1.0 | APPROVATO · 83/83 BROWSER + 16/16 ISOLATI · 50 MiB PASS · SAFARI/PWA PENDENTE |
| 09G | Collaudo completo | AUTOMATICO APPROVATO 225/225 · IPHONE 14/14 DOPO RETEST (ESITI UTENTE) · IPAD PENDENTE |
| 09H | Pubblicazione V2.0 | COMPLETATO SU IPHONE · CI RELEASE 225/225 · POST-RILASCIO REMOTO 27/27 · POST-RILASCIO UTENTE 5/5 · IPAD PENDENTE |

### 09B — Avvio sviluppo isolato (2.0.0-dev.1, APPROVATO)

- Ramo GitHub `v2.0-documents`, derivato dal commit `8b1ac3372e74fc99dea4650bd416a67f57b53c04` di `main` (1.0.0-rc.1). Nessun merge, modifica alla sorgente Pages o deploy del ramo senza successiva approvazione. Progetto pubblico: solo codice e dati fittizi nei test. Collaudo V1.0 finale e iPad rimangono aperti.
- Quarta voce di navigazione; elenco viaggi programmati e archivio documentale, stessa funzione di partizione/ordinamento usata da Viaggi; accesso e ritorno alla dashboard, fallback per viaggio non più esistente. Sei accordion indipendenti, tutti disponibili anche se vuoti. Interfaccia vuota esplicitamente marcata 09B: inserimento record, PDF, replica e backup documenti non ancora implementati. Nessuna CTA inerte per tali funzioni.
- Nuovo modulo `js/views/documents.js`, aggiornamento route, icone, stili e precache. Cache shell `2.0.0-dev.1`; IndexedDB e backup V1.0 invariati (schema 1). La navigazione documentale è in sola lettura rispetto ai dati dei viaggi: non aggiunge o modifica alcuna collezione. Non alterare procedure di cancellazione o duplicazione dei viaggi finché il modello documentale non è implementato. La V2.0 non sarà pubblicata prima di modello, replica, backup e collaudo integrati.
- Collaudo previsto: aggiornamento su archivio V1.0 sintetico, stesso contenuto prima/dopo; quattro tab e highlight, viaggi programmati e passati, nome/date aggiornati, collegamenti dashboard e navigazione, viaggio inesistente, sei accordion indipendenti, assenza di scritture, funzionamento offline e layout iPhone/iPad verticale/orizzontale. Il collaudo Safari/PWA reale va eseguito su ambiente isolato con dati fittizi, senza cambiare Pages di produzione.

- Esito collaudo automatico 17/12/2026: 15/15 PASS con Chromium headless e dati sintetici. Aggiornamento reale Service Worker dalla RC V1.0 con confronto integrale prima/dopo dello stato IndexedDB e backup V1 validato; navigazione, rinomina, archivio, accordion, offline e assenza errori; cinque viewport (320×568, 390×844, 844×390, 768×1024, 1024×768) senza overflow orizzontale. Script ripetibile `tests/step-09b.mjs`, istruzioni `tests/README.md`. Nessun collaudo effettuato su dati reali o Safari/iPhone/iPad fisici.

- Revisione 0.9.0 (17/12/2026): approvato integralmente STEP 09A e avviato STEP 09B su ramo separato; nessun rilascio o migrazione dati reali.


### 09C — Categorie e gestione record (2.0.0-dev.2, APPROVATO)

- Il 17/12/2026 l'utente approva espressamente lo STEP 09B sulla base dei test automatici (15/15), mantiene pendente il collaudo reale Safari/PWA e autorizza lo sviluppo 09C sullo stesso ramo `v2.0-documents`, senza pubblicazione. Base del nuovo commit: `b484c2bedb662f42f147eb778ea1ff27b960b5cc`. `main` e Travel Pocket separato restano invariati.
- Sei categorie fisse condivise tra modello e UI, con conteggi derivati in tempo reale per viaggio e categoria; accordion indipendenti mantenuti durante le mutazioni. CTA Aggiungi record; form con nome obbligatorio (anche senza descrizione), descrizione facoltativa e categoria. Limiti tecnici scelti per questa implementazione: 120 caratteri per nome e 4.000 per descrizione, spazi esterni rimossi; nomi uguali ammessi perché l'identità è l'UUID. Testo mostrato sempre come testo, mai HTML. Record visibili nei viaggi programmati e archiviati, con anteprima compatta e dettaglio completo nell'editor.
- Menu per record: Modifica, Sposta (cambio categoria nel medesimo viaggio, mantenendo identificativo e contenuto), Elimina con conferma esplicita. Tocco sul nome apre l'editor; nessuna conferma aggiuntiva per creazione/modifica/spostamento; annullamento senza scritture. Le modifiche concorrenti sullo stesso record sono rifiutate invece di sovrascrivere. In caso di errore di scrittura mostrare errore, senza simulare successo. Funzionamento offline dopo l'inizializzazione della cache.
- `documentRecords`: nuova collezione nello stato IndexedDB, record `{id, tripId, categoryId, name, description}`. Nome non vuoto, descrizione stringa (vuota ammessa), UUID univoco non collidente con altre entità, verifica esistenza del viaggio e categoria fissa. Nessuna collezione/gestione PDF ancora attiva; il contatore PDF è zero e l'interfaccia esplicita la disponibilità futura nello STEP 09D. Replica e condivisione rimandate ai rispettivi step, senza controlli inerti.
- Migrazione additiva schema di stato 1 → 2 e database IndexedDB 1 → 2, transazione `versionchange` atomica. Mantiene identici dati e revisione esistenti, aggiunge soltanto `documentRecords: []` e aggiorna la versione. Archivio precedente illeggibile o non valido: abort della migrazione, nessun reset, dati originali preservati. La duplicazione ordinaria di un viaggio non copia i record; l'eliminazione definitiva del viaggio avverte anche dei record e rimuove soltanto quelli collegati. Le copie di altri viaggi restano inalterate.
- Protezione anticipata nello STEP 09C: backup JSON schema 2 già comprensivo dei record testuali e delle sei collezioni V1; importazione validata schema 1 (migrazione con record vuoti) e schema 2, conteggi nella preview, ripristino atomico/revisione attesa e doppia conferma per cancellazione globale. L'import esplicito sostituisce integralmente l'archivio, quindi un backup V1 non contiene record documentali e li sostituirebbe con un elenco vuoto: valgono anteprima, consenso e backup preventivo già previsti. Un backup schema 2 non è leggibile dall'app V1.0; conservare un backup V1 prima del futuro upgrade. Nessuna scrittura o migrazione su dispositivi reali. Lo STEP 09F resta necessario per backup/ripristino con PDF e riferimenti.
- Build `2.0.0-dev.2`, cache shell aggiornata. Nessun deploy, merge o cambio configurazione Pages. Il ramo non costituisce un ambiente di collaudo pubblico. Prima del rilascio, collaudare su iPhone/iPad reali e usare soltanto dati fittizi nell'ambiente di prova.

**Collaudo automatico 09C (17/12/2026):** 29/29 PASS partendo da 1.0.0-rc.1 e 29/29 PASS partendo da 2.0.0-dev.1 (58 esecuzioni complessive). Test in Chromium su due ambienti locali isolati con dati sintetici, aggiornamento reale del service worker e migrazione IndexedDB. Confronto integrale archivio prima/dopo comprese categorie personalizzate, outfit, meteo, spunte e template; backup V1/V2, rollback import e record non validi, record multipli, nome obbligatorio/descrizione facoltativa, conteggi, modifica e spostamento ID invariato, conferma/annullamento, viaggi archiviati, isolamento, concorrenza, offline, duplicazione viaggio senza documenti, cancellazione a cascata, ripristino, installazione nuova, migrazione non valida annullata con database V1 intatto. Cinque viewport senza overflow orizzontale, nessun errore JavaScript non gestito. Script ripetibile `tests/step-09c.mjs`, istruzioni `tests/README.md`. Safari e PWA su dispositivi fisici ancora da collaudare; 09C in attesa di approvazione.

- Revisione 0.9.1 (17/12/2026): registrata approvazione 09B e implementazione 09C. Il prossimo step è 09D – importazione, apertura offline e rimozione PDF; conservare il perimetro di sicurezza e backup già definito, nessuna pubblicazione prima di 09H.


### 09D — Allegati PDF e consultazione offline (2.0.0-dev.3, APPROVATO SU TEST AUTOMATICI)

- Il 17/12/2026 l'utente approva espressamente STEP 09C sulla base dei 58 test automatici e mantiene pendente il collaudo Safari. Autorizzata implementazione sul ramo `v2.0-documents`, nessuna pubblicazione. Base del commit: `9fe2f0b4b8e2d5112d3aecafdd4aa6697550419b`. `main`, GitHub Pages e Travel Pocket separato restano invariati.
- Editor dei record con selettore nativo multiplo (`accept=.pdf,application/pdf`), utilizzabile da File/PC; record testuale e modifiche ai PDF vengono preparati nella scheda e salvati con un'unica transazione mediante Salva record. Annulla non modifica il database; una selezione mista con file non valido viene respinta interamente, senza alterare la selezione precedente. Lo stesso PDF (nome e SHA-256 uguali) non viene inserito due volte nella stessa scheda. Nome file, dimensione e conteggi per record/categoria/viaggio sono reali. Aggiunta anche in record nuovo o già esistente, inclusi viaggi archiviati. Nessun PDF obbligatorio. Rimozione singola con conferma e successivo salvataggio; eliminazione del record avverte dei PDF.
- PDF conservati localmente come Blob immutabili `application/pdf` in `documentFiles` (id UUID, name, size, sha256, blob); ogni `documentRecords` contiene `attachmentIds` ordinati e unici. Una sola transazione IndexedDB per record e contenuti. Validazione dei riferimenti, ID, MIME, dimensioni, assenza di orfani; controllo concorrenza anche delle modifiche agli allegati. Eliminazione record, viaggio o singolo riferimento rimuove un Blob solo quando nessun record lo referenzia. Duplicazione ordinaria viaggio non copia documenti; preparata struttura per la replica 09E senza ulteriore copia fisica. Nessun invio al repository, server o cache HTTP dei PDF.
- Modulo locale `js/pdf.js`: controlla header `%PDF-`, marker finale `%%EOF`, dimensione e SHA-256; nome normalizzato e limitato a 180 caratteri. Si tratta di verifica di formato/integrità, non di parser PDF completo, antivirus o garanzia di apertura di ogni PDF; file particolari/danneggiati possono essere rifiutati. Apertura con URL Blob e viewer PDF del browser in nuova scheda, senza rete; l'azione Salva file resta disponibile come alternativa. Condivisione nativa Web Share di singolo PDF e dell'intero gruppo se supportata dalla piattaforma (`canShare`); fallback esplicito Salva file. Nessuna integrazione cloud automatica.
- Limiti tecnici prudenziali, da rivalutare in 09F dopo test su iPhone/iPad reali: 15 MiB per file, 50 MiB per l'intero archivio PDF (conteggio dei Blob unici), 80 MiB per il file JSON di export/import. Il limite complessivo è verificato nella transazione, non solo nella UI. Errore quota o limite: nessun salvataggio parziale. I PDF non sono compressi, ricampionati o modificati; lo SHA-256 verifica i byte originali. Safari può comunque cancellare lo storage locale; backup manuali consigliati e dati sensibili da proteggere.
- Migrazione additiva schema/IndexedDB 1 o 2 → 3 nella transazione `versionchange`: preserva integralmente viaggi, bagagli, spunte, categorie, outfit, template, meteo, record testuali e revisione; aggiunge riferimenti PDF vuoti e collezione file vuota. Archivio precedente non valido: abort, nessun reset e database originale intatto. Cache PWA `2.0.0-dev.3` con modulo PDF precaching. Nessuna migrazione su dispositivi reali o produzione.
- Backup PDF anticipato per salvaguardia: schema JSON 3 include tutti i Blob come Base64, nome, dimensione, SHA-256 e riferimenti. Export verifica hash; import verifica schema, limiti, codifica, formato, hash e relazioni prima di preview e conferma; ripristino atomico. Compatibilità import da backup schema 1 e 2, che non contengono PDF (sostituzione integrale, non fusione; backup preventivo offerto). Backup schema 3 non leggibile dalle build precedenti; file non cifrato, conservare privatamente. Aggiornati conteggi in Impostazioni, backup preventivo, cancellazione globale. Le funzioni 09F restano da consolidare con replica, archivi grandi, comportamento Safari e collaudo completo del backup finale.

**Collaudo automatico 09D (17/12/2026):** 34/34 PASS per ciascuna base distinta 1.0.0-rc.1, 2.0.0-dev.1 e 2.0.0-dev.2 (102 esecuzioni complessive). Test in Chromium headless e dati/PDF sintetici: Service Worker e IndexedDB reali; migrazione, rollback archivio non valido, selezione multipla, annullamento, file non validi, duplicati, limiti, contatori, rimozione, spostamento, concorrenza, apertura URL Blob con integrità byte verificata offline, download PDF e JSON reali, Web Share con API simulata (non interfaccia nativa), fallback, salvataggio/restore byte per byte, rifiuto backup corrotto, cancellazione reference-aware con fixture di riferimenti condivisi, 5 viewport e zero errori JS non gestiti. `tests/step-09d.mjs` ripetibile, `tests/README.md` istruzioni. Il viewer PDF effettivo (inclusi PDF multipagina e QR leggibili) e il menu Condivisione/File nativo di iOS non sono stati collaudati; Safari/PWA reale resta pendente. Nessun sito di prova pubblicato o dato reale caricato.

- Revisione 0.9.2 (17/12/2026): approvato 09C, implementato 09D; prossimo step 09E (replica record in più viaggi con riferimenti indipendenti e Blob condivisi). Nessun merge/deploy prima di 09H.

### 09E — Replica record tra viaggi (2.0.0-dev.4, APPROVATO SU TEST AUTOMATICI)

- Approvazione 09D del 17/12/2026: utente approva sulla base delle 102 esecuzioni automatiche; collaudo Safari/PWA installata resta pendente. Autorizzata implementazione 09E sul ramo esclusivo `v2.0-documents`, senza pubblicazione.
- Nel menu di ogni record, «Replica» apre un selettore a scelta multipla con nome, categoria e conteggio PDF del record. Viaggi programmati e precedenti distinti, ordinati come in Viaggi, con nome e date; il viaggio sorgente è escluso. Nessuna preselezione, CTA con conteggio dinamico, una sola conferma operativa, annullamento senza modifiche. Se non esistono altri viaggi, messaggio e chiusura. Feedback di successo solo dopo commit della transazione.
- Tutte le copie mantengono categoria, nome, descrizione (anche vuota) e riferimenti ordinati ai PDF; funzionano anche senza PDF e offline. Ogni replica ha un nuovo UUID e un array di riferimenti indipendente. Una nuova replica esplicita nello stesso viaggio crea un ulteriore record, senza sovrascrivere quello omonimo. Nessuna sincronizzazione tra copie.
- Replica multipla atomica in IndexedDB: verifica del record sorgente (anche modifiche o cancellazioni concorrenti) e di tutte le destinazioni prima della scrittura; rifiuto di selezione vuota, duplicata, sorgente o non più esistente. Una revisione per operazione completa e rollback integrale in caso di errore. Controlli del dialogo bloccati durante il salvataggio per evitare invii ripetuti.
- Nessun nuovo Blob o duplicazione di byte in replica. Il limite complessivo resta riferito ai PDF unici, non alla somma degli allegati visualizzati per viaggio. Le modifiche di nome, descrizione, categoria o riferimenti e la cancellazione di un record o viaggio non incidono sulle altre copie. Rimozione del Blob solo all'ultimo riferimento. La duplicazione ordinaria del viaggio conserva solo bagagli/oggetti come definito in 09A.
- Schema dati, versione IndexedDB e backup JSON restano 3 (nessuna nuova migrazione rispetto a 09D); compatibilità in ingresso da backup schema 1–3. Backup unico per Blob con più riferimenti, ripristino atomico; 09F resta dedicato al consolidamento, in particolare limiti e archivi grandi, ripristino e verifica finale. Versione/cache PWA aggiornata a 2.0.0-dev.4. Nessun upload, deployment, merge o modifica ai dati reali.

**Collaudo automatico 09E (17/12/2026):** 31/31 PASS su ciascuna delle quattro basi 1.0.0-rc.1, 2.0.0-dev.1, 2.0.0-dev.2, 2.0.0-dev.3 (124 esecuzioni complessive). Test in Chromium headless, server e profili browser temporanei, IndexedDB e Service Worker reali; fixture sintetiche inclusi PDF preesistenti su 09D: verifica conservazione di collezioni, ID, revisione e byte; selezioni e annullamento, replica singola/multipla/archiviata, ripetizioni, record senza PDF, modifiche indipendenti, conteggi, download offline reale, persistenza, rollback per concorrenza sorgente e destinazioni, garbage collection, backup e ripristino con riferimenti condivisi, duplicazione viaggio senza documenti, cinque viewport, zero errori JS non gestiti. Test ripetibili in `tests/step-09e.mjs`, istruzioni in `tests/README.md`. Collaudi Safari/PWA reale su iPhone/iPad, viewer PDF e share sheet nativo, archivi grandi e limiti storage restano da completare; nessun dato personale usato.

- Revisione 0.9.3 (17/12/2026): STEP 09D approvato su test automatici, STEP 09E implementato in attesa di approvazione; prossimo STEP 09F – backup, ripristino e migrazione V1.0. Nessuna pubblicazione prima di 09H e approvazione esplicita.

### 09F — Consolidamento backup, ripristino e migrazione (2.0.0-dev.5, IMPLEMENTATO E COLLAUDATO AUTOMATICAMENTE)

- Approvazione 09E del 17/12/2026 sulla base delle 124 esecuzioni automatiche, Safari/PWA reale pendente. Autorizzata implementazione 09F soltanto su `v2.0-documents`, senza pubblicazione. Schema dati, IndexedDB e backup JSON restano 3: nessuna nuova migrazione rispetto a 09D, compatibilità in ingresso con schema 1, 2 e 3.
- Esportazione da snapshot validato: verifica della struttura e delle associazioni prima della preparazione, controllo SHA-256 per ogni PDF, Base64 canonico a blocchi; costruzione File per parti senza serializzare l'intero archivio Base64 in una singola stringa JSON. Verifica preventiva della dimensione UTF-8 finale inclusi metadati e spazi Base64; controllo della dimensione effettiva del file. Riduce i picchi di memoria, ma non garantisce il comportamento a pieno carico su Safari. Un PDF condiviso compare una sola volta nel backup e tutti i riferimenti indipendenti sono mantenuti.
- Limiti prudenziali invariati: 15 MiB per file, 50 MiB di PDF unici, 80 MiB per backup JSON. Nessuna compressione/modifica dei byte, nessuna eliminazione automatica; se metadati e payload eccedono il limite, export bloccato senza modifica dell'archivio. In import rifiuto di file vuoti o sovradimensionati prima della lettura, metadati e grafo riferimenti verificati prima di decodificare i PDF, controllo della codifica canonica e SHA-256. Verifica finale dello snapshot candidato anche prima della transazione atomica di sostituzione; controllo della revisione attesa invariato.
- Impostazioni: conteggio distinto dei riferimenti PDF, file unici e spazio fisico, indicazione dimensione e progressione verifica in export/backup preventivo; condivisione gestita con fallback download se non supportata. Anteprima import con schema sorgente e avviso specifico se schema 1 privo di documenti/PDF o schema 2 privo di PDF. Il ripristino sostituisce tutto, non fonde. Backup preventivo preparato prima dell'anteprima e disponibile per salvataggio/condivisione; se fallisce la preparazione, nessuna operazione distruttiva viene proposta. Salvataggio preventivo consigliato, non dichiarato automaticamente completato. Conferma esplicita e doppia conferma per cancellazione globale conservate; pulsanti e chiusura del dialogo bloccati durante operazioni in corso, errori inline e ripristino dei controlli, nessuna conferma ridondante.
- Nessun dato personale usato, nessun invio al repository di backup/PDF reali. Invariati `main` e produzione; cache PWA 2.0.0-dev.5. I backup non sono cifrati; la verifica SHA-256 controlla l'integrità dei byte, non autentica il mittente né rileva malware. Importazione Travel Pocket separata non inclusa, come da 09A.

**Verifica preliminare 09F (17/12/2026, storico):** 16/16 gruppi di verifica logica isolata PASS, eseguiti sul codice effettivo con API Blob/File, digest, structuredClone e transazione simulate. Verificati confini Base64, byte/Unicode, riferimenti, conteggi, compatibilità schemi, rifiuto grafi corrotti, limiti in ingresso, snapshot e delega revisione. Il digest simulato NON è SHA-256 e il mock NON certifica IndexedDB/Service Worker. Ripetibili con `tests/step-09f-logic.mjs`. Ambiente esecutivo non disponibile (avvio fallito); suite `tests/step-09f.mjs` predisposta, non eseguita: aggiornamenti da cinque basi, Blob/File/SHA-256/IndexedDB/SW reali, UI export/import/rollback, backup preventivo, offline, integrità e archivio sintetico al limite 50 MiB (opzionale PACK_LARGE=1). Prima di approvare 09F eseguire tale suite nel browser, con configurazione isolata; Safari/PWA su iPhone/iPad resta pendente anche dopo i test Chromium. Non equiparare le 16 verifiche isolate al precedente collaudo automatico browser.

- Revisione 0.9.4 (17/12/2026): 09E approvato su test automatici; 09F implementato ma con collaudo browser da eseguire. Completare il collaudo automatico 09F prima di 09G; 09H esclusivamente dopo approvazione esplicita.

**Collaudo automatico definitivo 09F (17/12/2026):** SUCCESS tramite GitHub Actions [run 50029746850](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50029746850), commit certificato `acd2e977e70f54a9ccafd5a11a36d4ab1ce1f442`, runner Ubuntu 24.04, Node 22 e Playwright 1.51.1/Chromium. Ambiente locale non disponibile; workflow isolato `.github/workflows/step-09f-tests.yml` limitato al ramo `v2.0-documents`, permessi contents: read, senza deployment o scritture su produzione. Primo tentativo interrotto per incompatibilità del runner Ubuntu 26.04 con Playwright; runner fissato a 24.04. Prima suite browser 81/81 PASS, poi estesa con due verifiche reali di persistenza e recupero dell'archivio da 50 MiB. Il confronto aggiuntivo dei metadati inizialmente effettuato con JSON.stringify ha evidenziato la differenza di ordine delle proprietà; sostituito con confronto strutturale ricorsivo esatto (array ordinati, proprietà confrontate indipendentemente dall'ordine), senza modificare il codice dell'app o ridurre la verifica dei dati.

| Base iniziale | Esito browser |
| --- | ---: |
| V1.0 (1.0.0-rc.1) | 16/16 |
| 09B (2.0.0-dev.1) | 16/16 |
| 09C (2.0.0-dev.2) | 16/16 |
| 09D (2.0.0-dev.3) | 16/16 |
| 09E (2.0.0-dev.4), esteso 50 MiB | 19/19 |
| **Totale browser reale** | **83/83** |
| Verifiche logiche isolate (API simulate, separate) | 16/16 |

Totale esecuzione definitiva: 99/99 gruppi di verifica, dei quali 83 browser reali e 16 simulati. Verifiche: preservazione di tutte le collezioni, ID, revisione e Blob delle fixture di migrazione; backup precedenti importabili, riferimenti condivisi, export/download JSON reale offline, dimensione UTF-8 esatta, backup preventivo, annullamento, ripristino confermato offline, rifiuto digest alterati e input vuoti/sovradimensionati, protezione revisione concorrente, avvisi schemi legacy, codifica canonica, zero errori JS non gestiti. Nel test esteso 4 PDF sintetici (15+15+15+5 MiB = 50 MiB), esportazione sotto 80 MiB, decodifica e SHA-256 nativi, ripristino atomico nel database IndexedDB temporaneo, rilettura e nuova verifica hash e metadati di ogni PDF, recupero completo dell'archivio precedente byte per byte. Il test di carico è di integrità/storage, non del viewer. Non è stato utilizzato alcun archivio reale. Il candidato applicativo resta 2.0.0-dev.5, schema 3, invariato rispetto all'implementazione.

- Revisione 0.9.5 (17/12/2026): chiuso il collaudo automatico 09F con tutti gli esiti positivi; in attesa di approvazione utente per passare a 09G. Safari e PWA installata su iPhone/iPad reali, viewer e condivisione nativa, memoria/quota dei dispositivi restano pendenti. Nessuna pubblicazione o modifica al ramo main; rilascio 09H solo dopo autorizzazione esplicita.

### 09G — Collaudo integrato della V2.0 (AUTOMATICO APPROVATO; IPHONE 14/14 DOPO RETEST)

- Approvazione esplicita di 09F del 17/12/2026, 83/83 test browser e 16/16 verifiche isolate, incluso round-trip IndexedDB da 50 MiB e recupero archivio precedente. Utente autorizza l'avvio di 09G. Limiti prudenziali invariati (15 MiB per PDF, 50 MiB unici, 80 MiB backup); nessun automatismo di eliminazione a fine viaggio. I viaggi conclusi e relativi documenti restano consultabili, copie con Blob condivisi contano una volta. Eventuale aumento dei limiti da valutare dopo collaudo Safari su dispositivo reale; non autorizzato in questo step.
- Collaudo della stessa build 2.0.0-dev.5, schema 3: scenario integrato da installazione nuova attraverso viaggi/meteo (risposte API simulate), bagagli, outfit, oggetti, picklist, template, documenti, backup/ripristino offline, archiviazione e cancellazione reference-aware. Regression test 09D/09E/09F sul candidato attuale e verifica responsive. Nessun dato personale, nessun accesso all'archivio di produzione. CI isolata sul ramo `v2.0-documents`; nessuna pubblicazione. Esiti registrati di seguito.

**Collaudo automatico definitivo 09G (17/12/2026):** SUCCESS tramite GitHub Actions [run 50032225374](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50032225374), commit certificato `b549d3de832198bdf979d2448b904e44b2c1d9cd`. Runner Ubuntu 24.04, Node 22, Playwright 1.51.1 e Chromium headless; server locale, profili temporanei, soli dati sintetici. Workflow `.github/workflows/step-09g-tests.yml` limitato al ramo di sviluppo, permessi contents: read, nessun deployment. Le prime esecuzioni hanno evidenziato selettori ambigui o errati nel nuovo test UI; corretti esclusivamente i locator e l'attesa dell'aggiornamento della dashboard, senza modifiche applicative o riduzione delle verifiche. Le suite 09D/09E accettano PACK_EXPECTED_VERSION per verificare il candidato attuale senza cambiare le asserzioni funzionali.

| Suite | Gruppi PASS |
| --- | ---: |
| 09G — installazione nuova e percorso integrato | 27/27 |
| 09F — migrazioni da cinque basi, backup e ripristino, archivio 50 MiB | 83/83 |
| 09D — regressione PDF da V1 e 09C (34 per base) | 68/68 |
| 09E — regressione replica da 09D | 31/31 |
| **Totale browser reale** | **209/209** |
| 09F — verifiche logiche isolate con API simulate | 16/16 |
| **Totale gruppi eseguiti** | **225/225** |

Il nuovo percorso integrato verifica creazione e archiviazione viaggi, date, meteo con risposte API deterministiche (incluse previsione parziale, troppo presto, errore e cache offline), bagagli standard ripetuti e personalizzati, peso, outfit, categorie e quantità facoltative, spunte e spostamento, picklist, template e import selettivo, sincronizzazione delle viste, aggiunta PDF offline dal viaggio, replica in viaggi programmati e archiviati, download offline con byte identici, duplicazione ordinaria del viaggio senza documenti, cancellazioni mirate, export/import completo da UI di tutte le collezioni, ripristino di metadati/referenze/byte e reload offline senza errori JS non gestiti. Sette viste e cinque viewport. Eseguite nuovamente tutte le prove 09F compreso ripristino di 50 MiB in IndexedDB temporaneo, rilettura e hash nativi dei PDF e recupero completo dell'archivio precedente. I 50 MiB sono il limite prudenziale dell'archivio PDF unico, non una garanzia di quota iOS; i PDF sintetici grandi certificano integrità/storage, non la resa del viewer. Nessuna cancellazione automatica al termine del viaggio. Limiti invariati 15/50/80 MiB.

- Revisione 0.9.7 (17/12/2026): completato collaudo automatico 09G; approvazione utente pendente. Restano da verificare Safari/PWA installata su iPhone/iPad reali, viewer PDF/QR, condivisione e File nativi (API host simulata nei test), memoria/quota reale e meteo con collegamento live. Prima di 09H predisporre un ambiente di collaudo isolato, senza dati personali e senza sostituire la PWA di produzione, ed eseguire i collaudi reali. Il rilascio 09H richiede approvazione esplicita separata. Il candidato applicativo resta 2.0.0-dev.5, schema 3: solo test, CI e documentazione aggiunti/aggiornati in 09G. Nessun merge, pubblicazione o intervento sui dati reali.

**Approvazione utente 09G (17/12/2026):** approvato lo STEP 09G sulla base delle 225 verifiche automatiche (209 Chromium con IndexedDB/SW reali, 16 logiche isolate). Autorizzata la predisposizione del collaudo Safari/PWA isolato su iPhone, con preservazione di tutti i dati e divieto di pubblicazione in produzione.

**Ambiente privato di collaudo iPhone predisposto (17/12/2026):**
- [Banco prova Safari/PWA](https://pack-manager-collaudo-iphone-v2.feymangrove8.chatgpt.site/) — sito di test privato separato da GitHub Pages; accesso limitato al proprietario e autenticazione ChatGPT richiesta solo per il sito di test. Non è previsto un account per Pack Manager di produzione. Verificato il deployment privato riuscito e il gate di accesso; accesso al candidato su iPhone reale non ancora verificato.
- App servita dal percorso `/candidate/` del dominio di test: tutti i 22 file applicativi (HTML, CSS, JS, manifest, SW e icone) verificati byte per byte rispetto ai Git blob del commit certificato `b549d3de832198bdf979d2448b904e44b2c1d9cd`. Nessuna modifica applicativa, schema 3 e versione 2.0.0-dev.5 invariati.
- Origine HTTPS distinta da quella di produzione; IndexedDB e Cache Storage separati per origine; il Service Worker è limitato a /candidate/. La pagina banco prova e i materiali sono al di fuori dello scope del SW del candidato. Non importare dati veri, non modificare l'installazione V1, non cancellare i dati di Safari, non utilizzare l'app di test per il viaggio reale. Installare esclusivamente il candidato chiamandolo «Pack Manager TEST».
- Banco prova con 14 verifiche manuali S01–S14 e selettori PASS/FAIL/N/A, note e copia esiti. Fixture: backup schema 1 con 3 viaggi, 1 bagaglio, 1 outfit, 2 oggetti e 1 template; un PDF valido a due pagine con QR dimostrativo, uno a pagina singola, un backup non valido; generatore locale di 4 PDF validi da 15+15+15+5 MiB. Verificati fuori da Safari la compatibilità del backup con il parser candidato, rifiuto del backup invalido, header/trailer, dimensioni esatte e SHA-256 nativi Node dei quattro PDF, apertura strutturale di un PDF grande via pdfinfo e conteggio pagine del PDF piccolo. Nessun dato personale o PDF reale incluso. Prova di 50 MiB su iPhone ancora pendente.
- Protocollo dettagliato: `tests/safari-09g.md`. Collaudi reali da registrare con modello iPhone, iOS, modalità Safari/PWA, esiti e note; iPad reale resta separatamente pendente. Se accesso, storage o service worker del servizio di anteprima non funzionano, dichiarare blocco dell'ambiente e non migrare dati né cambiare produzione. Il collaudo di import backup V1 non equivale a testare in-place l'aggiornamento della PWA V1 su iPhone: le 5 migrazioni reali IndexedDB sono già coperte dalle suite Chromium, il test nativo della migrazione in-place resta un limite da valutare prima del rilascio.
- Revisione 0.9.8 (17/12/2026): STEP 09G approvato su automatici; ambiente privato pronto, esiti Safari/PWA reali non ancora raccolti. 09H non autorizzato; main, GitHub Pages, schema e codice applicativo invariati. Ogni rilascio richiede approvazione esplicita separata.

**Resoconto utente iPhone (18/12/2026):** candidato 2.0.0-dev.5, 13 PASS, 1 FAIL, 0 N/A, 0 pendenti dichiarati dal banco prova. Esiti riferiti, non verificati direttamente dall'assistente.

| Prova | Esito utente |
| --- | --- |
| S01 Apertura e installazione | PASS |
| S02 Importazione legacy | PASS |
| S03 Funzioni bagagli e template | PASS |
| S04 Importazione PDF multipla | PASS |
| S05 Viewer PDF e QR | PASS |
| S06 Salva su File e condivisione | PASS |
| S07 Replica e riferimenti | PASS |
| S08 Meteo live | PASS |
| S09 Offline reale nella PWA | PASS |
| S10 Backup piccolo e rifiuto dati invalidi | PASS |
| S11 Carico 50 MiB | FAIL |
| S12 Backup grande, recupero e integrità | PASS dichiarato; verifica a 50 MiB non confermata finché S11 non riesce |
| S13 Layout e stabilità | PASS |
| S14 Separazione dalla V1.0 | PASS |

Nota utente: «Non mi fa importare i pdf perché hanno dimensione 15,7 MB e il limite per singolo pdf è 15». Non disponibile il messaggio completo, l'origine dei file selezionati o la misura in byte rilevata da Safari. Non attribuire ancora la causa a una regressione, al formato decimale o alle dimensioni effettive trasferite. Il limite approvato è **15 MiB = 15.728.640 byte ≈ 15,73 MB decimali**, inclusivo; 50 MiB = 52.428.800 byte. Il codice di importazione/model usa confronti inclusivi in byte, non valori decimali approssimati. Verifica diagnostica locale Node 24 sul modulo effettivo del candidato e sulle fixture originali: tutti i PDF 15+15+15+5 MiB accettati da preparePdfBatch, 50 MiB complessivi; file esatto 15 MiB accettato, file di 15 MiB + 1 byte respinto. Non è un retest UI su iOS e non prova il comportamento dei file effettivamente scelti dall'utente.

Predisposto archivio ZIP separato per retest (senza alterare i PDF tramite eventuale ricodifica dei singoli file in consegna): cartella archivio-50MiB con 5 PDF distinti da 10 MiB (10.485.760 byte ciascuno, 52.428.800 byte totali), tutti accettati dal parser reale in Node; cartella limite-singolo con PDF esatto 15 MiB da verificare separatamente ad archivio di test vuoto. Prima salvare e conservare il backup sintetico TEST; non importare né cancellare mai sulla V1 reale. Se il retest S11 riesce, ripetere S12 sull'archivio verificato da 50 MiB; se non riesce, raccogliere screenshot del messaggio e dimensioni/archivio effettivi. Nessun aumento limiti, cambio codice, schema o build; nessuna modifica a staging o deploy produzione. iPad reale e rischio di migrazione in-place su Safari rimangono separatamente pendenti.

- Revisione 0.9.9 (18/12/2026): registrati gli esiti manuali iPhone e la diagnosi preliminare; STEP 09G approvato su automatici, collaudo carico reale non chiuso; 09H non autorizzato. Invariati main e dati esistenti.

**Chiusura retest iPhone (18/12/2026):** all'invito a ripetere S11 con cinque PDF da 10 MiB ciascuno e il backup completo S12, l'utente conferma «Apposto test superati». Registrato esito positivo del retest S11/S12 e collaudo iPhone complessivo 14/14 sulla base dei risultati riferiti dall'utente. Il FAIL iniziale resta nello storico. Non è stato comunicato un risultato separato per l'opzionale file esatto da 15 MiB in Safari, né il messaggio d'errore originale; causa del primo FAIL non determinata. Il confine inclusivo del singolo file è confermato in verifica locale e regressioni automatiche; non si attribuisce un PASS nativo specifico non riportato. Nessun aumento limiti, cambio codice, schema o build; candidato 2.0.0-dev.5, 225/225 automatici invariati. iPad reale e aggiornamento in-place da V1 a V2 su Safari non eseguiti; l'importazione legacy e l'archivio isolato sono invece coperti dal collaudo iPhone riferito. 09H resta subordinato ad autorizzazione esplicita, backup preventivo locale e verifica post-rilascio; nessun deploy o modifica al ramo main né ai dati reali.

- Revisione 0.9.10 (18/12/2026): chiuso collaudo iPhone 14/14 su conferma utente dopo retest, in attesa di decisione esplicita sul rilascio 09H. Nessun cambiamento applicativo.

### 09H — Rilascio V2.0 (COMPLETATO SU IPHONE; IPAD PENDENTE)

- 18/12/2026: utente approva 09G e autorizza espressamente la pubblicazione in produzione della V2.0, preservando tutti i dati e predisponendo le verifiche post-rilascio.
- Base applicativa certificata `b549d3de832198bdf979d2448b904e44b2c1d9cd` (225/225 automatici, iPhone 14/14 dopo retest riferito). Verificato che la storia successiva su v2.0-documents fino ad `ae07caa4ba5be841ed259a6d72eb3c6c067a61a6` modifica solo documentazione. Ramo `v1.0-preserved` conserva la versione precedente `8b1ac3372e74fc99dea4650bd416a67f57b53c04` senza riscrivere la storia.
- Release 2.0.0: dal candidato già approvato cambiano esclusivamente le stringhe versione in index.html e Impostazioni, il footer «Pack Manager · V2.0» e il nome della cache shell in sw.js, per aggiornamento PWA. Identità e scope manifestati, URL, icone, modello, nome database `pack-manager-data`, store `archive`, key `state`, migrazione transazionale additiva schema 1→3 e backup restano identici al candidato. Nessuna cancellazione di IndexedDB; cache shell precedente rimossa dal normale SW. Non rimuovere o reinstallare l'app.
- Ripetere CI 09G integrale, con versione attesa esatta 2.0.0, sul commit di release in v2.0-documents; nessun deploy da workflow di collaudo. Test 09F/09G accettano PACK_EXPECTED_VERSION e mantengono default storico, workflow 09F e 09G fissati alla release. Non indebolire le asserzioni.
- Prima della promozione di main confermare backup JSON V1 recente salvato localmente dall'utente nei dispositivi contenenti dati; non chiedere copia né pubblicarla. È impossibile verificarne il contenuto o salvarlo da remoto. Se mancante, attendere. Dopo CI verde e conferma backup, fast-forward non forzato su main solo se resta esattamente sul commit V1 previsto; verificare Pages. Nessun cambio origine/configurazione Pages.
- Verifiche post-rilascio in `tests/release-09h.md`; controlli remoti su build/asset/manifest/Service Worker e checklist iPhone per dati reali, offline, aggiunta PDF sintetico e backup schema 3. iPad e migrazione in-place Safari non sono stati collaudati prima della release; quest'ultima va verificata sul dispositivo dopo backup. Non effettuare rollback diretto a codice V1 dopo che IndexedDB è migrato a 3 (V1 non legge schema/DB 3); conservare dati e backup V2, correggere in avanti oppure progettare recupero esplicito isolato. Nessuna produzione ancora modificata.

- Prima esecuzione CI release 50280364535: regressione 09D su base 09C leggeva ancora schema 2 perché il filtro `.includes('2.0.0')` corrispondeva anche all'etichetta `2.0.0-dev.2`. Corretto nei test 09D e 09E il confronto dell'etichetta a uguaglianza esatta, allineato a 09F/09G; asserzioni di migrazione e codice applicativo invariati. Nuova CI integrale richiesta prima della promozione.

**Certificazione release 2.0.0 (18/12/2026):** [CI integrale run 50280632098](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50280632098), commit `f631ce5a1aad63fec06b3ffa33069641d192fb18`, 225/225 PASS (209 Chromium con IndexedDB/SW reali, 16 logiche isolate). 27 scenario integrato, 83 migrazione e backup/50 MiB, 68 regressione PDF, 31 replica, 16 isolati. Tutti gli step job conclusi con successo. Rispetto alla build dev.5 certificata, i soli file applicativi modificati sono index.html, sw.js e js/views/settings.js, con stringhe versione/cache e footer; modello, migrazione, PDF, backup, manifest, icone invariati. Nessun deploy effettuato. Backup preventivo V1 sul dispositivo chiesto all'utente, conferma non ancora ricevuta al momento della registrazione. Promuovere a main solo dopo conferma esplicita, mantenere URL e origine, verificare deployment e app come da protocollo. Revisione 0.9.12.

**Conferma backup e preflight produzione (18/12/2026):** l'utente conferma di aver salvato il backup JSON V1.0 aggiornato su tutti i dispositivi contenenti dati e chiede di procedere con produzione e verifiche. Non è stato richiesto, trasmesso o ispezionato alcun file reale. Verificati: main `8b1ac3372e74fc99dea4650bd416a67f57b53c04`, ramo v1.0-preserved allo stesso commit, CI verde 225/225 per `f631ce5a1aad63fec06b3ffa33069641d192fb18`, ramo v2.0-documents `659e354e84e29c0f1ed568a992873622bdec40f4` con sole quattro modifiche documentali rispetto al commit certificato, main antenato senza divergenze. Autorizzata promozione fast-forward non forzata della stessa build applicativa 2.0.0, senza cambiare origine Pages. Verifica post-rilascio da registrare. Revisione 0.9.13.

**Rilascio ufficiale (18/12/2026):** main promosso senza force da `8b1ac3372e74fc99dea4650bd416a67f57b53c04` a `a603440829974ea246430ae7c1515c68a571e4d0`; rispetto alla build certificata `f631ce5a1aad63fec06b3ffa33069641d192fb18` differiscono esclusivamente quattro file documentali. GitHub Pages [run 50281837718](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50281837718) SUCCESS (build, deploy e report-build-status verdi, deployment ID `a603440829974ea246430ae7c1515c68a571e4d0`, URL dichiarato dal job `https://bernardottoomar-svg.github.io/Pack-manager/`, invariato rispetto a V1). Base V1 conservata nel ramo v1.0-preserved. Nessuna modifica della configurazione Pages, del manifest, del nome database o dell'archivio locale; nessuna acquisizione dati reali. 

**Verifica post-rilascio remota (18/12/2026):** [run 50282067741](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50282067741) SUCCESS, commit di test `091be8f8c5f8ceccceb37cf3bbb44a9eb2c59458`, 27/27 verifiche. Workflow read-only su v2.0-documents, `tests/step-09h-live.mjs`: GET HTTPS su root e 22 asset applicativi confrontati SHA-256 con i Git blob del commit certificato (23/23), identità/scope/start_url/standalone del manifest (1), avvio Chromium effettivo su Pages e SW attivo/versione 2.0.0 (1), archivio schema 3 vuoto in profilo temporaneo isolato (1), reload offline e tab Documenti senza errori JS non gestiti (1). Il profilo sintetico non è l'archivio dell'utente; non dimostra l'avvenuta migrazione locale su Safari. Nessun dato reale trasmesso, cancellato o importato. I test manuali 14/14 di staging restano riferiti dall'utente, non sono un collaudo in-place della V1.
 
Lo STEP 09H ha completato pubblicazione e controlli remoti. Resta la verifica post-rilascio del dispositivo originale: aggiornamento online conservando l'icona, confronto conteggi viaggi/bagagli/oggetti/template, accesso Documenti, offline, nuovo backup schema 3 (senza sovrascrivere quello V1), eventuale collaudo iPad. Non reinstallare o ripristinare dati se la migrazione fallisce; conservare i backup e diagnosticare in avanti. Non dichiarare preservazione effettiva dei dati locali prima della conferma utente. Revisione 0.9.14.


**Chiusura ufficiale STEP 09H (18/12/2026):** l'utente conferma esplicitamente tutti i cinque controlli post-rilascio su iPhone, il funzionamento corretto di Pack Manager V2.0 e la presenza di tutti i propri dati. Esiti registrati come riferiti dall'utente: versione 2.0.0, dati precedenti conservati (viaggi, bagagli, spunte e template), accesso Documenti, consultazione offline e nuovo backup JSON V2 salvato. Migrazione in-place della PWA originale su iPhone confermata tramite esito utente (non osservata direttamente dall'assistente). STEP 09H CHIUSO su iPhone; 225/225 automatici, 14/14 iPhone staging, 27/27 remoto, 5/5 post-rilascio utente. Restano separati il collaudo iPad reale e il riscontro nativo specifico per il singolo PDF esatto 15 MiB. Nessuna modifica applicativa o ai dati. Revisione 0.9.15.

## STEP 10A — Identità grafica coordinata (APPROVATO)

Richiesta del 18/12/2026: rendere Pack Manager riconoscibile come parte della stessa collana di Meal Prep Manager, coordinando palette interna e icona. Riferimento letto nel repository `bernardottoomar-svg/meal-prep-manager` (main, `src/style.css`, `public/icons/icon.svg`, `public/manifest.webmanifest`).

- Proposta: fondo lavanda #F8F5FC, superfici #FFFFFF, testo #241536, testo secondario #685875, linee #E5D9EF, lavanda soft #F1E3FF, viola #7928FF (icona/gradiente) e #6420D1 (testo/azioni secondarie), magenta #C00090 per azioni primarie e selezioni, #E900AD per l'accento grafico del gradiente. Stati pericolo/avviso distinguibili, rispettivamente #B42342 / #915306; verificare contrasto e leggibilità.
- Icona proposta: stessa base quadrata arrotondata, gradiente magenta #E900AD → viola #7928FF e pittogramma bianco lineare come Meal Prep Manager, con valigia anziché pentola. Preparare PNG 192/512, maskable e apple-touch-icon; mantenere identità, nome, start_url e scope PWA.
- Solo redesign visivo dopo approvazione: applicare palette a Viaggi, Documenti, Template, Impostazioni, bagagli, progressi, modali, navigazione e stati; conservare layout responsive, funzioni, struttura locale e schema 3. Nessuna nuova funzionalità, modifica ai PDF, cancellazione o migrazione dati.
- Proposta di versione 2.1.0, ramo separato `v2.1-family-theme`, collaudo automatico di regressione e anteprima isolata iPhone; eventuale pubblicazione solo dopo approvazione, conferma backup e autorizzazione esplicita. Safari/iOS può trattenere l'icona precedente: nessuna disinstallazione o cancellazione dati per forzare l'aggiornamento; verificare in modo isolato prima di decidere come gestire l'icona installata.

Alla registrazione di questa proposta non era stato implementato né pubblicato alcun redesign. Il tema produzione resta quello V2.0.0.


## STEP 10B — Redesign coordinato (IMPLEMENTATO, CI COMPLETA PASS)

- 18/12/2026: approvazione integrale dell'utente dello STEP 10A, inclusi palette e icona coordinate con Meal Prep Manager; autorizzato 10B sul ramo separato `v2.1-family-theme`, senza pubblicazione. Base esatta `074fdc1c30ea8e516aff52543cc52b757f0cbe8d` (V2.0.0 certificata, aggiornamento documentale 09H). Verificati tutti i 40 Git blob della base.
- Versione candidata 2.1.0-dev.1: CSS con token semantici Magenta #C00090, viola #7928FF → #A021D1 per hero, testo viola #6420D1, testo #241536, sfondo #F8F5FC, superfici #FFFFFF, lavanda #F1E3FF e pericolo #B42342. Selezione tab #B00082; contrasto per testo e azioni verificato. Applicato su tutte le schermate, modali, bagagli/outfit, progressi, categorie, PDF, template e impostazioni; geometria responsive, navigazione e funzionalità invariate.
- Icona originale coordinata approvata: gradiente #E900AD → #7928FF e valigia bianca lineare. Sorgente `assets/icons/icon-v21.svg`; PNG 192/512, maskable 512 (pittogramma in safe circle), Apple touch 180 a pieno sfondo. URL dei soli asset iconici versionati con suffisso -v21; PNG V2.0 preservati. Nuovi asset in precache shell 2.1.0-dev.1; stesso nome, id, scope, start_url e display del manifest. Safari può conservare la vecchia icona installata; non cancellare l'app o i dati per forzare l'aggiornamento.
- Nessuna modifica alle logiche JS salvo stringa versione in settings.js; IndexedDB schema 3, DB/store/key, modello, allegati PDF, replica, migrazione, limiti 15/50/80 MiB, backup e ripristino invariati. Nessun dato personale usato, nessuna sincronizzazione, nessuna scrittura su main o Pages.
- Verifiche locali Chromium su fixture sintetiche: 27/27 percorso integrato 09G, 16/16 logiche isolate 09F, 19/19 upgrade dalla V2.0.0 con confronto integrale di collezioni, ID, revisione e Blob, roundtrip e ripristino 50 MiB; 11/11 gruppi test tema 10B (manifest/icone/cache, contrasto, palette effettiva, componenti, responsive e offline, archivio inalterato). Totale 73/73. Screenshot effettivi controllati su telefono e tablet simulati; nessun esito iOS nativo attribuito.
- Nuovo workflow `.github/workflows/step-10b-tests.yml` esclusivamente su ramo v2.1-family-theme, permessi contents: read, senza deployment. Ripete le 225 verifiche della certificazione 09G, aggiunge 19 upgrade/carico da V2.0.0 e 11 gruppi visivi; attesi 255 PASS. In `tests/step-09f.mjs` esteso il filtro di ammissione alla versione esatta 2.0.0 (non allentate le asserzioni di integrità), per testare la release reale in un worktree locale invece che su produzione.
- STEP 10C: collaudo automatico completo, anteprima Safari/PWA isolata e riscontro utente per tema, icona e persistenza offline. iPad reale e comportamento icona già installata da verificare. STEP 10D: solo con approvazione esplicita e backup preventivo. Produzione e ramo V1 preservati.

**Certificazione automatica STEP 10B (18/12/2026):** [CI completa run 50286427680](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50286427680), eseguita sul commit candidato `9e3dba8e48ad64358b296a66e752603becd0a36d`, SUCCESS. Dalle righe PASS effettive: 27 integrate, 16 logiche isolate, 83 migrazione e backup/50 MiB da cinque basi, 68 PDF, 31 replica, 19 aggiornamento da V2.0.0 con 50 MiB e 11 gruppi tema/PWA = 255/255 (239 Chromium, 16 logici isolati). Tutti gli step verdi, nessun errore. Verificati layout e colore effettivi su browser, no-overflow su 320/390/1024 px, cache asset, invarianza dello stato. Verifiche locali 73/73 aggiuntive, non sommate alla CI. Nessun deploy e nessuna modifica a main; V2.0.0 resta in produzione. 10B implementato e collaudato automaticamente, in attesa di approvazione utente; STEP 10C per anteprima isolata e riscontro Safari/PWA iPhone (iPad reale pendente). Revisione 0.10.1.


## STEP 10C — Collaudo nativo isolato (AVVIATO; ESITI PENDENTI)

- 18/12/2026: utente approva 10B sulla base di 255/255 verifiche automatiche e autorizza predisposizione del collaudo Safari/PWA isolato, nessuna pubblicazione in produzione.
- Banco prova [Pack Manager – Collaudo V2.1 iPhone](https://pack-manager-collaudo-v21-iphone.feymangrove8.chatgpt.site/) su origine distinta da GitHub Pages; accesso custom solo proprietario verificato prima e dopo deployment. Site source commit `a2902c463a4e70d9e48658f289aeffbc67682f86`, deployment `appgdep_6b254bf463788191bbf195d301ce03fd` SUCCESS. Prima sincronizzazione sorgenti bloccata dalla catena TLS del proxy, risolta con CA d'ambiente (nessuna disabilitazione verifica TLS). Nessun cambiamento a main o sito GitHub Pages.
- Percorso /candidate/: copia byte per byte dei 27 asset runtime del commit certificato `9e3dba8e48ad64358b296a66e752603becd0a36d` (2.1.0-dev.1). Percorso /upgrade/: base esatta V2.0.0, 22 asset runtime del commit `074fdc1c30ea8e516aff52543cc52b757f0cbe8d`. Verificati Git blob e uguaglianza dei file nell'archivio di deployment (55 file). Nessuna modifica applicativa, manifest e SW esatti; nome PWA TEST scelto manualmente dall'utente in Safari. La pagina checklist usa solo localStorage per gli esiti, non accede all'IndexedDB app. I due percorsi TEST sono sulla stessa origine privata e possono condividere archivio/cache in Safari; eseguire fase A prima di B, non aprire le due PWA in parallelo. La produzione ha origine distinta.
- Forniti backup schema 3 totalmente sintetico, due PDF di prova e backup volutamente invalido. Il JSON è verificato con i validatori reali 2.0.0 e 2.1.0-dev.1: 3 viaggi, 1 bagaglio, 1 outfit, 2 oggetti (1 pronto), 1 template, 2 record, 2 PDF unici, 3 riferimenti (6.8 KiB). Nessun file personale o backup reale ricevuto o pubblicato.
- Protocollo in `tests/safari-10c.md`: fase A A01–A08 (candidato nuovo; icona, tema, funzioni, PDF, backup, offline, separazione); B01 preparazione della PWA V2.0 isolata con dati sintetici e backup. Solo dopo esiti e conferma B01, aggiornare ESCLUSIVAMENTE il percorso /upgrade/ del sito TEST allo stesso candidato, mantenendone origine/scope/id/start_url. B02–B04 verificano versione, preservazione archivio e icona installata senza reinstallazione (il refresh icona iOS può risultare non avvenuto; riportare separatamente). L'installazione di due PWA TEST e l'upgrade non devono toccare la PWA reale; non cancellare cache/dati di produzione, non importare backup veri o dati personali nel banco prova.
- Pubblicazione TEST confermata dal servizio hosting; accesso effettivo da Safari iPhone, installazione, offline e aggiornamento nativo non eseguiti dall'assistente. Nessun PASS manuale ancora attribuito. I test da 50 MiB restano coperti da 10B CI; il retest manuale non è richiesto per un redesign solo grafico salvo anomalie. iPad reale pendente. STEP 10D soltanto dopo esito/approvazione 10C, autorizzazione esplicita e backup preventivo. Revisione 0.10.2.


**Riscontro 10C A01 (18/12/2026):** l'utente segnala che l'icona appena installata sulla Home iPhone è la lettera P viola, non la valigia (posizione Home confermata). A01 non superato per il solo requisito icona; altri esiti non ancora riferiti. Controllo effettivo del sito TEST: richieste autenticate GET manifest e PNG 180/192/512 HTTP 200, content type rispettivamente application/manifest+json e image/png, bytes identici ai file certificati; HTML servito dichiara il link apple-touch-icon corretto e manifest. Richieste senza autenticazione alle stesse risorse private HTTP 401, HTML; quindi il fetch nativo dell'icona potrebbe non ereditare la sessione Safari. Causa nativa non ancora dimostrata; non classificare la build produzione come difettosa sulla sola evidenza staging. Il PNG pubblico immutabile del repository al commit certificato HTTP 200 image/png senza login e SHA-256 `3f67ee45374b576bb88fadf8195bdbbf2870fbff9b74b68816d45e48b988bf26` identico all'Apple touch del candidato. Aggiunta al solo sito privato [pagina diagnosi icona](https://pack-manager-collaudo-v21-iphone.feymangrove8.chatgpt.site/icon-check/), senza DB, SW, logiche o dati app, con apple-touch-icon assoluto all'asset pubblico già presente nel repository. Nuovo Site source commit `809bb7b007c00e25f44237ec97e977f81fdded1b`, deployment `appgdep_6b254eae3f5c81919391794b6a46694d` SUCCESS, accesso solo owner invariato; GET autenticato pagina diagnosi 200 e link pubblico presente; baseline /upgrade/ sempre 2.0.0. Candidate, upgrade e fixture invariati byte per byte; non reinstallare o cancellare alcuna PWA esistente. Utente può aggiungere solo questa pagina con nome PM Icon TEST e riferire valigia/P; il risultato aiuterà a discriminare il problema di autenticazione dalla gestione icone iOS. STEP 10C pendente; nessuna modifica applicativa, nessuna pubblicazione GitHub Pages. Revisione 0.10.3.


## STEP 10D — Rilascio V2.1.0 (AUTORIZZATO, PREPARAZIONE)

- 18/12/2026: utente conferma backup JSON aggiornato V2.0, approva chiusura 10C con riserva sul collaudo manuale e autorizza espressamente la pubblicazione V2.1 e verifiche post-rilascio, preservando tutti i dati. Decisione esplicita di non ripetere intera suite nativa per modifica esclusivamente grafica. I restanti test A e B/iPad non sono stati eseguiti né registrati come PASS; A01 P viola Home in ambiente privato resta anomalia con possibile causa autenticazione, non dimostrata; non impone disinstallazione. Nessun backup reale ricevuto/ispezionato. Conservare i backup V2.0, V1 e nuovo V2.1.
- Preflight: main e v2.0-documents entrambi `074fdc1c30ea8e516aff52543cc52b757f0cbe8d`, v1.0-preserved `8b1ac3372e74fc99dea4650bd416a67f57b53c04`; branch v2.1-family-theme `3ba8aecdde0dbb0f884e14dcb93c18ce0d08ec9c` differisce dal candidato certificato `9e3dba8e48ad64358b296a66e752603becd0a36d` esclusivamente per documentazione. CI 255/255 candidata confermata. La V2.0 resta preservata su v2.0-documents, V1 su v1.0-preserved.
- Build finale 2.1.0: dal candidato le sole modifiche runtime sono stringa versione in index.html/js/views/settings.js e nome cache shell in sw.js. Manifest ID/scope/start_url/display, icone, modello, schema IndexedDB 3, DB/store/key, migrazione, PDF, backup, limiti e CSS invariati rispetto alla candidata. Non cambiare origine Pages; nessuna pulizia storage. Ripetere integra CI 255/255 sul ramo v2.1-family-theme con versione attesa esatta 2.1.0 (stesse asserzioni; adattate solo le stringhe versione/cache nel test tema/workflow). Nessuna pubblicazione prima di CI verde e verifica fast-forward non forzata.
- Dopo Pages verificare origine, integrità bytes di tutti gli asset runtime e icone pubbliche/HTTP 200 senza login, manifest e versione, Service Worker, nuova shell, rendering e offline in profilo temporaneo isolato. Poi rapida conferma utente: V2.1.0, palette, dati/record/PDF precedenti, offline, nuovo backup; registrare indicazione icona Home nuova/vecchia/P separatamente. Non rimuovere o reinstallare l'app se icona non si aggiorna: iOS può conservarla in cache, causa specifica non ancora verificata nativamente. Nessun dato reale usato nel test remoto. Protocollo in `tests/release-10d.md`. Revisione 0.10.4.


**Certificazione e pubblicazione 10D (18/12/2026):** commit applicativo finale `445d3a1a3347e640fffaa5c44cf64ce52faf2f2d`, [CI release 50325718517](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50325718517) SUCCESS 255/255 (239 Chromium, 16 isolati), 255 righe PASS, nessun errore, tutti gli step verdi. Verifica confronto candidato: 27 asset runtime, differiscono solo index.html, settings.js e sw.js per versione/cache. main avanzato senza force da 074fdc1c30ea8e516aff52543cc52b757f0cbe8d a 445d3a1a3347e640fffaa5c44cf64ce52faf2f2d; [Pages run 50326121789](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50326121789) SUCCESS, build, deploy, report tutti verdi, deployment ID 445d3a1a3347e640fffaa5c44cf64ce52faf2f2d. URL originale https://bernardottoomar-svg.github.io/Pack-manager/ invariato. V2.0 conservata su v2.0-documents, V1 su v1.0-preserved. Test live read-only in profilo temporaneo predisposto nella CI separata; esiti da registrare. Revisione 0.10.5.


**Verifica post-rilascio remota (18/12/2026):** [CI live 50326468075](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50326468075) SUCCESS 34/34, commit test `5b59d7965fd39787367e8e4f98d71171dc8d6d20`. Root HTTPS e 27 asset (28/28) SHA-256 corrispondenti al commit certificato `445d3a1a3347e640fffaa5c44cf64ce52faf2f2d`, GET anonimi pubblici HTTP 200; manifest id/start_url/scope/display, tema e icone versionate; avvio Chromium effettivo versione 2.1.0, Service Worker, cache e palette calcolata; tutte le 4 icone PNG decodificate dalla cache (192/512/512/180 px); nuovo profilo IndexedDB schema 3 vuoto e riapertura offline/navigazione Documenti senza errori JS. Anche verifica anonima indipendente sul sito produzione: Apple touch PNG 180 HTTP 200 image/png, SHA-256 3f67ee45374b576bb88fadf8195bdbbf2870fbff9b74b68816d45e48b988bf26 uguale al certificato, HTML punta alla risorsa corretta e versione 2.1.0. Questi esiti escludono asset mancante/autenticazione del PNG pubblico ma non dimostrano aggiornamento icona nativo o presenza effettiva dei dati sul dispositivo dell'utente. Nessun dato reale ispezionato. STEP 10D pubblicazione e controlli remoti completati, verifica locale/feedback icona Home pendenti; collaudo manuale 10C chiuso con riserva, iPad reale non eseguito. Promozione finale della sola documentazione/test (asset applicativi identici al certificato); non cancellare o reinstallare la PWA. Revisione 0.10.6.
