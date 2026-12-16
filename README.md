# Kings and Candles

Learn to trade through short lessons, then practise with pretend money on real companies at real daily prices.

- **Today's market** moves one real closing price at a time.
- **Time machine** replays a random year of real history since 2019.
- **Tournament** replays a real period with a sharp market fall.

## Where the numbers come from

`scripts/update_data.py` builds everything in `data/`:

| Data | Source |
| --- | --- |
| Daily open, high, low, close, volume, dividends, splits | Yahoo Finance |
| Cross-check of every close | Nasdaq |
| Earnings, revenue, margins, balance sheet, results dates | SEC EDGAR filings |

Prices are adjusted for stock splits, not for dividends. Dividends are paid into the game account instead. Where one isolated day differs between the sources, Nasdaq's figure is used and listed under `fixed` in `data/meta.json`. If they disagree more widely, the update stops and the last good data stays online.

A GitHub Action runs after each US trading day. Prices are end of day, not live quotes. The Yahoo and Nasdaq endpoints are unofficial and their data is subject to their own terms.

## Install and offline play

The game can be installed from the browser and opens without a connection. `sw.js` keeps the game's files on the device, and `market.js` keeps the last complete set of prices. `scripts/build.sh` collects the site into `_site/` and gives each release its own version.

To test offline play, run `sh scripts/build.sh`, serve `_site/`, and open it at `127.0.0.1`. It is switched off on `localhost` so edits show at once.

Fonts (Lilita One, Nunito) are included under the SIL Open Font License, in `fonts/`.

## Accounts and cloud saves

Optional, and off until `firebase-config.js` holds a Firebase web config. Guests never contact Firebase. The save on the device is the working copy; `cloud.js` keeps a copy in the player's account. Every cloud save has a version number, so an out-of-date device cannot overwrite newer progress: the player is asked which game to keep. `firestore.rules` limits each player to their own save.

To switch it on:

1. Create a Firebase project on the free Spark plan.
2. Authentication: enable **Google** and **Email/Password** with **Email link (passwordless sign-in)**. Email links stay hidden in the game until `emailLinks` is `true` in `firebase-config.js`.
3. Authentication > Settings > Authorized domains: add `arun-batman.github.io`.
4. Firestore Database: create one in production mode. The location cannot be changed later.
5. Firestore > Rules: paste `firestore.rules` and publish.
6. Project settings > Your apps > Web: register an app and copy its config into `firebase-config.js`, except `apiKey`. Put the key in the repository secret `FIREBASE_API_KEY` and, for local builds, in `.firebase-key` (not committed). The finished page still contains it, because browsers need it, so restrict the key to the game's site in Google Cloud > Credentials.
7. Put a contact address in `privacy.html`. `scripts/build.sh` stops until you do.

Never commit a service account key.

## Run it locally

```bash
python3 scripts/update_data.py
python3 -m http.server 8000
```

For education only. Not financial advice.
