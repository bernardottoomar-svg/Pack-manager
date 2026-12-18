# Collaudo STEP 09

## STEP 09H — release 2.0.0

Ripetere suite integrale 09G sulla release (225 gruppi). Impostare `PACK_EXPECTED_VERSION=2.0.0` per i test 09F/09G/09D/09E; workflow fissati alla versione finale. I comandi 09G storici sotto usano i default del candidato dev.5. Vedi `release-09h.md` per gate backup, promozione, verifiche post-rilascio e recovery.

## STEP 09G – collaudo integrato e regressioni complete

[CI definitiva 50032225374](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50032225374), commit `b549d3de832198bdf979d2448b904e44b2c1d9cd`: 225/225 gruppi PASS, di cui 209 browser reali Chromium e 16 verifiche logiche isolate. Workflow `.github/workflows/step-09g-tests.yml` con Ubuntu 24.04, Node 22, Playwright 1.51.1; solo ramo v2.0-documents, nessuna pubblicazione. App 2.0.0-dev.5 invariata. Preparare i cinque checkout indicati in 09F; dal checkout del candidato eseguire:

```sh
node tests/step-09g.mjs
node tests/step-09f-logic.mjs
node tests/step-09f.mjs /tmp/pack-v1
node tests/step-09f.mjs /tmp/pack-09b
node tests/step-09f.mjs /tmp/pack-09c
node tests/step-09f.mjs /tmp/pack-09d
PACK_LARGE=1 node tests/step-09f.mjs /tmp/pack-09e
PACK_EXPECTED_VERSION=2.0.0-dev.5 node tests/step-09d.mjs /tmp/pack-v1
PACK_EXPECTED_VERSION=2.0.0-dev.5 node tests/step-09d.mjs /tmp/pack-09c
PACK_EXPECTED_VERSION=2.0.0-dev.5 node tests/step-09e.mjs /tmp/pack-09d
```

