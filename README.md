# bamboobologna.it

Sito di Bamboo Lounge (GitHub Pages, dominio in `CNAME`). Le prenotazioni stanno nel repo `bamboolounge/prenota`, servito su `/prenota/`.

| Indirizzo | File | Cos'è |
|---|---|---|
| `/` | `index.html` | Il sito: copertina WebGL, serate, drink, locale, prenota, dove |
| `/drink` | `drink.html` | Drink list dei QR sui tavoli. **Non cambiare nome al file**: i QR stampati puntano qui |
| `/gestionale/` | `gestionale/index.html` | Strumento interno dei soci: nessun link dal sito, `noindex`, si apre solo col link personale |
| `/404.html` | `404.html` | Pagina per gli indirizzi che non esistono |

## Cosa si modifica più spesso

- **Drink, prezzi, allergeni**: solo `assets/drinks.js`. Vale per la drink list e per la home.
- **Serate**: niente da fare qui. Sito e prenotazioni le leggono dal calendario eventi tramite il server delle prenotazioni (`?events=1`), con le stesse regole: chiusure, "Solo lista", "Solo tavoli", Fabulosa esclusa, sold out.
- **Regole di apertura e capienza**: nel blocco CONFIGURAZIONE in cima a `assets/site.js`, uguale a quello di `/prenota/index.html`.

## File

- `assets/site.css`, `assets/site.js`: stile e comportamento della home.
- `assets/stage.js`: la palla specchiata (WebGL senza librerie). Senza WebGL o con "riduci movimento" la copertina resta ferma.
- `assets/art.js`: bambù e bicchieri disegnati dal codice (home e drink list).
- `assets/fonts/`: Archivo variabile servito dal dominio (niente Google Fonts), licenza OFL in `assets/fonts/OFL.txt`. `assets/fonts.css` lo usano anche prenotazioni e gestionale.
- `assets/lenis.min.js`: scorrimento morbido su computer (Lenis, licenza MIT).

## Link dal sito alle prenotazioni

- `/prenota/?d=AAAA-MM-GG` apre il tavolo già sulla serata, `/prenota/?m=lista&d=…` la lista dopo cena.
- Su computer i bottoni Prenota aprono la pagina in un riquadro laterale (`?embed=1`): senza copertina, "indietro" dal primo passo chiude il riquadro.
