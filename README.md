# Geopolitica - Prototype (Ready to Deploy)

Questa è una **versione prototipo** pronta per il deploy su Vercel/GitHub Pages (Next.js su Vercel raccomandato).
Il progetto **usa dati mock** per evitare problemi di limiti API in fase di demo; è comunque pronto per essere collegato
a feed RSS e ad API di sintesi (OpenAI) seguendo le istruzioni sotto.

## Cosa c'è dentro
- Frontend Next.js con feed live simulato, mappa Leaflet, sidebar e archivio
- API serverless (pages/api) che restituisce dati mock e endpoint per riassunto (proxy pronto per OpenAI)
- README con istruzioni passo-passo per deploy e per collegare fonti reali

## Come provarlo localmente
1. Estrai la cartella e apri un terminale nella cartella del progetto.
2. `npm install`
3. `npm run dev`
4. Apri http://localhost:3000

## Deploy su Vercel (consigliato)
1. Carica il repo su GitHub.
2. Crea un nuovo progetto su https://vercel.com e collega il repo.
3. Imposta variabili d'ambiente (se vuoi i riassunti AI):
   - OPENAI_API_KEY = <la tua chiave OpenAI> (opzionale per il demo)
4. Deploy — Vercel fornisce un dominio temporaneo del tipo `your-project.vercel.app`

## Collegare feed reali (passo rapido)
- Apri `pages/api/feeds.js` e sostituisci la funzione `getMockFeeds()` con fetch verso i feed RSS di tuo interesse.
- Puoi usare `rss-parser` in Node per normalizzare i feed.
- Aggiungi i feed ufficiali (Farnesina, Ministero Difesa, UN News) nella configurazione.

## Note legali & privacy
- Questo prototipo memorizza **solo titolo, estratto e link** per evitare problemi di copyright.
- Quando collegherai fonti reali, mostra sempre il link e il nome della fonte originale.
- Se raccogli dati utente (newsletter, login) dovrai rispettare GDPR e inserire Privacy Policy.

---
Se vuoi, posso aggiornare il progetto per integrare automaticamente 3-4 feed reali e fornirti il codice pronto aggiornato.