Attesi rispettivamente 27, 16, 16, 16, 16, 16, 19, 34, 34 e 31 PASS. Il nuovo scenario verifica installazione, viaggi, meteo con risposte API simulate, bagagli, outfit, oggetti, picklist, template, documenti replicati e conservati in archivio, operazioni offline, eliminazione reference-aware e ripristino completo di metadati e byte. Nessun dato reale. Il collaudo automatico non certifica Safari/PWA installata, viewer PDF, share/File nativi, memoria/quota reali o rete meteo live. STEP 09G approvato; [banco prova privato](https://pack-manager-collaudo-iphone-v2.feymangrove8.chatgpt.site/) predisposto con protocollo in `tests/safari-09g.md`. Esiti reali pendenti; nessun rilascio. Il parametro PACK_EXPECTED_VERSION ha il default storico nelle suite 09D e 09E; le asserzioni funzionali sono invariate.

## STEP 09F – backup e ripristino

Verifiche logiche isolate (16 PASS osservati in JavaScript con API simulate, non una certificazione browser):

```sh
node tests/step-09f-logic.mjs
```

Per il collaudo reale, preparare cinque checkout: V1 `8b1ac3372e74fc99dea4650bd416a67f57b53c04`, 09B `b484c2bedb662f42f147eb778ea1ff27b960b5cc`, 09C `9fe2f0b4b8e2d5112d3aecafdd4aa6697550419b`, 09D `a041a3427d6db933caf6e2152e2adcc7b0e41450`, 09E `345d4c0fba0034fd17d69705cdfffc706e4d3430`. Dal checkout 09F con Node e Playwright:

```sh
node tests/step-09f.mjs /tmp/pack-v1
node tests/step-09f.mjs /tmp/pack-09b
node tests/step-09f.mjs /tmp/pack-09c
node tests/step-09f.mjs /tmp/pack-09d
PACK_LARGE=1 node tests/step-09f.mjs /tmp/pack-09e
```

`PACK_CHROMIUM` facoltativa. Collaudo eseguito con GitHub Actions, [run definitivo 50029746850](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50029746850), commit `acd2e977e70f54a9ccafd5a11a36d4ab1ce1f442`: 16/16 PASS ciascuno V1/09B/09C/09D, 19/19 da 09E con PACK_LARGE=1; 83/83 browser più 16/16 isolati. La prova opzionale genera 50 MiB di byte PDF sintetici con header/trailer per la verifica di integrità, non per il viewer, esporta e ripristina in IndexedDB temporaneo, verifica hash e metadati riletti, e recupera l’archivio precedente. Richiede memoria sufficiente. Workflow `.github/workflows/step-09f-tests.yml` con Ubuntu 24.04, Node 22, Playwright 1.51.1, limitato a v2.0-documents e senza deployment. Nessun dato reale o sito di produzione. Safari/PWA installata, viewer, condivisione nativa e memoria/quota reale da collaudare separatamente.


## STEP 09E – replica record

Dal checkout esatto 09E (`345d4c0fba0034fd17d69705cdfffc706e4d3430`), con Node e Playwright disponibili, preparare quattro checkout separati: V1.0 `8b1ac3372e74fc99dea4650bd416a67f57b53c04`, 09B `b484c2bedb662f42f147eb778ea1ff27b960b5cc`, 09C `9fe2f0b4b8e2d5112d3aecafdd4aa6697550419b`, 09D `a041a3427d6db933caf6e2152e2adcc7b0e41450`. Eseguire:

```sh
node tests/step-09e.mjs /tmp/pack-v1
node tests/step-09e.mjs /tmp/pack-09b
node tests/step-09e.mjs /tmp/pack-09c
node tests/step-09e.mjs /tmp/pack-09d
```

Attesi 31 PASS per ciascuna base, 124 esecuzioni totali. `PACK_CHROMIUM` facoltativa per un eseguibile Chromium compatibile. Test con soli dati e PDF sintetici, inclusi PDF già memorizzati nella base 09D; aggiornamento reale SW/IndexedDB, replica offline, byte originali, indipendenza, versioni concorrenti, eliminazione reference-aware, backup/restore, viewport e mantenimento della duplicazione viaggio V1. Nessun sito/archivio di produzione. Non sostituisce Safari/PWA installata su iPhone/iPad.

## STEP 09D – allegati PDF

Dal checkout esatto 09D (`a041a3427d6db933caf6e2152e2adcc7b0e41450`), con Node e Playwright disponibili, preparare tre checkout separati: V1.0 `8b1ac3372e74fc99dea4650bd416a67f57b53c04`, 09B `b484c2bedb662f42f147eb778ea1ff27b960b5cc`, 09C `9fe2f0b4b8e2d5112d3aecafdd4aa6697550419b`. Eseguire:

```sh
node tests/step-09d.mjs /tmp/pack-v1
node tests/step-09d.mjs /tmp/pack-09b
node tests/step-09d.mjs /tmp/pack-09c
```

Attesi 34 PASS per ciascuna base. `PACK_CHROMIUM` facoltativa per un eseguibile Chromium compatibile. Generazione PDF sintetici con xref, browser e server temporanei locali; verifica migrazioni e rollback, contenuto reale Blob e download, offline, integrità e backup, limiti, condivisione con API host simulata, riferimenti condivisi fittizi, layout responsive. Il test URL Blob non certifica il viewer PDF nativo né la UI di condivisione: questi richiedono Safari e PWA installata su dispositivi reali.

## STEP 09C – gestione record

Con Node e Playwright disponibili, preparare le due copie separate dei commit `8b1ac3372e74fc99dea4650bd416a67f57b53c04` (V1.0) e `b484c2bedb662f42f147eb778ea1ff27b960b5cc` (09B), ad esempio tramite `git worktree add --detach /tmp/pack-v1 <commit>` e `git worktree add --detach /tmp/pack-09b <commit>`. Dal checkout esatto 09C (`9fe2f0b4b8e2d5112d3aecafdd4aa6697550419b`), eseguire:

```sh
node tests/step-09c.mjs /tmp/pack-v1
node tests/step-09c.mjs /tmp/pack-09b
```

Attesi 29 PASS per ciascuna base. `PACK_CHROMIUM` facoltativa per un eseguibile Chromium compatibile. Le prove usano soltanto fixture sintetiche, profili browser temporanei e server locale; verificano migrazioni reali, CRUD, backup/restore, offline, viewport, annullamenti, concorrenza e rollback anche in caso di archivio V1 corrotto. Nessun dato o URL di produzione. Non sostituiscono il collaudo Safari/PWA installata.

## STEP 09B – storico

Test browser automatico su Chromium, con fixture generate nel browser e server HTTP effimero vincolato a localhost. Nessun dato reale, nessun accesso a GitHub Pages. Playwright serve soltanto per il collaudo, non è una dipendenza dell'app.

Per ripetere su un ambiente di sviluppo con Node e Playwright disponibili:

1. Preparare una copia separata del commit V1.0 `8b1ac3372e74fc99dea4650bd416a67f57b53c04` (ad esempio `git worktree add --detach /tmp/pack-v1 8b1ac3372e74fc99dea4650bd416a67f57b53c04`).
2. Dal checkout esatto 09B (`b484c2bedb662f42f147eb778ea1ff27b960b5cc`) eseguire `node tests/step-09b.mjs /tmp/pack-v1`. È possibile indicare un eseguibile Chromium compatibile tramite `PACK_CHROMIUM`.
3. Verificare i 15 PASS. Il test copre aggiornamento cache, persistenza IndexedDB, compatibilità backup V1, navigazione/archivio, accordion, collegamento dashboard, rinomina, deep link inesistente, reload offline, cinque viewport e assenza di errori JavaScript.

Il test non sostituisce il collaudo Safari e PWA installata su iPhone/iPad reali. Lo STEP 09B è in sola lettura rispetto ai documenti: i test CRUD/PDF/replica partiranno dai prossimi step.
