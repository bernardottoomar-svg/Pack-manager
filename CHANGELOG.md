# Changelog

## 2.1.0 — 18/12/2026 (STEP 10D)
- 10C chiuso con riserva su autorizzazione esplicita dell'utente; confermato backup JSON aggiornato V2.0. A01 anomalia icona in TEST, restante collaudo manuale e iPad non eseguiti. Release deriva dalla build candidata 255/255, solo stringhe versione/cache aggiornate, [CI finale 255/255 PASS](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50325718517); [Pages SUCCESS](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50326121789). [Post-rilascio remoto 34/34 PASS](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50326468075), 27 asset verificati byte per byte, icone pubbliche, offline. Verifica locale dati e icona iPhone pendente.

## 2.1.0-dev.1 — STEP 10B (ramo v2.1-family-theme)
- STEP 10A e STEP 10B approvati integralmente; STEP 10C avviato con banco prova privato, esiti nativi pendenti. Palette Manager coordinata a Meal Prep Manager, nuova icona valigia/gradiente, manifest colori e risorse PWA versionate.
- Funzioni, identità PWA, schema 3 e database invariati. Solo stile/asset/stringhe versione; nessuna pubblicazione.
- 73/73 verifiche locali PASS (27 integrate, 16 isolate, 19 upgrade V2.0.0 e 50 MiB, 11 visuali/PWA); [CI completa 255/255 PASS](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50286427680); collaudo Safari/PWA reale pendente.

## 2.0.0 — 18/12/2026 (STEP 09H)
- 09G approvato, 225/225 automatici e 14/14 iPhone dopo retest riferito dall'utente; iPad e aggiornamento in-place Safari pendenti.
- Promozione del candidato 2.0.0-dev.5 senza modifiche funzionali: versione/cache 2.0.0 e footer definitivo. Migrazione e backup schema 3 invariati, stessa identità PWA e database. Preservata base V1 sul ramo v1.0-preserved.
- CI release 225/225 PASS ([run 50280632098](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50280632098)); backup preventivo locale confermato dall’utente. Pubblicazione GitHub Pages riuscita ([run 50281837718](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50281837718)); 27/27 verifiche post-rilascio ([run 50282067741](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50282067741)) incluse integrità byte dei 22 file e riapertura offline in Chromium isolato. Verifiche locali post-rilascio iPhone 5/5 e presenza dati preesistenti confermate dall’utente il 18/12/2026; STEP 09H chiuso su iPhone. iPad reale pendente.

## 2.0.0-dev.5 (ramo v2.0-documents)
- STEP 09F approvato; STEP 09G collaudo automatico integrato completato: 225/225 (209 browser reali + 16 verifiche isolate), [run 50032225374](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50032225374). Nuovo percorso integrato di 27 gruppi, regressioni dei PDF, replica, migrazione e backup/ripristino da 50 MiB. Solo test/CI/documentazione, codice applicativo invariato. Approvazione 09G, Safari/PWA reale e collaudo delle API native pendenti. Nessuna pubblicazione.
- STEP 09E approvato su 124 esecuzioni automatiche; STEP 09F implementato e collaudato automaticamente.
- Backup schema 3 a blocchi con preflight dimensione, codifica canonica, verifica riferimenti e integrità; compatibilità schemi precedenti; verifica finale prima del ripristino atomico.
- Anteprima con schema e conteggi fisici/riferimenti, avvisi per backup precedenti, progresso e blocco operazioni concorrenti in Impostazioni.
- 83/83 test browser reali (cinque basi, incluso export/import e persistenza IndexedDB da 50 MiB e recupero archivio precedente), più 16/16 verifiche logiche isolate. CI definitiva [run 50029746850](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50029746850). Safari/PWA reale pendenti. Nessuna pubblicazione.

## 2.0.0-dev.4 (ramo v2.0-documents)
- STEP 09D approvato su 102 esecuzioni automatiche; STEP 09E implementato.
- Replica singola o multipla tra viaggi programmati e archiviati, nuovi ID record, PDF immutabili condivisi; copie modificabili ed eliminabili indipendentemente.
- Transazione unica, controllo record e destinazioni concorrenti; schema dati/backup 3 invariato.
- 31/31 test automatici da ciascuna base V1.0, 09B, 09C e 09D (124 esecuzioni); collaudo Safari/PWA reale pendente. Nessuna pubblicazione.

