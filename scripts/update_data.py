"""Build data/*.json from real market sources. Nothing here is estimated or generated.

Prices:     Yahoo Finance daily bars, cross-checked against Nasdaq's official closes.
Financials: the companies' own 10-K and 10-Q filings (SEC EDGAR).
Events:     8-K "results of operations" filings (SEC EDGAR), dividends and splits (Yahoo).

If the sources disagree or neither works, the script stops and the last good data stays in place.
"""
import datetime as dt, gzip, json, os, sys, time, urllib.request
from zoneinfo import ZoneInfo

START, NY, OUT = '2019-01-01', ZoneInfo('America/New_York'), os.path.join(os.path.dirname(__file__), '..', 'data')
CIK = dict(AAPL=320193, MSFT=789019, NVDA=1045810, GOOGL=1652044, AMZN=1018724, TSLA=1318605, NFLX=1065280, DIS=1744489,
           JPM=19617, MA=1141391, KO=21344, WMT=104169, COST=909832, MCD=63908, JNJ=200406, ABBV=1551152, CVX=93410, CAT=18230, BA=12927, DAL=27904)
SYMS = ['SPY'] + list(CIK)
TOL = 0.0005
DOWN_AFTER = 2   # a source that fails this many stocks in a row is treated as down for this run


def get(url, ua='Mozilla/5.0', tries=3):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': ua, 'Accept': 'application/json', 'Accept-Encoding': 'gzip'})
            with urllib.request.urlopen(req, timeout=30) as r:
                raw = r.read()
                return json.loads(gzip.decompress(raw) if r.headers.get('Content-Encoding') == 'gzip' else raw)
        except Exception as e:
            err = e
            time.sleep(2 * (k + 1))
    raise RuntimeError(f'{url.split("?")[0]}: {err}')


now = dt.datetime.now(NY)
# A day's bar counts only once its session has closed and settled.
LAST = now.date() if now.hour * 60 + now.minute >= 16 * 60 + 45 else now.date() - dt.timedelta(days=1)
ny = lambda ts: dt.datetime.fromtimestamp(ts, NY).date().isoformat()


def yahoo(s):
    p1 = int(dt.datetime.fromisoformat(START).replace(tzinfo=NY).timestamp())
    r = get(f'https://query1.finance.yahoo.com/v8/finance/chart/{s}?period1={p1}&period2={int(time.time())}&interval=1d&events=div%7Csplit')['chart']['result'][0]
    q, bars = r['indicators']['quote'][0], {}
    for i, ts in enumerate(r['timestamp']):
        v = [q[k][i] for k in ('open', 'high', 'low', 'close', 'volume')]
        if None not in v and ny(ts) <= LAST.isoformat():
            bars[ny(ts)] = [round(x, 3) for x in v[:4]] + [int(v[4])]
    ev = r.get('events', {})
    return bars, sorted([ny(d['date']), round(d['amount'], 4)] for d in ev.get('dividends', {}).values()), \
        sorted([ny(d['date']), d['numerator'] / d['denominator']] for d in ev.get('splits', {}).values())


def nasdaq(s):
    cls = 'etf' if s == 'SPY' else 'stocks'
    r = get(f'https://api.nasdaq.com/api/quote/{s}/historical?assetclass={cls}&fromdate={START}&todate={LAST}&limit=9999')
    n = lambda x: float(x.replace('$', '').replace(',', ''))
    out = {}
    for w in r['data']['tradesTable']['rows']:
        if 'N/A' in (w['open'], w['close'], w['volume']):
            continue
        m, d, y = w['date'].split('/')
        out[f'{y}-{m}-{d}'] = [round(n(w[k]), 3) for k in ('open', 'high', 'low', 'close')] + [int(n(w['volume']))]
    return out


