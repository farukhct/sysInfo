export type ThemeMode = 'dark' | 'light';
export type NavSection = 'overview' | 'system' | 'market' | 'weather' | 'news' | 'youtube' | 'notes' | 'settings';
export type TempUnit = 'C' | 'F';
export type NewsCategory = 'all' | 'bangladesh' | 'legal' | 'international' | 'market' | 'technology';
export type NewsLang = 'all' | 'en' | 'bn';

export interface NetworkInterfaceInfo {
  name: string;
  address: string;
  family: string;
  mac: string;
  internal: boolean;
}

export interface SystemMetrics {
  hostname: string;
  platform: string;
  release: string;
  arch: string;
  cpuModel: string;
  cpuCores: number;
  cpuUsagePercent: number;
  loadAvg: [number, number, number];
  ramTotalBytes: number;
  ramUsedBytes: number;
  ramFreeBytes: number;
  ramUsagePercent: number;
  diskTotalBytes: number;
  diskUsedBytes: number;
  diskFreeBytes: number;
  diskUsagePercent: number;
  uptimeSeconds: number;
  nodeVersion: string;
  processRssBytes: number;
  processHeapUsedBytes: number;
  interfaces: NetworkInterfaceInfo[];
  timestamp: string;
}

export interface WeatherCurrent {
  temperatureC: number;
  apparentTemperatureC: number;
  humidity: number;
  windSpeedKmh: number;
  windDirection: number;
  pressureHpa: number;
  cloudCover: number;
  precipitationMm: number;
  weatherCode: number;
  condition: string;
  isDay: boolean;
}

export interface WeatherHourly {
  time: string;
  hourLabel: string;
  temperatureC: number;
  humidity: number;
  precipitationProb: number;
  windSpeedKmh: number;
  weatherCode: number;
}

export interface WeatherDaily {
  date: string;
  dayLabel: string;
  tempMaxC: number;
  tempMinC: number;
  precipitationProb: number;
  windSpeedMaxKmh: number;
  weatherCode: number;
  condition: string;
}

export interface WeatherPayload {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  source: 'open-meteo' | 'fallback';
  updatedAt: string;
  current: WeatherCurrent;
  hourly: WeatherHourly[];
  daily: WeatherDaily[];
}

export interface MarketIndex {
  code: 'DSEX' | 'DS30' | 'DSES';
  name: string;
  value: number;
  change: number;
  changePercent: number;
  sparkline: number[];
}

export interface StockQuote {
  symbol: string;
  ltp: number;
  high: number;
  low: number;
  closep: number;
  ycp: number;
  change: number;
  changePercent: number;
  trade: number;
  valueMn: number;
  volume: number;
  sector?: string;
}

export interface MarketNotice {
  id: string;
  title: string;
  date: string;
  category: string;
  url: string;
}

export interface MarketPayload {
  source: 'live-dse' | 'snapshot';
  sourceLabel: string;
  marketStatus: 'Open' | 'Closed' | 'Reference';
  updatedAt: string;
  summary: {
    totalTrade: number;
    totalVolume: number;
    totalValueMn: number;
    issuesAdvanced: number;
    issuesDeclined: number;
    issuesUnchanged: number;
  };
  indices: MarketIndex[];
  stocks: StockQuote[];
  topGainers: StockQuote[];
  topLosers: StockQuote[];
  notices: MarketNotice[];
  officialLinks: { title: string; subtitle: string; url: string }[];
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  category: Exclude<NewsCategory, 'all'>;
  lang: Exclude<NewsLang, 'all'>;
  publishedAt: string;
}

export interface NewsPayload {
  articles: NewsArticle[];
  sources: { name: string; category: string; lang: string; count: number; ok: boolean }[];
  updatedAt: string;
}

export interface FxRate {
  code: string;
  label: string;
  perUsd: number;
  toBdt: number;
}

export interface RatesPayload {
  base: string;
  source: 'live-fx' | 'snapshot';
  updatedAt: string;
  rates: FxRate[];
}

export interface YouTubeVideo {
  id: string;
  title: string;
  channelTitle: string;
  channelId: string;
  publishedAt: string;
  url: string;
  thumbnail: string;
}

export interface YouTubeChannelSub {
  id: string;
  name: string;
  topic: string;
}

export interface QuickNote {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

export type WidgetId =
  | 'clock'
  | 'resources'
  | 'weather'
  | 'marketIndices'
  | 'watchlist'
  | 'news'
  | 'rates'
  | 'movers'
  | 'youtube'
  | 'systemProfile'
  | 'network'
  | 'notes';

export interface WidgetConfig {
  id: WidgetId;
  label: string;
  description: string;
  visible: boolean;
  colSpan?: 1 | 2;
}

export interface DashboardPreferences {
  theme: ThemeMode;
  tempUnit: TempUnit;
  city: string;
  refreshSeconds: number;
  watchlist: string[];
  widgets: WidgetConfig[];
  youtubeChannels: YouTubeChannelSub[];
  activePreset: 'overview' | 'market' | 'news' | 'system' | 'custom';
}

export interface AppHealth {
  version: string;
  status: string;
  serverTime: string;
  integrations: {
    openMeteo: boolean;
    rssFeeds: boolean;
    dseScraper: boolean;
    youtubeApi: boolean;
    openWeather: boolean;
    stockChartBd: boolean;
  };
}
