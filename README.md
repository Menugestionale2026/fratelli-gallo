# Gallo Pizzeria — menù digitale

| Indirizzo | A cosa serve | Chi lo usa |
|---|---|---|
| `https://menugestionale2026.github.io/fratelli-gallo/` | Il menù per i clienti (anche dal QR code) | Clienti |
| `…/gestione.html` | Cambiare prezzi, piatti, foto e contatti, con password | Proprietari |
| `…/setup.html` | Configurazione della gestione | Solo chi gestisce il sito |

I proprietari non usano GitHub: aprono la gestione, mettono la password, modificano e premono **Salva modifiche**. Il menù online si aggiorna entro 1–2 minuti.

## Messa online (una volta sola)

1. **Settings → Pages** → *Deploy from a branch* → branch **main**, cartella **/(root)** → **Save**.
2. **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**: solo questo repository, *Contents: Read and write*, scadenza più lunga possibile (segnala in calendario).
3. Apri `…/setup.html`, incolla il token e scegli la password dei proprietari.
4. Consegna ai proprietari l'indirizzo di `gestione.html` e la password, e stampa il QR code dell'indirizzo del menù.

Quando il token scade la gestione mostra "La chiave di accesso del sito non è più valida": crea un nuovo token e ripeti il punto 3.

## File

```
index.html        menù dei clienti
gestione.html     pagina dei proprietari
setup.html        configurazione della gestione
dati/menu.json    piatti e prezzi (lo scrive la gestione)
dati/config.js    chiave cifrata (la scrive setup.html)
immagini/         logo e foto; immagini/caricate/ contiene le foto messe dai proprietari
```

Gli allergeni sono stati copiati dal menù cartaceo e vanno verificati dai proprietari. I piatti senza foto vera hanno un'illustrazione provvisoria.