## 2.0.0-dev.3 (ramo v2.0-documents)
- STEP 09C approvato (collaudo reale Safari/PWA pendente); STEP 09D implementato.
- Importazione PDF multipla, Blob locali con SHA-256, conteggi, apertura/download offline, condivisione nativa se supportata, rimozione singola.
- Schema IndexedDB 3, migrazione additiva 1/2 → 3, backup JSON con PDF e riferimenti, raccolta contenuti solo se non referenziati. Limiti provvisori 15/50/80 MiB.
- 34/34 test automatici da ciascuna base V1.0, 09B, 09C (102 esecuzioni); viewer e share sheet iOS reali non collaudati. Nessuna pubblicazione. Replica rinviata a 09E.

## 2.0.0-dev.2 (ramo v2.0-documents)
- STEP 09B approvato (collaudo reale Safari/PWA pendente); STEP 09C implementato.
- Record multipli nelle sei categorie: creazione, modifica, spostamento, cancellazione con conferma; conteggi reali e offline.
- Migrazione IndexedDB/schema 1 → 2 atomica, backup JSON inclusivo dei record e import V1 compatibile; cancellazione a cascata, controllo delle modifiche concorrenti.
- 29/29 test automatici da ciascuna base V1.0 e 09B (58 esecuzioni); nessuna pubblicazione. PDF e repliche non ancora disponibili.

## 2.0.0-dev.1 (ramo v2.0-documents)
- STEP 09A approvato integralmente; avvio isolato STEP 09B.
- Tab Documenti, anagrafica viaggi condivisa, archivio, collegamento dashboard e sei categorie espandibili.
- Cache PWA aggiornata; schema IndexedDB e backup V1.0 invariati.
- 15/15 test automatici Chromium superati; collaudo Safari/PWA reale pendente. Record, PDF, replica e backup documentali non ancora attivi; nessuna pubblicazione.

## 1.0.0-rc.1
- STEP 08G approvato dall’utente.
- Redesign espresso, cuoio, sabbia, lino e oro; nuove icone PWA e navigazione lineare.
- Correzione del testo null nel selettore bagagli e gestione valori assenti.
- Rifinitura card, progressi, meteo e impostazioni. Collaudo finale pendente.

## 0.6.0
- STEP 08F approvato: 24/24 test.
- Impostazioni, conteggi, esportazione JSON completa e condivisione locale.
- Importazione validata con anteprima, backup preventivo e sostituzione atomica.
- Cancellazione archivio con doppia conferma. Collaudo 08G e iPad da effettuare.

## 0.5.0
- STEP 08E approvato, correzioni 0.4.1 confermate.
- Selettore bagagli compatto, bagagli personalizzati e switch outfit.
- Picklist condivisa, filtri, Template CRUD, import selettivo e Salva come template.
- Cache aggiornata; collaudo 08F e iPad da effettuare.

## 0.4.1
- STEP 08E: 23/23 test confermati dall’utente.
- Correzione salto scroll durante cambio spunta; aggiornamento vista senza schermata intermedia.
- Rimossa azione Azzera spunte da bagagli e outfit, su richiesta utente.
- Verifica regressione su iPhone ancora necessaria.

## 0.4.0
- STEP 08D approvato: 15/15 test iPhone.
- Dettaglio bagagli/outfit, peso e limiti, categorie, oggetti, quantità, spunte, filtri, spostamento ed eliminazione.
- Cache aggiornata; collaudo STEP 08E e iPad da effettuare.

## 0.3.0
- STEP 08C approvato: 9/9 test iPhone. Diagnostica rimossa.
- Home, archivio, CRUD viaggi, bagagli iniziali e outfit, dashboard e previsioni Open-Meteo con cache.
- Aggiornamento precache e attivazione nuova versione. Collaudo 08D e iPad da effettuare.

## 0.2.0
- Database IndexedDB e modello dati iniziale, validazione e transazioni.
- Diagnostica temporanea di persistenza in Impostazioni.
- Cache offline aggiornata e gestione aggiornamenti.
- STEP 08B: collaudo iPhone 9/9 confermato dall’utente; iPad da collaudare.

## 0.1.0
- Shell responsive, navigazione, manifest, icone provvisorie e precache offline.
- Pubblicazione e test dispositivi ancora da eseguire.
