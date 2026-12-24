import type { DashboardPreferences, QuickNote, WidgetConfig, WidgetId } from '../types/dashboard';

export const PREFS_KEY = 'sysinfo_command_prefs_v2';
export const NOTES_KEY = 'sysinfo_command_notes_v2';

export const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'clock', label: 'World Clock', description: 'Dhaka analog & digital clock plus global timezones', visible: true, colSpan: 1 },
  { id: 'resources', label: 'Resource Pulse', description: 'Live CPU, RAM, and Disk arc gauges with history', visible: true, colSpan: 1 },
  { id: 'weather', label: 'Weather Forecast', description: 'Open-Meteo live conditions and 24h temperature trend', visible: true, colSpan: 1 },
  { id: 'marketIndices', label: 'DSE Indices', description: 'DSEX, DS30, and DSES live/reference cards and turnover', visible: true, colSpan: 2 },
  { id: 'watchlist', label: 'Stock Watchlist', description: 'Personalized Dhaka Stock Exchange watchlist tracker', visible: true, colSpan: 1 },
  { id: 'news', label: 'Leading Headlines', description: 'Bangladesh, International, and Tech RSS headlines', visible: true, colSpan: 2 },
  { id: 'movers', label: 'Top Gainers & Losers', description: 'Leading daily advancing and declining DSE issues', visible: true, colSpan: 1 },
  { id: 'rates', label: 'Global FX Rates', description: 'USD and BDT cross exchange rates', visible: true, colSpan: 1 },
  { id: 'youtube', label: 'Trending Videos', description: 'Live desks, watch screen, and categorized Bangladesh & global video feeds', visible: true, colSpan: 1 },
  { id: 'systemProfile', label: 'System Profile', description: 'Host, OS, CPU model, uptime, and runtime memory', visible: true, colSpan: 1 },
  { id: 'network', label: 'Network Interfaces', description: 'Active IPv4/IPv6 network adapters and MAC details', visible: true, colSpan: 1 },
  { id: 'notes', label: 'Quick Notes', description: 'Local trading memos and operational notes', visible: true, colSpan: 1 },
];

export const DEFAULT_PREFERENCES: DashboardPreferences = {
  theme: 'dark',
  tempUnit: 'C',
  city: 'Dhaka',
  refreshSeconds: 15,
  watchlist: ['GP', 'SQURPHARMA', 'BRACBANK', 'BATBC', 'ROBI', 'RENATA'],
  widgets: DEFAULT_WIDGETS,
  youtubeChannels: [
    { id: 'UCNye-wNBqNL5ZzHSJj3l8Bg', name: 'Al Jazeera English', topic: 'Global News' },
    { id: 'UCknLrEdhRCp1aegoMqRaCZg', name: 'DW News', topic: 'Global News' },
    { id: 'UCQfwfsi5VrQ8yKZ-UWmAEFg', name: 'France 24 English', topic: 'Global News' },
    { id: 'UCBJycsmduvYEL83R_U4JriQ', name: 'MKBHD', topic: 'Tech & AI' },
    { id: 'UCHnyfMqiRRG1u-2MsSQLbXA', name: 'Veritasium', topic: 'Learning' },
    { id: 'UCsBjURrPoezykLs9EqgamOA', name: 'Fireship', topic: 'Tech & AI' },
  ],
  activePreset: 'overview',
};

export const PRESET_WIDGET_VISIBILITY: Record<'overview' | 'market' | 'news' | 'system', WidgetId[]> = {
  overview: DEFAULT_WIDGETS.map((w) => w.id),
  market: ['marketIndices', 'watchlist', 'movers', 'rates', 'news', 'youtube', 'notes'],
  news: ['clock', 'weather', 'news', 'youtube', 'marketIndices', 'notes'],
  system: ['clock', 'resources', 'systemProfile', 'network', 'weather', 'notes'],
};

export const DEFAULT_NOTES: QuickNote[] = [
  {
    id: 'welcome-note',
    title: 'DSE Session Checklist',
    body: 'Check DSEX trend, DS30 blue-chip volume, top gainers/losers, and latest corporate disclosures before placing orders. Trading hours: Sun–Thu, 10:00 AM – 2:20 PM BST.',
    updatedAt: new Date().toISOString(),
  },
];

export const POPULAR_CITIES = [
  'Dhaka',
  'Chittagong',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barisal',
  'Singapore',
  'London',
  'New York',
  'Tokyo',
];

export const BANGLADESH_TRADING_SEARCHES = [
  { label: 'DSE Daily Market Analysis', query: 'DSE daily market analysis Bangladesh share market' },
  { label: 'Share Market News BD', query: 'Bangladesh share market news today' },
  { label: 'DSEX Technical Analysis', query: 'DSEX technical analysis Dhaka Stock Exchange' },
  { label: 'BSEC & Corporate Updates', query: 'BSEC Bangladesh stock exchange update' },
  { label: 'Dividend & Earnings BD', query: 'Dhaka stock exchange dividend record date' },
  { label: 'Beginners Guide DSE', query: 'Dhaka stock exchange share trading tutorial bangla' },
];

export function loadPreferences(): DashboardPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<DashboardPreferences>;
    const savedWidgets = Array.isArray(parsed.widgets) ? parsed.widgets : [];
    const mergedWidgets: WidgetConfig[] = [];
    for (const sw of savedWidgets) {
      const def = DEFAULT_WIDGETS.find((w) => w.id === sw.id);
      if (def) mergedWidgets.push({ ...def, visible: Boolean(sw.visible) });
    }
    for (const def of DEFAULT_WIDGETS) {
      if (!mergedWidgets.some((w) => w.id === def.id)) {
        mergedWidgets.push(def);
      }
    }
    return {
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      tempUnit: parsed.tempUnit === 'F' ? 'F' : 'C',
      city: typeof parsed.city === 'string' && parsed.city.trim() ? parsed.city.trim() : 'Dhaka',
      refreshSeconds: typeof parsed.refreshSeconds === 'number' ? parsed.refreshSeconds : 15,
      watchlist: Array.isArray(parsed.watchlist) && parsed.watchlist.length > 0 ? parsed.watchlist : DEFAULT_PREFERENCES.watchlist,
      widgets: mergedWidgets,
      youtubeChannels:
        Array.isArray(parsed.youtubeChannels) &&
        parsed.youtubeChannels.length > 0 &&
        !(parsed.youtubeChannels.length === 1 && parsed.youtubeChannels[0]?.id === 'UCo8b_5V-0O9V0Q7T7w_kK3w')
          ? parsed.youtubeChannels
          : DEFAULT_PREFERENCES.youtubeChannels,
      activePreset: parsed.activePreset || 'overview',
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: DashboardPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadNotes(): QuickNote[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (!raw) return DEFAULT_NOTES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_NOTES;
  } catch {
    return DEFAULT_NOTES;
  }
}

export function saveNotes(notes: QuickNote[]): void {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors
  }
}
