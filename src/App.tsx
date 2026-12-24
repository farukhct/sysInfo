import { useCallback, useEffect, useState } from 'react';
import {
  CloudSun,
  Cpu,
  FileSpreadsheet,
  LayoutGrid,
  Menu,
  Moon,
  Newspaper,
  PlaySquare,
  Printer,
  RefreshCw,
  SlidersHorizontal,
  StickyNote,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import type {
  AppHealth,
  DashboardPreferences,
  MarketPayload,
  NavSection,
  NewsPayload,
  QuickNote,
  RatesPayload,
  SystemMetrics,
  WeatherPayload,
  WidgetId,
  YouTubeChannelSub,
  YouTubeVideo,
} from './types/dashboard';
import { apiUrl } from './utils/api';
import { exportExcelReport } from './utils/exportReports';
import { formatTemp } from './utils/format';
import { loadNotes, loadPreferences, saveNotes, savePreferences } from './utils/preferences';
import { ClockWidget } from './components/widgets/ClockWidget';
import {
  MarketIndicesCard,
  MarketTicker,
  MarketView,
  MoversCard,
  RatesCard,
  WatchlistCard,
} from './components/widgets/MarketWidgets';
import { NewsCard, NewsView } from './components/widgets/NewsWidget';
import { NotesCard, NotesView } from './components/widgets/NotesWidget';
import { SettingsView } from './components/widgets/SettingsView';
import {
  NetworkCard,
  ResourcePulseCard,
  SystemProfileCard,
  SystemView,
  type ResourceHistoryPoint,
} from './components/widgets/SystemWidgets';
import { WeatherCard, WeatherView } from './components/widgets/WeatherWidget';
import { YouTubeCard, YouTubeView } from './components/widgets/YouTubeWidget';

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'market', label: 'Share Market', icon: TrendingUp },
  { id: 'news', label: 'Headlines', icon: Newspaper },
  { id: 'weather', label: 'Weather', icon: CloudSun },
  { id: 'system', label: 'System Info', icon: Cpu },
  { id: 'youtube', label: 'Trending Videos', icon: PlaySquare },
  { id: 'notes', label: 'Quick Notes', icon: StickyNote },
  { id: 'settings', label: 'Customize', icon: SlidersHorizontal },
];

