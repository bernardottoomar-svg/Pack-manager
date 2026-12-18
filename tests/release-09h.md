# STEP 09H – Checklist rilascio e verifica post-rilascio (18/12/2026)

## Prima di pubblicare
- [x] Autorizzazione utente 09H.
- [x] Preservazione V1: ramo v1.0-preserved, commit 8b1ac3372e74fc99dea4650bd416a67f57b53c04.
- [x] Release 2.0.0 derivata dal candidato certificato, solo etichette/versione della cache.
- [x] CI 225/225 sul commit release `f631ce5a1aad63fec06b3ffa33069641d192fb18` ([run 50280632098](https://github.com/bernardottoomar-svg/Pack-manager/actions/runs/50280632098)).
- [ ] Conferma utente: esportare backup JSON V1 da Impostazioni → Esporta backup JSON e salvarlo in File (su ogni dispositivo con dati), verificare il file presente. Annotare conteggi e dati noti. Non inviare il backup a ChatGPT/GitHub.
- [ ] Verifica main invariato, fast-forward non forzato alla release certificata.
- [ ] Verifica GitHub Pages: deployment riuscito per il commit esatto, URL/origine invariati, asset e manifest, versioni via UI.

## Dopo la pubblicazione — iPhone reale (utente)
1. Aprire solo l'icona originaria di Pack Manager con rete attiva; non disinstallare, non cancellare cache/dati del sito e non importare alcun backup preventivamente.
2. Attendere aggiornamento automatico e risorse offline inizializzate. Chiudere le altre finestre dell'app se IndexedDB risulta bloccato; riaprire l'icona. In Impostazioni verificare 2.0.0, schema 3 e quattro tab. Se resta la V1, attendere e riaprire online, senza reinstallare.
3. Controllare nomi e numero viaggi, bagagli, oggetti, spunte, template, outfit e archivio precedente usando i conteggi annotati. Verificare che i viaggi preesistenti compaiano anche in Documenti. Al primo upgrade i record PDF sono vuoti.
4. Soltanto se dati corretti, creare un record temporaneo e allegare un PDF sintetico; aprire e scaricare, replicare se esiste altro viaggio; eliminare solo record di prova. Mai cancellare viaggi reali per provare.
5. Con rete disattivata e Wi-Fi off, chiudere/riaprire l'app, verificare dati, tab e accesso ai documenti. Riattivare la rete.
6. Esportare un nuovo backup schema 3 su File; conservarlo insieme al backup V1. Non ripristinare per prova l'archivio reale: i test di sostituzione sono stati effettuati con fixture nella PWA isolata.
7. Riportare PASS/FAIL per aggiornamento, conservazione dati, PDF, offline, backup, e eventuali errori. iPad reale resta pendente se non eseguito.

**Se i dati risultano mancanti o la migrazione fallisce:** non svuotare storage, non creare/sostituire archivio né reinstallare, non importare backup senza analisi. Conservare file V1 e eventuale V2, riportare versione, contenuto dell'errore e conteggi. Un rollback immediato a V1 non è sicuro dopo upgrade IndexedDB a versione 3: mantenere compatibilità con schema 3 e progettare fix in avanti. Non pubblicare dati reali; la migrazione è locale e transazionale, il backup è la protezione indipendente.
