# Collaudo STEP 09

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

`PACK_CHROMIUM` facoltativa. La suite browser è predisposta ma non eseguita (ambiente non avviato). Controllare output e correggere eventuali regressioni prima di approvare 09F. La prova opzionale genera 50 MiB di byte PDF sintetici con header/trailer per la verifica di integrità, non per il viewer; richiede memoria sufficiente. Nessun dato reale o sito di produzione. Safari/PWA installata, viewer, condivisione nativa e memoria/quota reale da collaudare separatamente.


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