export default function App() {
  const [prefs, setPrefs] = useState<DashboardPreferences>(() => loadPreferences());
  const [notes, setNotes] = useState<QuickNote[]>(() => loadNotes());
  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [health, setHealth] = useState<AppHealth | null>(null);
  const [system, setSystem] = useState<SystemMetrics | null>(null);
  const [history, setHistory] = useState<ResourceHistoryPoint[]>([]);
  const [weather, setWeather] = useState<WeatherPayload | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [market, setMarket] = useState<MarketPayload | null>(null);
  const [news, setNews] = useState<NewsPayload | null>(null);
  const [rates, setRates] = useState<RatesPayload | null>(null);
  const [ytVideos, setYtVideos] = useState<YouTubeVideo[]>([]);
  const [ytSource, setYtSource] = useState('search-links');
  const [refreshingAll, setRefreshingAll] = useState(false);
  const [printMode, setPrintMode] = useState<'dashboard' | 'headlines'>('dashboard');

  // Keep dark class on <html> synchronized with preferences
  useEffect(() => {
    document.documentElement.classList.toggle('dark', prefs.theme === 'dark');
    savePreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  const fetchSystem = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/system'));
      if (!res.ok) return;
      const data = (await res.json()) as SystemMetrics;
      setSystem(data);
      const label = new Date(data.timestamp).toLocaleTimeString('en-GB', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setHistory((prev) => [...prev.slice(-23), { time: label, cpu: data.cpuUsagePercent, ram: data.ramUsagePercent }]);
    } catch {
      // Ignore transient telemetry error
    }
  }, []);

  const fetchWeather = useCallback(async (cityName: string) => {
    setWeatherLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/weather?city=${encodeURIComponent(cityName)}`));
      if (!res.ok) return;
      setWeather((await res.json()) as WeatherPayload);
    } catch {
      // Keep previous weather on transient error
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  const fetchMarket = useCallback(async (force = false) => {
    try {
      const res = await fetch(apiUrl(`/api/market${force ? '?refresh=1' : ''}`));
      if (!res.ok) return;
      setMarket((await res.json()) as MarketPayload);
    } catch {
      // Keep previous market data on transient error
    }
  }, []);

  const fetchNews = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/news'));
      if (!res.ok) return;
      setNews((await res.json()) as NewsPayload);
    } catch {
      // Keep previous news on transient error
    }
  }, []);

  const fetchRates = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/rates'));
      if (!res.ok) return;
      setRates((await res.json()) as RatesPayload);
    } catch {
      // Keep previous rates on transient error
    }
  }, []);

  const fetchYouTube = useCallback(async (channels: YouTubeChannelSub[], searchQuery = '') => {
    try {
      const ids = channels.map((c) => c.id).join(',');
      const params = new URLSearchParams();
      if (ids) params.set('channels', ids);
      if (searchQuery) params.set('q', searchQuery);
      const res = await fetch(apiUrl(`/api/youtube?${params.toString()}`));
      if (!res.ok) return;
      const data = await res.json();
      setYtVideos(Array.isArray(data.videos) ? data.videos : []);
      setYtSource(String(data.source || 'search-links'));
    } catch {
      // Ignore transient YouTube feed error
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetch(apiUrl('/api/health'))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setHealth(d as AppHealth);
      })
      .catch(() => {});
    fetchSystem();
    fetchMarket();
    fetchNews();
    fetchRates();
  }, [fetchSystem, fetchMarket, fetchNews, fetchRates]);

  useEffect(() => {
    fetchWeather(prefs.city);
  }, [prefs.city, fetchWeather]);

  useEffect(() => {
    fetchYouTube(prefs.youtubeChannels);
  }, [prefs.youtubeChannels, fetchYouTube]);

  // Auto-refresh system metrics based on user setting
  useEffect(() => {
    if (prefs.refreshSeconds <= 0) return;
    const id = window.setInterval(fetchSystem, prefs.refreshSeconds * 1000);
    return () => window.clearInterval(id);
  }, [prefs.refreshSeconds, fetchSystem]);

  const handleRefreshAll = async () => {
    setRefreshingAll(true);
    await Promise.all([
      fetchSystem(),
      fetchWeather(prefs.city),
      fetchMarket(true),
      fetchNews(),
      fetchRates(),
      fetchYouTube(prefs.youtubeChannels),
    ]);
    setRefreshingAll(false);
  };

  const handleAddSymbol = (sym: string) => {
    setPrefs((prev) =>
      prev.watchlist.includes(sym) ? prev : { ...prev, watchlist: [...prev.watchlist, sym] }
    );
  };

  const handleRemoveSymbol = (sym: string) => {
    setPrefs((prev) => ({
      ...prev,
      watchlist: prev.watchlist.filter((s) => s !== sym),
    }));
  };

  const handleSaveNote = (title: string, body: string) => {
    const next: QuickNote = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      body,
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [next, ...prev]);
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleAddChannel = (ch: YouTubeChannelSub) => {
    setPrefs((prev) =>
      prev.youtubeChannels.some((c) => c.id === ch.id)
        ? prev
        : { ...prev, youtubeChannels: [...prev.youtubeChannels, ch] }
    );
  };

  const handleRemoveChannel = (id: string) => {
    setPrefs((prev) => ({
      ...prev,
      youtubeChannels: prev.youtubeChannels.filter((c) => c.id !== id),
    }));
  };

  const handleExportExcel = () => {
    exportExcelReport({
      system,
      weather,
      market,
      news,
      rates,
      watchlist: prefs.watchlist,
    });
  };

  const handlePrint = (mode: 'dashboard' | 'headlines') => {
    setPrintMode(mode);
    window.setTimeout(() => {
      window.print();
    }, 80);
  };

  const renderWidget = (id: WidgetId) => {
    switch (id) {
      case 'clock':
        return <ClockWidget />;
      case 'resources':
        return <ResourcePulseCard system={system} history={history} />;
      case 'weather':
        return (
          <WeatherCard
            weather={weather}
            tempUnit={prefs.tempUnit}
            onToggleUnit={(tempUnit) => setPrefs((p) => ({ ...p, tempUnit }))}
          />
        );
      case 'marketIndices':
        return (
          <MarketIndicesCard
            market={market}
            onRefresh={() => fetchMarket(true)}
            onOpenFull={() => setActiveNav('market')}
          />
        );
      case 'watchlist':
        return (
          <WatchlistCard
            market={market}
            watchlist={prefs.watchlist}
            onAddSymbol={handleAddSymbol}
            onRemoveSymbol={handleRemoveSymbol}
          />
        );
      case 'news':
        return (
          <NewsCard
            news={news}
            onOpenFull={() => setActiveNav('news')}
            onPrintHeadlines={() => handlePrint('headlines')}
          />
        );
      case 'movers':
        return <MoversCard market={market} />;
      case 'rates':
        return <RatesCard rates={rates} />;
      case 'youtube':
        return <YouTubeCard videos={ytVideos} onOpenFull={() => setActiveNav('youtube')} />;
      case 'systemProfile':
        return <SystemProfileCard system={system} />;
      case 'network':
        return <NetworkCard system={system} />;
      case 'notes':
        return <NotesCard notes={notes} onSaveNote={handleSaveNote} onDeleteNote={handleDeleteNote} />;
    }
  };

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === activeNav)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-[224px] flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-panel)] lg:flex">
        <div className="flex h-14 items-center border-b border-[var(--border-hairline)] px-5">
          <button
            type="button"
            onClick={() => setActiveNav('overview')}
            className="text-base font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            SysInfo Command
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-hairline)] px-5 py-3.5 text-xs text-[var(--text-muted)]">
          <div className="font-mono-num text-[11px] text-[var(--text-secondary)]">
            {prefs.city} · {weather ? formatTemp(weather.current.temperatureC, prefs.tempUnit) : '—'}
          </div>
          <div className="mt-0.5 text-[11px]">Dhaka UTC+06</div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex h-full w-64 flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-panel)]">
            <div className="flex h-14 items-center justify-between border-b border-[var(--border-hairline)] px-4">
              <span className="text-base font-bold text-[var(--text-primary)]">SysInfo Command</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded p-1.5 text-[var(--text-secondary)]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Shell */}
      <div className="lg:pl-[224px]">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-[var(--border-hairline)] bg-[var(--bg-panel)] px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm whitespace-nowrap">
              <span className="hidden text-[var(--text-muted)] sm:inline">Workspace</span>
              <span className="hidden text-[var(--text-muted)] sm:inline" aria-hidden="true">/</span>
              <h1 className="truncate font-semibold text-[var(--text-primary)]">{currentNavLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={refreshingAll}
              className="flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] whitespace-nowrap shrink-0"
              title="Refresh all live feeds"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshingAll ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              className="hidden items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] whitespace-nowrap shrink-0 md:flex"
              title="Download multi-sheet Excel report"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Excel</span>
            </button>

            <button
              type="button"
              onClick={() => handlePrint(activeNav === 'news' ? 'headlines' : 'dashboard')}
              className="hidden items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] whitespace-nowrap shrink-0 md:flex"
              title="Print or save PDF report"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={() => setPrefs((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}
              className="rounded-md border border-[var(--border-hairline)] p-1.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
              title={prefs.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-label="Toggle color theme"
            >
              {prefs.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="mx-auto max-w-[1600px] px-4 py-5 lg:px-6">
          {/* Print Header (visible only when printing) */}
          <div className="print-only mb-5 border-b border-gray-300 pb-3">
            <h1 className="text-xl font-bold text-gray-900">
              SysInfo Command — {printMode === 'headlines' ? 'Daily Headlines Digest' : 'Executive Dashboard Report'}
            </h1>
            <p className="text-xs text-gray-600">
              Generated {new Date().toLocaleString()} · City: {prefs.city}
              {market ? ` · Market: ${market.sourceLabel}` : ''}
            </p>
          </div>

          {printMode === 'headlines' ? (
            <div className="print-only space-y-3">
              {(news?.articles || []).slice(0, 40).map((a) => (
                <div key={a.id} className="border-b border-gray-200 pb-2">
                  <div className="text-[11px] font-semibold text-gray-600">
                    {a.source} · {a.category} · {new Date(a.publishedAt).toLocaleString()}
                  </div>
                  <div className={`text-sm font-bold text-gray-900 ${a.lang === 'bn' ? 'font-bengali' : ''}`}>
                    {a.title}
                  </div>
                  {a.summary && <p className="text-xs text-gray-700">{a.summary}</p>}
                </div>
              ))}
            </div>
          ) : null}

          <div className={printMode === 'headlines' ? 'print:hidden' : ''}>
            {activeNav === 'overview' && (
              <div className="space-y-5">
                <MarketTicker market={market} />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {prefs.widgets
                    .filter((w) => w.visible)
                    .map((w) => (
                      <div
                        key={w.id}
                        className={w.colSpan === 2 ? 'md:col-span-2' : 'col-span-1'}
                      >
                        {renderWidget(w.id)}
                      </div>
                    ))}
                </div>

                {prefs.widgets.every((w) => !w.visible) && (
                  <div className="surface-card p-10 text-center">
                    <p className="text-sm text-[var(--text-secondary)]">All overview widgets are currently hidden.</p>
                    <button
                      type="button"
                      onClick={() => setActiveNav('settings')}
                      className="mt-3 rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-slate-950"
                    >
                      Customize Widgets
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeNav === 'market' && (
              <MarketView
                market={market}
                rates={rates}
                watchlist={prefs.watchlist}
                onAddSymbol={handleAddSymbol}
                onRemoveSymbol={handleRemoveSymbol}
                onRefresh={() => fetchMarket(true)}
              />
            )}

            {activeNav === 'news' && (
              <NewsView
                news={news}
                onRefresh={fetchNews}
                onPrintHeadlines={() => handlePrint('headlines')}
              />
            )}

            {activeNav === 'weather' && (
              <WeatherView
                weather={weather}
                tempUnit={prefs.tempUnit}
                loading={weatherLoading}
                onToggleUnit={(tempUnit) => setPrefs((p) => ({ ...p, tempUnit }))}
                onChangeCity={(city) => setPrefs((p) => ({ ...p, city }))}
              />
            )}

            {activeNav === 'system' && <SystemView system={system} history={history} />}

            {activeNav === 'youtube' && (
              <YouTubeView
                videos={ytVideos}
                channels={prefs.youtubeChannels}
                source={ytSource}
                hasApiKey={Boolean(health?.integrations.youtubeApi)}
                onSearch={(q) => fetchYouTube(prefs.youtubeChannels, q)}
                onAddChannel={handleAddChannel}
                onRemoveChannel={handleRemoveChannel}
              />
            )}

            {activeNav === 'notes' && (
              <NotesView notes={notes} onSaveNote={handleSaveNote} onDeleteNote={handleDeleteNote} />
            )}

            {activeNav === 'settings' && (
              <SettingsView
                prefs={prefs}
                health={health}
                onUpdatePrefs={setPrefs}
                onExportExcel={handleExportExcel}
                onPrintReport={handlePrint}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
