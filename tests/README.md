# Collaudo STEP 09B

Test browser automatico su Chromium, con fixture generate nel browser e server HTTP effimero vincolato a localhost. Nessun dato reale, nessun accesso a GitHub Pages. Playwright serve soltanto per il collaudo, non è una dipendenza dell'app.

Per ripetere su un ambiente di sviluppo con Node e Playwright disponibili:

1. Preparare una copia separata del commit V1.0 `8b1ac3372e74fc99dea4650bd416a67f57b53c04` (ad esempio `git worktree add --detach /tmp/pack-v1 8b1ac3372e74fc99dea4650bd416a67f57b53c04`).
2. Dal ramo V2.0 eseguire `node tests/step-09b.mjs /tmp/pack-v1`. È possibile indicare un eseguibile Chromium compatibile tramite `PACK_CHROMIUM`.
3. Verificare i 15 PASS. Il test copre aggiornamento cache, persistenza IndexedDB, compatibilità backup V1, navigazione/archivio, accordion, collegamento dashboard, rinomina, deep link inesistente, reload offline, cinque viewport e assenza di errori JavaScript.

Il test non sostituisce il collaudo Safari e PWA installata su iPhone/iPad reali. Lo STEP 09B è in sola lettura rispetto ai documenti: i test CRUD/PDF/replica partiranno dai prossimi step.
