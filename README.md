# Trade King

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

## Run it locally

```bash
python3 scripts/update_data.py
python3 -m http.server 8000
```

For education only. Not financial advice.
