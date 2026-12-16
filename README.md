# bamboobologna.it

Dopo le modifiche a JavaScript incorporato nelle pagine eseguire `python3 _tools/update_csp.py` e includere gli HTML aggiornati nello stesso commit. La verifica senza modifiche è `python3 _tools/update_csp.py --check`.

Sito di Bamboo Lounge (GitHub Pages, dominio in `CNAME`). Le prenotazioni stanno nel repo `bamboolounge/prenota`, servito su `/prenota/`.

| Indirizzo | File | Cos'è |
|---|---|---|
| `/` | `index.html` | Il sito: copertina fotografica, serate, drink, locale, prenota, dove |
| `/drink` | `drink.html` | Drink list dei QR sui tavoli. **Non cambiare nome al file**: i QR stampati puntano qui |
| `/404.html` | `404.html` | Pagina per gli indirizzi che non esistono |

## Cosa si modifica più spesso

- **Drink, prezzi, allergeni**: solo `assets/drinks.js`. Vale per la drink list e per la home.
- **Serate**: niente da fare qui. Sito e prenotazioni le leggono dal calendario eventi tramite il server delle prenotazioni (`?events=1`), con le stesse regole: chiusure, "Solo lista", "Solo tavoli", Fabulosa esclusa, sold out.
- Le regole di apertura e capienza del sito e di /prenota sono in `assets/bamboo.js`. Allineare CFG sul server e aggiornare la versione del file su entrambe le pagine.

## File

- `assets/site.css`, `assets/site.js`: stile e comportamento della home.
- `assets/fonts/`: Archivo variabile servito dal dominio (niente Google Fonts), licenza OFL in `assets/fonts/OFL.txt`. `assets/fonts.css` lo usano anche prenotazioni e gestionale.
- Lo scorrimento usa le funzioni native del browser. La copertina usa una variante leggera fino a 600 px.

## Link dal sito alle prenotazioni

- `/prenota/?d=AAAA-MM-GG` apre il tavolo già sulla serata, `/prenota/?m=lista&d=…` la lista dopo cena.
- Su computer i bottoni Prenota aprono la pagina in un riquadro laterale (`?embed=1`): senza copertina, "indietro" dal primo passo chiude il riquadro.

Il link `/?serata=AAAA-MM-GG` mostra la serata del calendario. I soci possono generare link con canale, campagna e codice PR dal gestionale.