def prices():
    old = {}
    try:
        old = json.load(open(os.path.join(OUT, 'meta.json')))
    except Exception:
        pass
    B, D, S, worst, checked, fixed = {}, {}, {}, (0, ''), True, []
    nasdaq_fails = 0   # in a row; after DOWN_AFTER, Nasdaq is skipped for the rest of the run
    for s in SYMS:
        y = n = None
        try:
            y, D[s], S[s] = yahoo(s)
        except Exception as e:
            print('yahoo', s, e)
        if nasdaq_fails < DOWN_AFTER:
            try:
                n = nasdaq(s)
                nasdaq_fails = 0
            except Exception as e:
                print('nasdaq', s, e)
                nasdaq_fails += 1
                if nasdaq_fails == DOWN_AFTER:
                    print(f'nasdaq failed {DOWN_AFTER} times in a row: skipping it for the rest of this run')
        if not y and not n:
            time.sleep(30)                 # one last try at Yahoo before giving up on the whole update
            try:
                y, D[s], S[s] = yahoo(s)
            except Exception as e:
                print('yahoo again', s, e)
        if not y and not n:
            sys.exit(f'{s}: no price source answered. Keeping the last good data.')
        if y and n:
            newest = max(y)
            for d in n:                  # Yahoo can be briefly missing the newest day: use the exchange's own bar
                if d > newest:
                    y[d] = n[d]
            both = sorted(set(y) & set(n))
            for d in both:
                gap = abs(y[d][3] / n[d][3] - 1)
                worst = max(worst, (gap, f'{s} {d} yahoo {y[d][3]} nasdaq {n[d][3]}'))
                if gap > TOL:        # an isolated old mismatch: trust the exchange
                    fixed.append([s, d, y[d][3], n[d][3]])
                    y[d] = n[d]
            bad = [x[1] for x in fixed if x[0] == s]
            if len(bad) > 3 or any(d in both[-10:] for d in bad):
                sys.exit(f'{s}: closes disagree on {bad[:5]}. Keeping the last good data.')
            if len(both) < len(y) * .95:
                checked = False
        else:
            checked = False
        if not y:
            D[s], S[s] = old.get('divs', {}).get(s, []), old.get('splits', {}).get(s, [])
        B[s] = y or n
        time.sleep(.3)
    days = [d for d in sorted(B['SPY']) if all(d in B[s] for s in SYMS)]
    lost = [d for d in B['SPY'] if d not in days]
    if len(lost) > 1 or (lost and lost != [max(B['SPY'])]):
        sys.exit(f'Missing bars on {lost}. Keeping the last good data.')
    if days[-1] < old.get('last', ''):
        sys.exit(f'Newest day {days[-1]} is older than the published {old["last"]}. Keeping the last good data.')
    for s in SYMS:
        for d in days:
            o, h, l, c, v = B[s][d]
            if not (0 < l <= min(o, c) * 1.001 and h >= max(o, c) * .999 and v > 0):
                sys.exit(f'{s} {d}: impossible bar {B[s][d]}')
    print('largest gap between sources', worst, 'nasdaq used on', fixed)
    return days, B, D, S, checked, fixed


SEC = 'KingsAndCandles educational game'
REV = ['RevenueFromContractWithCustomerExcludingAssessedTax', 'Revenues', 'SalesRevenueNet', 'RevenuesNetOfInterestExpense', 'RevenueFromContractWithCustomerIncludingAssessedTax']


def ttm_series(facts, tags, unit, splits=()):
    """Twelve-month totals as known on each filing date: last year + this year to date - same period last year."""
    best = {}
    for tag in tags:
        for f in facts.get(tag, {}).get('units', {}).get(unit, []):
            if 'start' not in f or f['form'] not in ('10-K', '10-Q', '10-K/A', '10-Q/A'):
                continue
            v = f['val']
            for d, r in splits:          # put per-share numbers on today's share count
                if f['filed'] < d:
                    v /= r
            n = (dt.date.fromisoformat(f['end']) - dt.date.fromisoformat(f['start'])).days
            best.setdefault((f['end'], round(n / 30.4)), []).append((f['filed'], v, n))
    for k in best:
        best[k].sort()
    out = []
    for (end, m), vals in sorted(best.items()):
        filed, v, n = vals[0]
        if m == 12:
            out.append((filed, end, v))
        elif m in (3, 6, 8, 9):   # 8: companies that report in 12-week quarters
            # year-to-date only: there must be a full year ending m months earlier
            e = dt.date.fromisoformat(end)
            near = lambda mm, back: next((x[0][1] for (en, q), x in best.items() if q == mm and abs((e - dt.date.fromisoformat(en)).days - back) < 12), None)
            fy, prior = near(12, n), near(m, 365)
            if fy is not None and prior is not None:
                out.append((filed, end, fy + v - prior))
    seen = {}
    for filed, end, v in sorted(out, key=lambda x: x[1]):
        seen.setdefault(end, (filed, end, v))
    return list(seen.values())


