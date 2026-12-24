import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, ExternalLink, Plus, RefreshCw, Search, Star, Trash2 } from 'lucide-react';
import type { MarketPayload, RatesPayload, StockQuote } from '../../types/dashboard';
import { formatCompactNumber, formatNumber, safeExternalUrl } from '../../utils/format';
import { Sparkline } from '../charts/Sparkline';

export function MarketTicker({ market }: { market: MarketPayload | null }) {
  if (!market || market.stocks.length === 0) return null;
  const items = [
    ...market.indices.map((i) => ({
      code: i.code,
      price: formatNumber(i.value),
      pct: i.changePercent,
    })),
    ...market.stocks.slice(0, 14).map((s) => ({
      code: s.symbol,
      price: formatNumber(s.ltp),
      pct: s.changePercent,
    })),
  ];
  const duplicated = [...items, ...items];

  return (
    <div className="ticker-wrap no-print overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-panel)]">
      <div className="ticker-track">
        {duplicated.map((item, idx) => {
          const up = item.pct >= 0;
          return (
            <div
              key={`${item.code}-${idx}`}
              className="flex shrink-0 items-center gap-2 border-r border-[var(--border-hairline)] px-4 py-2 font-mono-num text-xs whitespace-nowrap"
            >
              <span className="font-semibold text-[var(--text-primary)]">{item.code}</span>
              <span className="text-[var(--text-secondary)]">{item.price}</span>
              <span style={{ color: up ? 'var(--gain)' : 'var(--loss)' }}>
                {up ? '+' : ''}
                {item.pct.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MarketIndicesCard({
  market,
  onRefresh,
  onOpenFull,
}: {
  market: MarketPayload | null;
  onRefresh?: () => void;
  onOpenFull?: () => void;
}) {
  return (
    <div className="surface-card flex h-full flex-col justify-between p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Dhaka Stock Exchange</h2>
          <p className="text-[11px] text-[var(--text-muted)]">
            {market ? `${market.sourceLabel} · Turnover ৳${formatNumber(market.summary.totalValueMn, 1)} Mn` : 'Loading market data…'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="rounded-md border border-[var(--border-hairline)] p-1.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
              title="Refresh market data"
              aria-label="Refresh market data"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          )}
          {onOpenFull && (
            <button
              type="button"
              onClick={onOpenFull}
              className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0"
            >
              Open Market
            </button>
          )}
        </div>
      </div>

      {market ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {market.indices.map((idx) => {
              const up = idx.change >= 0;
              return (
                <div
                  key={idx.code}
                  className="flex flex-col justify-between rounded-lg bg-[var(--bg-subtle)] p-3.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">{idx.code}</span>
                    <span className="text-[11px] text-[var(--text-muted)] truncate">{idx.name}</span>
                  </div>
                  <div className="mt-2 flex items-end justify-between gap-2">
                    <div>
                      <div className="font-mono-num text-xl font-bold text-[var(--text-primary)]">
                        {formatNumber(idx.value, 2)}
                      </div>
                      <div
                        className="mt-0.5 flex items-center gap-1 font-mono-num text-xs font-medium"
                        style={{ color: up ? 'var(--gain)' : 'var(--loss)' }}
                      >
                        {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                        {up ? '+' : ''}
                        {formatNumber(idx.change, 2)} ({up ? '+' : ''}
                        {idx.changePercent.toFixed(2)}%)
                      </div>
                    </div>
                    <Sparkline data={idx.sparkline} positive={up} width={68} height={28} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-secondary)]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-num">
              <span>Trades <strong className="text-[var(--text-primary)]">{formatCompactNumber(market.summary.totalTrade)}</strong></span>
              <span>Volume <strong className="text-[var(--text-primary)]">{formatCompactNumber(market.summary.totalVolume)}</strong></span>
              <span>Value <strong className="text-[var(--text-primary)]">৳{formatNumber(market.summary.totalValueMn, 1)} Mn</strong></span>
            </div>
            <div className="flex items-center gap-3 font-mono-num text-[11px]">
              <span style={{ color: 'var(--gain)' }}>Adv {market.summary.issuesAdvanced}</span>
              <span style={{ color: 'var(--loss)' }}>Dec {market.summary.issuesDeclined}</span>
              <span className="text-[var(--text-muted)]">Unc {market.summary.issuesUnchanged}</span>
            </div>
          </div>
        </>
      ) : (
        <div className="py-10 text-center text-xs text-[var(--text-muted)]">Loading DSE indices…</div>
      )}
    </div>
  );
}

export function WatchlistCard({
  market,
  watchlist,
  onAddSymbol,
  onRemoveSymbol,
}: {
  market: MarketPayload | null;
  watchlist: string[];
  onAddSymbol: (symbol: string) => void;
  onRemoveSymbol: (symbol: string) => void;
}) {
  const [input, setInput] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const sym = input.trim().toUpperCase().replace(/[^A-Z0-9&-]/g, '');
    if (sym) {
      onAddSymbol(sym);
      setInput('');
    }
  };

  const rows = watchlist.map((sym) => {
    const quote = market?.stocks.find((s) => s.symbol.toUpperCase() === sym.toUpperCase());
    return { symbol: sym, quote };
  });

  return (
    <div className="surface-card flex h-full flex-col p-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Stock Watchlist</h2>
        <span className="font-mono-num text-[11px] text-[var(--text-muted)]">{watchlist.length} symbols</span>
      </div>

      <form onSubmit={handleAdd} className="mb-3 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add DSE symbol (e.g. ROBI)"
          className="min-w-0 flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5 font-mono-num text-xs uppercase text-[var(--text-primary)] placeholder:normal-case placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
        <button
          type="submit"
          className="flex items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 py-1.5 text-xs font-semibold text-slate-950 whitespace-nowrap shrink-0 hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </form>

      <div className="flex-1 divide-y divide-[var(--border-hairline)] overflow-auto">
        {rows.length > 0 ? (
          rows.map(({ symbol, quote }) => {
            const up = (quote?.changePercent ?? 0) >= 0;
            return (
              <div key={symbol} className="flex items-center justify-between gap-2 py-2 text-xs">
                <div className="min-w-0">
                  <div className="font-mono-num font-semibold text-[var(--text-primary)]">{symbol}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {quote ? `Vol ${formatCompactNumber(quote.volume)}` : 'Not in current feed'}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {quote ? (
                    <div className="text-right font-mono-num">
                      <div className="font-medium text-[var(--text-primary)]">{formatNumber(quote.ltp)}</div>
                      <div className="text-[11px]" style={{ color: up ? 'var(--gain)' : 'var(--loss)' }}>
                        {up ? '+' : ''}
                        {quote.changePercent.toFixed(2)}%
                      </div>
                    </div>
                  ) : (
                    <span className="font-mono-num text-[11px] text-[var(--text-muted)]">—</span>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveSymbol(symbol)}
                    className="rounded p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--loss)]"
                    title={`Remove ${symbol}`}
                    aria-label={`Remove ${symbol}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-6 text-center text-xs text-[var(--text-muted)]">Add DSE ticker symbols above to track them.</div>
        )}
      </div>
    </div>
  );
}

export function MoversCard({ market }: { market: MarketPayload | null }) {
  const [tab, setTab] = useState<'gainers' | 'losers'>('gainers');
  const list: StockQuote[] = market ? (tab === 'gainers' ? market.topGainers : market.topLosers).slice(0, 6) : [];

  return (
    <div className="surface-card flex h-full flex-col p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Market Movers</h2>
        <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
          <button
            type="button"
            onClick={() => setTab('gainers')}
            className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === 'gainers' ? 'bg-[var(--bg-panel)] text-[var(--gain)]' : 'text-[var(--text-muted)]'
            }`}
          >
            Gainers
          </button>
          <button
            type="button"
            onClick={() => setTab('losers')}
            className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === 'losers' ? 'bg-[var(--bg-panel)] text-[var(--loss)]' : 'text-[var(--text-muted)]'
            }`}
          >
            Losers
          </button>
        </div>
      </div>

      <div className="flex-1 divide-y divide-[var(--border-hairline)] overflow-auto">
        {list.length > 0 ? (
          list.map((s) => {
            const up = s.changePercent >= 0;
            return (
              <div key={s.symbol} className="flex items-center justify-between gap-2 py-2 text-xs">
                <div className="min-w-0">
                  <div className="font-mono-num font-semibold text-[var(--text-primary)]">{s.symbol}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Trade {formatCompactNumber(s.trade)} · Val ৳{formatNumber(s.valueMn, 1)}M
                  </div>
                </div>
                <div className="text-right font-mono-num shrink-0">
                  <div className="font-medium text-[var(--text-primary)]">{formatNumber(s.ltp)}</div>
                  <div className="text-[11px] font-medium" style={{ color: up ? 'var(--gain)' : 'var(--loss)' }}>
                    {up ? '+' : ''}
                    {s.changePercent.toFixed(2)}%
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-6 text-center text-xs text-[var(--text-muted)]">Loading movers…</div>
        )}
      </div>
    </div>
  );
}

export function RatesCard({ rates }: { rates: RatesPayload | null }) {
  return (
    <div className="surface-card flex h-full flex-col p-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Global FX Rates</h2>
        <span className="text-[11px] text-[var(--text-muted)]">
          {rates ? (rates.source === 'live-fx' ? 'Live · USD / BDT' : 'Snapshot · USD / BDT') : 'Loading…'}
        </span>
      </div>
      <div className="flex-1 divide-y divide-[var(--border-hairline)] overflow-auto">
        {rates ? (
          rates.rates.map((r) => (
            <div key={r.code} className="flex items-center justify-between gap-2 py-2 text-xs">
              <div>
                <span className="font-mono-num font-semibold text-[var(--text-primary)]">{r.code}</span>
                <span className="ml-2 text-[11px] text-[var(--text-muted)]">{r.label}</span>
              </div>
              <div className="text-right font-mono-num">
                <span className="text-[var(--text-primary)]">{r.perUsd}</span>
                {r.code !== 'BDT' && (
                  <span className="ml-2 text-[11px] text-[var(--text-muted)]">৳{formatNumber(r.toBdt, 2)}</span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="py-6 text-center text-xs text-[var(--text-muted)]">Loading exchange rates…</div>
        )}
      </div>
    </div>
  );
}

export function MarketView({
  market,
  rates,
  watchlist,
  onAddSymbol,
  onRemoveSymbol,
  onRefresh,
}: {
  market: MarketPayload | null;
  rates: RatesPayload | null;
  watchlist: string[];
  onAddSymbol: (symbol: string) => void;
  onRemoveSymbol: (symbol: string) => void;
  onRefresh: () => void;
}) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'symbol' | 'ltp' | 'changePercent' | 'valueMn' | 'volume'>('valueMn');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const handleSort = (col: typeof sortBy) => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortDir(col === 'symbol' ? 'asc' : 'desc');
    }
  };

  const filteredStocks = useMemo(() => {
    const list = market?.stocks || [];
    const q = search.trim().toLowerCase();
    const matched = q ? list.filter((s) => s.symbol.toLowerCase().includes(q) || (s.sector || '').toLowerCase().includes(q)) : list;
    return [...matched].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      if (sortBy === 'symbol') return a.symbol.localeCompare(b.symbol) * mul;
      return (a[sortBy] - b[sortBy]) * mul;
    });
  }, [market, search, sortBy, sortDir]);

  return (
    <div className="space-y-5">
      <MarketTicker market={market} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MarketIndicesCard market={market} onRefresh={onRefresh} />
        </div>
        <WatchlistCard market={market} watchlist={watchlist} onAddSymbol={onAddSymbol} onRemoveSymbol={onRemoveSymbol} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Share Price Table */}
        <div className="surface-card flex flex-col p-5 lg:col-span-2">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">DSE Share Prices</h2>
              <p className="text-xs text-[var(--text-muted)]">{filteredStocks.length} listed issues · Click column headers to sort</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by symbol…"
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-1.5 pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div className="max-h-[460px] overflow-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-[var(--bg-panel)] text-[11px] text-[var(--text-muted)]">
                <tr className="border-b border-[var(--border-hairline)]">
                  <th className="py-2 pr-2 font-medium">
                    <button type="button" onClick={() => handleSort('symbol')} className="hover:text-[var(--text-primary)]">
                      Symbol
                    </button>
                  </th>
                  <th className="py-2 px-2 text-right font-medium">
                    <button type="button" onClick={() => handleSort('ltp')} className="hover:text-[var(--text-primary)]">
                      LTP
                    </button>
                  </th>
                  <th className="py-2 px-2 text-right font-medium">High / Low</th>
                  <th className="py-2 px-2 text-right font-medium">
                    <button type="button" onClick={() => handleSort('changePercent')} className="hover:text-[var(--text-primary)]">
                      Change %
                    </button>
                  </th>
                  <th className="py-2 px-2 text-right font-medium">
                    <button type="button" onClick={() => handleSort('valueMn')} className="hover:text-[var(--text-primary)]">
                      Value (Mn)
                    </button>
                  </th>
                  <th className="py-2 px-2 text-right font-medium">
                    <button type="button" onClick={() => handleSort('volume')} className="hover:text-[var(--text-primary)]">
                      Volume
                    </button>
                  </th>
                  <th className="py-2 pl-2 text-center font-medium">Watch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] font-mono-num">
                {filteredStocks.map((s) => {
                  const up = s.changePercent >= 0;
                  const watched = watchlist.includes(s.symbol);
                  return (
                    <tr key={s.symbol} className="transition-colors hover:bg-[var(--bg-subtle)]">
                      <td className="py-2.5 pr-2 font-semibold text-[var(--text-primary)]">{s.symbol}</td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-primary)]">{formatNumber(s.ltp)}</td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-muted)]">
                        {formatNumber(s.high)} / {formatNumber(s.low)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-medium" style={{ color: up ? 'var(--gain)' : 'var(--loss)' }}>
                        {up ? '+' : ''}
                        {s.changePercent.toFixed(2)}%
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-secondary)]">৳{formatNumber(s.valueMn, 1)}</td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-secondary)]">{formatCompactNumber(s.volume)}</td>
                      <td className="py-2.5 pl-2 text-center">
                        <button
                          type="button"
                          onClick={() => (watched ? onRemoveSymbol(s.symbol) : onAddSymbol(s.symbol))}
                          className={`rounded p-1 transition-colors ${
                            watched ? 'text-amber-400' : 'text-[var(--text-muted)] hover:text-amber-400'
                          }`}
                          title={watched ? `Remove ${s.symbol} from watchlist` : `Add ${s.symbol} to watchlist`}
                          aria-label={watched ? `Remove ${s.symbol} from watchlist` : `Add ${s.symbol} to watchlist`}
                        >
                          <Star className="h-3.5 w-3.5" fill={watched ? 'currentColor' : 'none'} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notices, BSEC Links & FX */}
        <div className="space-y-5">
          <MoversCard market={market} />
          <div className="surface-card p-5">
            <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">DSE Notices &amp; BSEC Links</h3>
            <div className="divide-y divide-[var(--border-hairline)]">
              {(market?.officialLinks || []).map((link) => (
                <a
                  key={link.url}
                  href={safeExternalUrl(link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 py-2.5 text-xs transition-colors hover:text-[var(--accent)]"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--text-primary)]">{link.title}</div>
                    <div className="truncate text-[11px] text-[var(--text-muted)]">{link.subtitle}</div>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                </a>
              ))}
            </div>
          </div>
          <RatesCard rates={rates} />
        </div>
      </div>
    </div>
  );
}