def fundamentals(s, splits):
    g = get(f'https://data.sec.gov/api/xbrl/companyfacts/CIK{CIK[s]:010d}.json', SEC)['facts']['us-gaap']
    eps, ni = ttm_series(g, ['EarningsPerShareDiluted'], 'USD/shares', splits), ttm_series(g, ['NetIncomeLoss', 'ProfitLoss'], 'USD')
    # use whichever revenue tag reaches furthest; companies change tags over the years
    per = [ttm_series(g, [t], 'USD') for t in REV]
    rev = {}
    for series in sorted((p for p in per if p), key=lambda p: p[-1][1]):
        for x in series:
            rev[x[1]] = x
    ni = {x[1]: x[2] for x in ni}
    inst = lambda tags: {f['end']: f['val'] for t in reversed(tags) for f in g.get(t, {}).get('units', {}).get('USD', []) if 'start' not in f}
    eq, tot = inst(['StockholdersEquity', 'StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest']), inst(['LiabilitiesAndStockholdersEquity', 'Assets'])
    out = []
    for filed, end, e in eps:
        if end < '2018-01-01':
            continue
        r = rev.get(end)
        prev = next((x for en, x in rev.items() if abs((dt.date.fromisoformat(end) - dt.date.fromisoformat(en)).days - 365) < 12), None)
        out.append([filed, end, round(e, 3), round((r[2] / prev[2] - 1) * 100, 1) if r and prev else None,
                    round(ni[end] / r[2] * 100, 1) if r and end in ni else None,
                    round((tot[end] - eq[end]) / eq[end], 2) if end in eq and end in tot and eq[end] > 0 else (-1 if eq.get(end, 1) <= 0 else None)])
    return sorted(out)


def results(s, days):
    j = get(f'https://data.sec.gov/submissions/CIK{CIK[s]:010d}.json', SEC)
    packs = [j['filings']['recent']]
    for f in j['filings'].get('files', []):
        if f['filingTo'] >= START:
            packs.append(get('https://data.sec.gov/submissions/' + f['name'], SEC))
            time.sleep(.12)
    out = set()
    for p in packs:
        for form, items, acc in zip(p['form'], p['items'], p['acceptanceDateTime']):
            if form == '8-K' and '2.02' in items:
                t = dt.datetime.fromisoformat(acc.replace('Z', '+00:00')[:19] + '+00:00').astimezone(NY)
                d = t.date() + dt.timedelta(days=1 if t.hour >= 16 else 0)   # after the bell moves the next session
                d = next((x for x in days if x >= d.isoformat()), None)
                if d:
                    out.add(d)
    return sorted(out)


def write(name, obj):
    path, txt = os.path.join(OUT, name), json.dumps(obj, separators=(',', ':'), sort_keys=True)
    if not os.path.exists(path) or open(path).read() != txt:
        open(path, 'w').write(txt)
        print('wrote', name, len(txt))


def main():
    days, B, D, S, checked, fixed = prices()
    old = {}
    if os.path.exists(os.path.join(OUT, 'company.json')):
        old = json.load(open(os.path.join(OUT, 'company.json')))
    fund, res = {}, {}
    for s in CIK:
        try:
            fund[s], res[s] = fundamentals(s, S[s]), results(s, days)
        except Exception as e:
            print('sec', s, e)
            if s not in old.get('fund', {}):
                raise
            fund[s], res[s] = old['fund'][s], old['res'][s]
        if len(fund[s]) < 24 or len(res[s]) < 24:
            sys.exit(f'{s}: too few filings found')
        time.sleep(.25)
    years = sorted({d[:4] for d in days})
    for y in years:
        yd = [d for d in days if d[:4] == y]
        write(f'{y}.json', {'days': yd, 'bars': {s: [B[s][d] for d in yd] for s in SYMS}})
    write('company.json', {'fund': fund, 'res': res})
    write('meta.json', {'last': days[-1], 'years': years, 'checked': checked, 'divs': D, 'splits': S, 'fixed': fixed})
    print('latest close', days[-1], len(days), 'sessions, cross-checked' if checked else 'sessions, NOT fully cross-checked')


if __name__ == '__main__':
    main()
