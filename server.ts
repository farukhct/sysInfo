import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { XMLParser } from 'fast-xml-parser';
import * as cheerio from 'cheerio';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_VERSION = '2.0.0';
const PORT = Number(process.env.PORT) || 3000;
const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
});

// Simple in-memory TTL cache to keep external APIs polite & fast
const cache = new Map<string, { expiresAt: number; data: unknown }>();
function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}
function setCached<T>(key: string, data: T, ttlMs: number): void {
  cache.set(key, { expiresAt: Date.now() + ttlMs, data });
}

// Strict outbound URL validation helper for parsed feed/scraped links
function sanitizeHttpUrl(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function stripHtml(raw: unknown, maxLen = 220): string {
  if (typeof raw !== 'string') return '';
  const withoutTags = raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const decoded = withoutTags
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_m, n) => {
      const code = Number(n);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : '';
    });
  return decoded.length > maxLen ? `${decoded.slice(0, maxLen - 1).trim()}…` : decoded;
}

async function fetchWithTimeout(url: string, timeoutMs = 6500, headers: Record<string, string> = {}): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'SysInfoCommand/2.0 (Dashboard RSS & Public Data Reader)',
        Accept: 'application/json, application/xml, text/xml, text/html;q=0.9, */*;q=0.8',
        ...headers,
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

// CPU usage sampling delta
let prevCpuSnapshot = os.cpus().map((c) => ({ ...c.times }));
function sampleCpuUsagePercent(): number {
  const current = os.cpus().map((c) => ({ ...c.times }));
  let idleDelta = 0;
  let totalDelta = 0;
  for (let i = 0; i < current.length; i++) {
    const prev = prevCpuSnapshot[i];
    const curr = current[i];
    if (!prev || !curr) continue;
    const prevTotal = prev.user + prev.nice + prev.sys + prev.idle + prev.irq;
    const currTotal = curr.user + curr.nice + curr.sys + curr.idle + curr.irq;
    idleDelta += curr.idle - prev.idle;
    totalDelta += currTotal - prevTotal;
  }
  prevCpuSnapshot = current;
  if (totalDelta <= 0) {
    const load1 = os.loadavg()[0] || 0;
    return Math.min(100, Math.max(0, Math.round((load1 / Math.max(1, os.cpus().length)) * 1000) / 10));
  }
  return Math.min(100, Math.max(0, Math.round(((1 - idleDelta / totalDelta) * 100) * 10) / 10));
}

function getDiskUsage(): { total: number; free: number; used: number; percent: number } {
  try {
    const stat = fs.statfsSync('/');
    const total = Number(stat.blocks) * Number(stat.bsize);
    const free = Number(stat.bavail) * Number(stat.bsize);
    const used = Math.max(0, total - free);
    const percent = total > 0 ? Math.round((used / total) * 1000) / 10 : 0;
    return { total, free, used, percent };
  } catch {
    return { total: 0, free: 0, used: 0, percent: 0 };
  }
}

function weatherCodeToLabel(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 55) return 'Drizzle';
  if (code >= 56 && code <= 57) return 'Freezing Drizzle';
  if (code >= 61 && code <= 65) return 'Rain';
  if (code >= 66 && code <= 67) return 'Freezing Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code >= 85 && code <= 86) return 'Snow Showers';
  if (code === 95) return 'Thunderstorm';
  if (code >= 96) return 'Severe Thunderstorm';
  return 'Fair';
}

interface FeedDefinition {
  name: string;
  url: string;
  category: 'bangladesh' | 'legal' | 'international' | 'technology' | 'market';
  lang: 'en' | 'bn';
}

// Strict allowlist of trusted RSS feeds
const NEWS_FEEDS: FeedDefinition[] = [
  // 1. Bangladesh — English Print & Digital Dailies
  { name: 'The Daily Star', url: 'https://www.thedailystar.net/frontpage/rss.xml', category: 'bangladesh', lang: 'en' },
  { name: 'The Business Standard', url: 'https://www.tbsnews.net/rss.xml', category: 'bangladesh', lang: 'en' },
  { name: 'The Financial Express', url: 'https://thefinancialexpress.com.bd/feed', category: 'market', lang: 'en' },
  { name: 'Dhaka Tribune', url: 'https://www.dhakatribune.com/feed/', category: 'bangladesh', lang: 'en' },
  { name: 'Prothom Alo English', url: 'https://en.prothomalo.com/feed/', category: 'bangladesh', lang: 'en' },
  { name: 'New Age', url: 'https://www.newagebd.net/rss/rss.xml', category: 'bangladesh', lang: 'en' },
  { name: 'BSS News', url: 'https://www.bssnews.net/feed', category: 'bangladesh', lang: 'en' },
  { name: 'bdnews24', url: 'https://bdnews24.com/rss/', category: 'bangladesh', lang: 'en' },

  // 1b. Bangladesh — Bengali Print, Digital & International Broadcast
  { name: 'Prothom Alo', url: 'https://www.prothomalo.com/feed/', category: 'bangladesh', lang: 'bn' },
  { name: 'The Daily Ittefaq', url: 'https://www.ittefaq.com.bd/feed/', category: 'bangladesh', lang: 'bn' },
  { name: 'Jugantor', url: 'https://www.jugantor.com/feed/rss.xml', category: 'bangladesh', lang: 'bn' },
  { name: 'Kaler Kantho', url: 'https://www.kalerkantho.com/rss.xml', category: 'bangladesh', lang: 'bn' },
  { name: 'Bangla Tribune', url: 'https://www.banglatribune.com/feed/', category: 'bangladesh', lang: 'bn' },
  { name: 'bdnews24 বাংলা', url: 'https://bangla.bdnews24.com/rss/', category: 'bangladesh', lang: 'bn' },
  { name: 'BBC News বাংলা', url: 'https://feeds.bbci.co.uk/bengali/rss.xml', category: 'bangladesh', lang: 'bn' },

  // 2. Global English-Language — Legal, Judicial & Research Focus
  { name: 'JURIST', url: 'https://www.jurist.org/news/feed/', category: 'legal', lang: 'en' },
  { name: 'Global Legal Monitor (LOC)', url: 'https://blogs.loc.gov/law/feed/', category: 'legal', lang: 'en' },
  { name: 'Justice Info', url: 'https://www.justiceinfo.net/en/feed/', category: 'legal', lang: 'en' },
  { name: 'The Guardian (Law)', url: 'https://www.theguardian.com/law/rss', category: 'legal', lang: 'en' },
  { name: 'Law360', url: 'https://www.law360.com/articles/rss', category: 'legal', lang: 'en' },

  // 3. Global English-Language — General Current Affairs, Print, Broadcast, Radio & Digital
  { name: 'BBC News', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', category: 'international', lang: 'en' },
  { name: 'Al Jazeera English', url: 'https://www.aljazeera.com/xml/rss/all.xml', category: 'international', lang: 'en' },
  { name: 'The New York Times', url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', category: 'international', lang: 'en' },
  { name: 'Financial Times', url: 'https://www.ft.com/world?format=rss', category: 'international', lang: 'en' },
  { name: 'The Guardian (World)', url: 'https://www.theguardian.com/world/rss', category: 'international', lang: 'en' },
  { name: 'The Wall Street Journal', url: 'https://feeds.content.dowjones.io/public/rss/RSSWorldNews', category: 'international', lang: 'en' },
  { name: 'Daily Mail', url: 'https://www.dailymail.co.uk/articles.rss', category: 'international', lang: 'en' },
  { name: 'Yomiuri Shimbun', url: 'https://japannews.yomiuri.co.jp/feed/', category: 'international', lang: 'en' },
  { name: 'TRT World', url: 'https://www.trtworld.com/rss/news.xml', category: 'international', lang: 'en' },
  { name: 'FOX News', url: 'https://moxie.foxnews.com/google-publisher/world.xml', category: 'international', lang: 'en' },
  { name: 'NBC News', url: 'https://feeds.nbcnews.com/nbcnews/public/world', category: 'international', lang: 'en' },
  { name: 'CBS News', url: 'https://www.cbsnews.com/latest/rss/world', category: 'international', lang: 'en' },
  { name: 'CNN', url: 'https://rss.cnn.com/rss/edition_world.rss', category: 'international', lang: 'en' },
  { name: 'NPR', url: 'https://feeds.npr.org/1004/rss.xml', category: 'international', lang: 'en' },
  { name: 'El País', url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/english.elpais.com/portada', category: 'international', lang: 'en' },
  { name: 'Forbes', url: 'https://www.forbes.com/business/feed/', category: 'international', lang: 'en' },
  { name: 'Time Magazine', url: 'https://time.com/feed/', category: 'international', lang: 'en' },

  // 4. Technology
  { name: 'TechCrunch', url: 'https://techcrunch.com/feed/', category: 'technology', lang: 'en' },
  { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml', category: 'technology', lang: 'en' },
  { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index', category: 'technology', lang: 'en' },
];

const OFFICIAL_MARKET_LINKS = [
  { title: 'Dhaka Stock Exchange', subtitle: 'Official DSE Portal', url: 'https://www.dsebd.org/' },
  { title: 'DSE Recent Market Info', subtitle: 'Daily index & turnover summary', url: 'https://www.dsebd.org/recent_market_information.php' },
  { title: 'Latest Share Price', subtitle: 'Live scrolling market quotes', url: 'https://www.dsebd.org/latest_share_price_scroll_l.php' },
  { title: 'DSE Market Notices', subtitle: 'Official corporate & trading news', url: 'https://www.dsebd.org/news_archive.php' },
  { title: 'BSEC Bangladesh', subtitle: 'Securities & Exchange Commission', url: 'https://sec.gov.bd/' },
  { title: 'CDBL', subtitle: 'Central Depository Bangladesh', url: 'https://www.cdbl.com.bd/' },
];

const FALLBACK_DSE_STOCKS = [
  { symbol: 'GP', ltp: 342.8, high: 346.0, low: 339.2, closep: 342.8, ycp: 338.1, change: 4.7, changePercent: 1.39, trade: 2841, valueMn: 194.6, volume: 568400, sector: 'Telecom' },
  { symbol: 'SQURPHARMA', ltp: 229.4, high: 231.5, low: 226.8, closep: 229.4, ycp: 225.9, change: 3.5, changePercent: 1.55, trade: 3120, valueMn: 268.3, volume: 1170200, sector: 'Pharma' },
  { symbol: 'BATBC', ltp: 411.2, high: 414.0, low: 407.5, closep: 411.2, ycp: 409.6, change: 1.6, changePercent: 0.39, trade: 1410, valueMn: 128.4, volume: 312300, sector: 'Food & Allied' },
  { symbol: 'ROBI', ltp: 30.8, high: 31.4, low: 29.7, closep: 30.8, ycp: 29.5, change: 1.3, changePercent: 4.41, trade: 4215, valueMn: 162.8, volume: 5294100, sector: 'Telecom' },
  { symbol: 'RENATA', ltp: 718.5, high: 724.0, low: 709.0, closep: 718.5, ycp: 704.2, change: 14.3, changePercent: 2.03, trade: 892, valueMn: 96.2, volume: 134100, sector: 'Pharma' },
  { symbol: 'BXPHARMA', ltp: 118.6, high: 120.2, low: 115.8, closep: 118.6, ycp: 114.9, change: 3.7, changePercent: 3.22, trade: 2034, valueMn: 141.7, volume: 1196000, sector: 'Pharma' },
  { symbol: 'BRACBANK', ltp: 54.3, high: 55.1, low: 52.4, closep: 54.3, ycp: 51.8, change: 2.5, changePercent: 4.83, trade: 3890, valueMn: 235.1, volume: 4338200, sector: 'Bank' },
  { symbol: 'EBL', ltp: 28.9, high: 29.2, low: 28.1, closep: 28.9, ycp: 28.3, change: 0.6, changePercent: 2.12, trade: 1180, valueMn: 64.9, volume: 2248100, sector: 'Bank' },
  { symbol: 'CITYBANK', ltp: 24.4, high: 24.9, low: 23.8, closep: 24.4, ycp: 24.0, change: 0.4, changePercent: 1.67, trade: 1520, valueMn: 78.2, volume: 3206000, sector: 'Bank' },
  { symbol: 'ISLAMIBANK', ltp: 46.2, high: 47.5, low: 45.1, closep: 46.2, ycp: 47.6, change: -1.4, changePercent: -2.94, trade: 1940, valueMn: 109.5, volume: 2368000, sector: 'Bank' },
  { symbol: 'LHBL', ltp: 64.7, high: 66.2, low: 64.0, closep: 64.7, ycp: 65.8, change: -1.1, changePercent: -1.67, trade: 1840, valueMn: 115.4, volume: 1782000, sector: 'Cement' },
  { symbol: 'WALTONHIL', ltp: 582.0, high: 590.5, low: 576.0, closep: 582.0, ycp: 589.4, change: -7.4, changePercent: -1.26, trade: 620, valueMn: 52.3, volume: 89900, sector: 'Engineering' },
  { symbol: 'OLYMPIC', ltp: 176.4, high: 178.9, low: 171.2, closep: 176.4, ycp: 170.0, change: 6.4, changePercent: 3.76, trade: 1640, valueMn: 132.8, volume: 753200, sector: 'Food & Allied' },
  { symbol: 'UPGDCL', ltp: 152.3, high: 156.0, low: 150.4, closep: 152.3, ycp: 157.8, change: -5.5, changePercent: -3.49, trade: 980, valueMn: 61.1, volume: 401500, sector: 'Fuel & Power' },
  { symbol: 'MARICO', ltp: 2380.0, high: 2410.0, low: 2362.0, closep: 2380.0, ycp: 2354.5, change: 25.5, changePercent: 1.08, trade: 315, valueMn: 44.2, volume: 18600, sector: 'Pharma' },
  { symbol: 'BEXIMCO', ltp: 115.6, high: 116.8, low: 114.2, closep: 115.6, ycp: 115.6, change: 0.0, changePercent: 0.0, trade: 412, valueMn: 18.4, volume: 159200, sector: 'Miscellaneous' },
  { symbol: 'POWERGRID', ltp: 44.1, high: 45.9, low: 43.5, closep: 44.1, ycp: 46.2, change: -2.1, changePercent: -4.55, trade: 1130, valueMn: 48.6, volume: 1102000, sector: 'Fuel & Power' },
  { symbol: 'TITASGAS', ltp: 23.6, high: 24.4, low: 23.2, closep: 23.6, ycp: 24.5, change: -0.9, changePercent: -3.67, trade: 910, valueMn: 26.8, volume: 1135000, sector: 'Fuel & Power' },
  { symbol: 'BSC', ltp: 108.4, high: 110.5, low: 104.8, closep: 108.4, ycp: 101.9, change: 6.5, changePercent: 6.38, trade: 3420, valueMn: 244.2, volume: 2258000, sector: 'Services' },
  { symbol: 'BSRMSTEEL', ltp: 63.8, high: 65.4, low: 63.1, closep: 63.8, ycp: 65.2, change: -1.4, changePercent: -2.15, trade: 780, valueMn: 33.4, volume: 523400, sector: 'Engineering' },
  { symbol: 'HEIDELBCEM', ltp: 264.5, high: 270.0, low: 260.0, closep: 264.5, ycp: 271.8, change: -7.3, changePercent: -2.69, trade: 510, valueMn: 29.7, volume: 112200, sector: 'Cement' },
  { symbol: 'ORIONPHARM', ltp: 49.5, high: 50.8, low: 47.2, closep: 49.5, ycp: 47.1, change: 2.4, changePercent: 5.10, trade: 2710, valueMn: 119.3, volume: 2418000, sector: 'Pharma' },
  { symbol: 'SUMITPOWER', ltp: 18.2, high: 18.9, low: 17.9, closep: 18.2, ycp: 18.9, change: -0.7, changePercent: -3.70, trade: 820, valueMn: 19.8, volume: 1088000, sector: 'Fuel & Power' },
  { symbol: 'BERGERPBL', ltp: 1785.0, high: 1802.0, low: 1768.0, closep: 1785.0, ycp: 1770.0, change: 15.0, changePercent: 0.85, trade: 260, valueMn: 21.6, volume: 12100, sector: 'Miscellaneous' },
];

function makeSparkline(base: number, delta: number, points = 16): number[] {
  const out: number[] = [];
  const start = base - delta * 1.4;
  for (let i = 0; i < points; i++) {
    const t = i / (points - 1);
    const wave = Math.sin(i * 1.15) * (Math.abs(delta) * 0.25 + base * 0.0008);
    out.push(Number((start + (base - start) * t + wave).toFixed(2)));
  }
  out[points - 1] = Number(base.toFixed(2));
  return out;
}

function buildSnapshotMarket() {
  const sortedByGain = [...FALLBACK_DSE_STOCKS].sort((a, b) => b.changePercent - a.changePercent);
  const sortedByLoss = [...FALLBACK_DSE_STOCKS].sort((a, b) => a.changePercent - b.changePercent);
  return {
    source: 'snapshot' as const,
    sourceLabel: 'DSE Reference Snapshot',
    marketStatus: 'Reference' as const,
    updatedAt: new Date().toISOString(),
    summary: {
      totalTrade: 148920,
      totalVolume: 184620400,
      totalValueMn: 5412.8,
      issuesAdvanced: 178,
      issuesDeclined: 149,
      issuesUnchanged: 68,
    },
    indices: [
      { code: 'DSEX' as const, name: 'DSE Broad Index', value: 5342.68, change: 28.44, changePercent: 0.54, sparkline: makeSparkline(5342.68, 28.44) },
      { code: 'DS30' as const, name: 'DSE 30 Blue-Chip', value: 1968.15, change: 12.76, changePercent: 0.65, sparkline: makeSparkline(1968.15, 12.76) },
      { code: 'DSES' as const, name: 'DSE Shariah Index', value: 1184.92, change: -3.28, changePercent: -0.28, sparkline: makeSparkline(1184.92, -3.28) },
    ],
    stocks: FALLBACK_DSE_STOCKS,
    topGainers: sortedByGain.slice(0, 8),
    topLosers: sortedByLoss.slice(0, 8),
    notices: [
      { id: 'n1', title: 'Check DSE News Archive for latest corporate disclosures and dividend announcements', date: 'Official Feed', category: 'DSE Notice', url: 'https://www.dsebd.org/news_archive.php' },
      { id: 'n2', title: 'BSEC regulatory circulars, directives, and investor protection updates', date: 'Regulatory', category: 'BSEC', url: 'https://sec.gov.bd/' },
      { id: 'n3', title: 'Recent Market Information — historical daily turnover and index archive', date: 'Daily Report', category: 'Market Info', url: 'https://www.dsebd.org/recent_market_information.php' },
    ],
    officialLinks: OFFICIAL_MARKET_LINKS,
  };
}

function parseNumber(val: string): number {
  const cleaned = val.replace(/,/g, '').replace(/[^\d.-]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

async function fetchLiveDseMarket() {
  const cached = getCached<ReturnType<typeof buildSnapshotMarket>>('dse_market');
  if (cached) return cached;

  try {
    const [homeRes, priceRes] = await Promise.all([
      fetchWithTimeout('https://www.dsebd.org/', 5500),
      fetchWithTimeout('https://www.dsebd.org/latest_share_price_scroll_l.php', 5500),
    ]);

    if (!homeRes.ok || !priceRes.ok) throw new Error('DSE returned non-200 status');
    const [homeHtml, priceHtml] = await Promise.all([homeRes.text(), priceRes.text()]);
    const $home = cheerio.load(homeHtml);
    const $price = cheerio.load(priceHtml);

    const parsedStocks: typeof FALLBACK_DSE_STOCKS = [];
    $price('table.shares-table tbody tr, table.table-bordered tbody tr').each((_idx, tr) => {
      const cells = $price(tr)
        .find('td')
        .map((_i, td) => $price(td).text().trim())
        .get();
      if (cells.length >= 10) {
        const symbol = cells[1].replace(/\s+/g, '').toUpperCase();
        if (!symbol || !/^[A-Z0-9&-]{2,15}$/.test(symbol)) return;
        const ltp = parseNumber(cells[2]);
        const high = parseNumber(cells[3]);
        const low = parseNumber(cells[4]);
        const closep = parseNumber(cells[5]);
        const ycp = parseNumber(cells[6]);
        const change = parseNumber(cells[7]);
        const trade = Math.round(parseNumber(cells[8]));
        const valueMn = parseNumber(cells[9]);
        const volume = Math.round(parseNumber(cells[10] || '0'));
        const ref = ycp > 0 ? ycp : ltp - change;
        const changePercent = ref > 0 ? Number(((change / ref) * 100).toFixed(2)) : 0;
        if (ltp > 0 || ycp > 0) {
          parsedStocks.push({ symbol, ltp: ltp || closep || ycp, high, low, closep, ycp, change, changePercent, trade, valueMn, volume, sector: 'DSE' });
        }
      }
    });

    if (parsedStocks.length < 15) throw new Error('Insufficient live stock rows parsed');

    const indicesMap: Record<string, { value: number; change: number; pct: number }> = {};
    $home('.midrow').each((_i, el) => {
      const txt = $home(el).text().replace(/\s+/g, ' ').trim();
      const match = txt.match(/(DSEX|DS30|DSES)\s*Index\s*([\d,.]+)\s*([+-]?[\d,.]+)\s*([+-]?[\d,.]+%)/i);
      if (match) {
        indicesMap[match[1].toUpperCase()] = {
          value: parseNumber(match[2]),
          change: parseNumber(match[3]),
          pct: parseNumber(match[4]),
        };
      }
    });

    const fallback = buildSnapshotMarket();
    const indices = (['DSEX', 'DS30', 'DSES'] as const).map((code, i) => {
      const live = indicesMap[code];
      const base = fallback.indices[i];
      if (!live || live.value <= 0) return base;
      return {
        code,
        name: base.name,
        value: live.value,
        change: live.change,
        changePercent: live.pct,
        sparkline: makeSparkline(live.value, live.change),
      };
    });

    const adv = parsedStocks.filter((s) => s.change > 0).length;
    const dec = parsedStocks.filter((s) => s.change < 0).length;
    const unc = parsedStocks.filter((s) => s.change === 0).length;
    const totalTrade = parsedStocks.reduce((sum, s) => sum + s.trade, 0);
    const totalVolume = parsedStocks.reduce((sum, s) => sum + s.volume, 0);
    const totalValueMn = Number(parsedStocks.reduce((sum, s) => sum + s.valueMn, 0).toFixed(2));

    const payload = {
      source: 'live-dse' as const,
      sourceLabel: 'Dhaka Stock Exchange (Live)',
      marketStatus: 'Open' as const,
      updatedAt: new Date().toISOString(),
      summary: { totalTrade, totalVolume, totalValueMn, issuesAdvanced: adv, issuesDeclined: dec, issuesUnchanged: unc },
      indices,
      stocks: parsedStocks,
      topGainers: [...parsedStocks].sort((a, b) => b.changePercent - a.changePercent).slice(0, 8),
      topLosers: [...parsedStocks].sort((a, b) => a.changePercent - b.changePercent).slice(0, 8),
      notices: fallback.notices,
      officialLinks: OFFICIAL_MARKET_LINKS,
    };
    setCached('dse_market', payload, 5 * 60 * 1000);
    return payload;
  } catch {
    const snap = buildSnapshotMarket();
    setCached('dse_market', snap, 2 * 60 * 1000);
    return snap;
  }
}

function buildFallbackWeather(city: string) {
  const now = new Date();
  const hourly = Array.from({ length: 24 }, (_, idx) => {
    const d = new Date(now.getTime() + idx * 3600 * 1000);
    const temp = Number((24 + Math.sin(((d.getHours() - 9) / 24) * Math.PI * 2) * 4.5).toFixed(1));
    return {
      time: d.toISOString(),
      hourLabel: `${String(d.getHours()).padStart(2, '0')}:00`,
      temperatureC: temp,
      humidity: Math.round(62 - Math.sin(((d.getHours() - 9) / 24) * Math.PI * 2) * 14),
      precipitationProb: d.getHours() >= 14 && d.getHours() <= 19 ? 25 : 10,
      windSpeedKmh: Number((9 + (idx % 5) * 1.3).toFixed(1)),
      weatherCode: d.getHours() >= 6 && d.getHours() <= 17 ? 2 : 1,
    };
  });
  const daily = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(now.getTime() + idx * 86400 * 1000);
    const dayLabel = idx === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
    return {
      date: d.toISOString().slice(0, 10),
      dayLabel,
      tempMaxC: Number((28 + (idx % 3)).toFixed(1)),
      tempMinC: Number((18 + (idx % 2)).toFixed(1)),
      precipitationProb: idx === 2 ? 35 : 10 + idx * 2,
      windSpeedMaxKmh: Number((12 + (idx % 4) * 2).toFixed(1)),
      weatherCode: idx === 2 ? 61 : idx % 2 === 0 ? 1 : 2,
      condition: idx === 2 ? 'Rain' : idx % 2 === 0 ? 'Mainly Clear' : 'Partly Cloudy',
    };
  });
  return {
    city,
    country: city.toLowerCase() === 'dhaka' ? 'Bangladesh' : '',
    latitude: 23.8103,
    longitude: 90.4125,
    timezone: 'Asia/Dhaka',
    source: 'fallback' as const,
    updatedAt: new Date().toISOString(),
    current: {
      temperatureC: 25.4,
      apparentTemperatureC: 26.8,
      humidity: 64,
      windSpeedKmh: 10.5,
      windDirection: 145,
      pressureHpa: 1014,
      cloudCover: 28,
      precipitationMm: 0,
      weatherCode: 2,
      condition: 'Partly Cloudy',
      isDay: true,
    },
    hourly,
    daily,
  };
}

function normalizeArray<T>(val: T | T[] | undefined): T[] {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

async function fetchRssFeed(feed: FeedDefinition) {
  try {
    const res = await fetchWithTimeout(feed.url, 6000);
    if (!res.ok) return { articles: [], ok: false };
    const xml = await res.text();
    const parsed = xmlParser.parse(xml) as Record<string, any>;

    // RSS 2.0 format
    const rssItems = normalizeArray(parsed?.rss?.channel?.item);
    if (rssItems.length > 0) {
      const articles = rssItems.slice(0, 12).map((item: any, idx: number) => {
        const link = sanitizeHttpUrl(typeof item.link === 'string' ? item.link : item.link?.['@_href']);
        const pubRaw = item.pubDate || item['dc:date'] || new Date().toISOString();
        const pubDate = new Date(pubRaw);
        return {
          id: `${feed.name}-${idx}-${link.slice(-18)}`,
          title: stripHtml(typeof item.title === 'string' ? item.title : item.title?.['#text'] || '', 180),
          summary: stripHtml(
            typeof item.description === 'string'
              ? item.description
              : item.description?.['#text'] || item['content:encoded'] || '',
            220
          ),
          url: link,
          source: feed.name,
          category: feed.category,
          lang: feed.lang,
          publishedAt: Number.isNaN(pubDate.getTime()) ? new Date().toISOString() : pubDate.toISOString(),
        };
      }).filter((a) => a.title && a.url);
      return { articles, ok: articles.length > 0 };
    }

    // Atom format (e.g. The Verge)
    const atomEntries = normalizeArray(parsed?.feed?.entry);
    if (atomEntries.length > 0) {
      const articles = atomEntries.slice(0, 12).map((entry: any, idx: number) => {
        const links = normalizeArray(entry.link);
        const altLink = links.find((l: any) => l?.['@_rel'] === 'alternate')?.['@_href'] || links[0]?.['@_href'] || (typeof entry.link === 'string' ? entry.link : '');
        const url = sanitizeHttpUrl(altLink);
        const pubRaw = entry.published || entry.updated || new Date().toISOString();
        const pubDate = new Date(pubRaw);
        return {
          id: `${feed.name}-${idx}-${url.slice(-18)}`,
          title: stripHtml(typeof entry.title === 'string' ? entry.title : entry.title?.['#text'] || '', 180),
          summary: stripHtml(
            typeof entry.summary === 'string'
              ? entry.summary
              : entry.summary?.['#text'] || (typeof entry.content === 'string' ? entry.content : entry.content?.['#text'] || ''),
            220
          ),
          url,
          source: feed.name,
          category: feed.category,
          lang: feed.lang,
          publishedAt: Number.isNaN(pubDate.getTime()) ? new Date().toISOString() : pubDate.toISOString(),
        };
      }).filter((a) => a.title && a.url);
      return { articles, ok: articles.length > 0 };
    }

    return { articles: [], ok: false };
  } catch {
    return { articles: [], ok: false };
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Basic security headers compatible with AI Studio iframe
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Strict allowlist CORS for split frontend/backend hosting (Netlify, Vercel, Cloudflare, Firebase, Namecheap)
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter((o) => {
      try {
        const u = new URL(o);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    });

  if (allowedOrigins.length > 0) {
    const allowedSet = new Set(allowedOrigins);
    app.use('/api', (req, res, next) => {
      const origin = req.headers.origin;
      if (origin && allowedSet.has(origin.replace(/\/+$/, ''))) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      }
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
      next();
    });
  }

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      version: APP_VERSION,
      status: 'ok',
      serverTime: new Date().toISOString(),
      integrations: {
        openMeteo: true,
        rssFeeds: true,
        dseScraper: true,
        youtubeApi: Boolean(process.env.YOUTUBE_API_KEY?.trim()),
        openWeather: Boolean(process.env.OPENWEATHER_API_KEY?.trim()),
        stockChartBd: Boolean(process.env.STOCKCHARTBD_TOKEN?.trim()),
      },
    });
  });

  app.get('/api/system', (_req: Request, res: Response) => {
    const cpus = os.cpus();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = Math.max(0, totalMem - freeMem);
    const disk = getDiskUsage();
    const procMem = process.memoryUsage();
    const rawIfaces = os.networkInterfaces();
    const interfaces: Array<{ name: string; address: string; family: string; mac: string; internal: boolean }> = [];

    for (const [name, list] of Object.entries(rawIfaces)) {
      if (!list) continue;
      for (const info of list) {
        interfaces.push({
          name,
          address: info.address,
          family: String(info.family),
          mac: info.mac,
          internal: info.internal,
        });
      }
    }

    const load = os.loadavg();
    res.json({
      hostname: os.hostname(),
      platform: os.platform(),
      release: os.release(),
      arch: os.arch(),
      cpuModel: cpus[0]?.model?.trim() || 'Processor',
      cpuCores: cpus.length,
      cpuUsagePercent: sampleCpuUsagePercent(),
      loadAvg: [Number(load[0].toFixed(2)), Number(load[1].toFixed(2)), Number(load[2].toFixed(2))],
      ramTotalBytes: totalMem,
      ramUsedBytes: usedMem,
      ramFreeBytes: freeMem,
      ramUsagePercent: totalMem > 0 ? Math.round((usedMem / totalMem) * 1000) / 10 : 0,
      diskTotalBytes: disk.total,
      diskUsedBytes: disk.used,
      diskFreeBytes: disk.free,
      diskUsagePercent: disk.percent,
      uptimeSeconds: Math.floor(os.uptime()),
      nodeVersion: process.version,
      processRssBytes: procMem.rss,
      processHeapUsedBytes: procMem.heapUsed,
      interfaces: interfaces.slice(0, 16),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/weather', async (req: Request, res: Response) => {
    const rawCity = typeof req.query.city === 'string' ? req.query.city.trim() : 'Dhaka';
    const city = rawCity.replace(/[^\p{L}\p{N}\s,.-]/gu, '').slice(0, 60) || 'Dhaka';
    const cacheKey = `weather:${city.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
      const geoRes = await fetchWithTimeout(geoUrl, 5500);
      if (!geoRes.ok) throw new Error('Geocoding failed');
      const geoJson = (await geoRes.json()) as any;
      const place = geoJson?.results?.[0];
      const latitude = Number(place?.latitude ?? 23.8103);
      const longitude = Number(place?.longitude ?? 90.4125);
      const resolvedCity = String(place?.name || city);
      const country = String(place?.country || '');

      const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(String(latitude))}&longitude=${encodeURIComponent(String(longitude))}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto&forecast_days=7`;
      const wxRes = await fetchWithTimeout(forecastUrl, 6000);
      if (!wxRes.ok) throw new Error('Open-Meteo forecast failed');
      const wx = (await wxRes.json()) as any;

      const cur = wx.current || {};
      const hourlyTimes: string[] = wx.hourly?.time || [];
      const hourly = hourlyTimes.slice(0, 24).map((t, i) => ({
        time: t,
        hourLabel: t.slice(11, 16) || `${String(i).padStart(2, '0')}:00`,
        temperatureC: Number(wx.hourly?.temperature_2m?.[i] ?? 0),
        humidity: Number(wx.hourly?.relative_humidity_2m?.[i] ?? 0),
        precipitationProb: Number(wx.hourly?.precipitation_probability?.[i] ?? 0),
        windSpeedKmh: Number(wx.hourly?.wind_speed_10m?.[i] ?? 0),
        weatherCode: Number(wx.hourly?.weather_code?.[i] ?? 0),
      }));

      const dailyTimes: string[] = wx.daily?.time || [];
      const daily = dailyTimes.slice(0, 7).map((d, i) => {
        const dt = new Date(`${d}T12:00:00Z`);
        const code = Number(wx.daily?.weather_code?.[i] ?? 0);
        return {
          date: d,
          dayLabel: i === 0 ? 'Today' : dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
          tempMaxC: Number(wx.daily?.temperature_2m_max?.[i] ?? 0),
          tempMinC: Number(wx.daily?.temperature_2m_min?.[i] ?? 0),
          precipitationProb: Number(wx.daily?.precipitation_probability_max?.[i] ?? 0),
          windSpeedMaxKmh: Number(wx.daily?.wind_speed_10m_max?.[i] ?? 0),
          weatherCode: code,
          condition: weatherCodeToLabel(code),
        };
      });

      const curCode = Number(cur.weather_code ?? 0);
      const payload = {
        city: resolvedCity,
        country,
        latitude,
        longitude,
        timezone: String(wx.timezone || 'UTC'),
        source: 'open-meteo' as const,
        updatedAt: new Date().toISOString(),
        current: {
          temperatureC: Number(cur.temperature_2m ?? 0),
          apparentTemperatureC: Number(cur.apparent_temperature ?? 0),
          humidity: Number(cur.relative_humidity_2m ?? 0),
          windSpeedKmh: Number(cur.wind_speed_10m ?? 0),
          windDirection: Number(cur.wind_direction_10m ?? 0),
          pressureHpa: Math.round(Number(cur.surface_pressure ?? 1013)),
          cloudCover: Number(cur.cloud_cover ?? 0),
          precipitationMm: Number(cur.precipitation ?? 0),
          weatherCode: curCode,
          condition: weatherCodeToLabel(curCode),
          isDay: Boolean(cur.is_day),
        },
        hourly,
        daily,
      };
      setCached(cacheKey, payload, 10 * 60 * 1000);
      res.json(payload);
    } catch {
      res.json(buildFallbackWeather(city));
    }
  });

  app.get('/api/rates', async (_req: Request, res: Response) => {
    const cached = getCached('fx_rates');
    if (cached) {
      res.json(cached);
      return;
    }
    const targetCodes = [
      { code: 'BDT', label: 'Bangladeshi Taka' },
      { code: 'EUR', label: 'Euro' },
      { code: 'GBP', label: 'British Pound' },
      { code: 'JPY', label: 'Japanese Yen' },
      { code: 'SGD', label: 'Singapore Dollar' },
      { code: 'INR', label: 'Indian Rupee' },
      { code: 'SAR', label: 'Saudi Riyal' },
      { code: 'AED', label: 'UAE Dirham' },
    ];
    try {
      const fxRes = await fetchWithTimeout('https://open.er-api.com/v6/latest/USD', 5000);
      if (!fxRes.ok) throw new Error('FX fetch failed');
      const data = (await fxRes.json()) as any;
      const bdtPerUsd = Number(data?.rates?.BDT ?? 120);
      const rates = targetCodes.map((item) => {
        const perUsd = Number(data?.rates?.[item.code] ?? 0);
        return {
          code: item.code,
          label: item.label,
          perUsd: Number(perUsd.toFixed(item.code === 'JPY' ? 2 : 4)),
          toBdt: perUsd > 0 ? Number((bdtPerUsd / perUsd).toFixed(2)) : 0,
        };
      });
      const payload = {
        base: 'USD',
        source: 'live-fx' as const,
        updatedAt: new Date().toISOString(),
        rates,
      };
      setCached('fx_rates', payload, 20 * 60 * 1000);
      res.json(payload);
    } catch {
      const bdt = 121.5;
      res.json({
        base: 'USD',
        source: 'snapshot' as const,
        updatedAt: new Date().toISOString(),
        rates: [
          { code: 'BDT', label: 'Bangladeshi Taka', perUsd: 121.5, toBdt: 1 },
          { code: 'EUR', label: 'Euro', perUsd: 0.92, toBdt: Number((bdt / 0.92).toFixed(2)) },
          { code: 'GBP', label: 'British Pound', perUsd: 0.79, toBdt: Number((bdt / 0.79).toFixed(2)) },
          { code: 'JPY', label: 'Japanese Yen', perUsd: 152.4, toBdt: Number((bdt / 152.4).toFixed(2)) },
          { code: 'SGD', label: 'Singapore Dollar', perUsd: 1.34, toBdt: Number((bdt / 1.34).toFixed(2)) },
          { code: 'INR', label: 'Indian Rupee', perUsd: 84.6, toBdt: Number((bdt / 84.6).toFixed(2)) },
          { code: 'SAR', label: 'Saudi Riyal', perUsd: 3.75, toBdt: Number((bdt / 3.75).toFixed(2)) },
          { code: 'AED', label: 'UAE Dirham', perUsd: 3.67, toBdt: Number((bdt / 3.67).toFixed(2)) },
        ],
      });
    }
  });

  app.get('/api/news', async (_req: Request, res: Response) => {
    const cached = getCached('news_all');
    if (cached) {
      res.json(cached);
      return;
    }

    const results = await Promise.all(
      NEWS_FEEDS.map(async (feed) => {
        const result = await fetchRssFeed(feed);
        return { feed, ...result };
      })
    );

    const articles = results
      .flatMap((r) => r.articles)
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    const sources = results.map((r) => ({
      name: r.feed.name,
      category: r.feed.category,
      lang: r.feed.lang,
      count: r.articles.length,
      ok: r.ok,
    }));

    const payload = {
      articles,
      sources,
      updatedAt: new Date().toISOString(),
    };
    setCached('news_all', payload, 10 * 60 * 1000);
    res.json(payload);
  });

  app.get('/api/market', async (req: Request, res: Response) => {
    if (req.query.refresh === '1') {
      cache.delete('dse_market');
    }
    const payload = await fetchLiveDseMarket();
    res.json(payload);
  });

  app.get('/api/youtube', async (req: Request, res: Response) => {
    const channelIdsRaw = typeof req.query.channels === 'string' ? req.query.channels : '';
    const searchQuery = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
    const apiKey = process.env.YOUTUBE_API_KEY?.trim();

    // If YOUTUBE_API_KEY is configured and user runs a search, fetch via official YouTube Data API v3
    if (apiKey && searchQuery) {
      try {
        const ytUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=12&q=${encodeURIComponent(searchQuery)}&key=${encodeURIComponent(apiKey)}`;
        const ytRes = await fetchWithTimeout(ytUrl, 6000);
        if (ytRes.ok) {
          const data = (await ytRes.json()) as any;
          const videos = (data.items || []).map((item: any) => ({
            id: String(item.id?.videoId || ''),
            title: stripHtml(item.snippet?.title || '', 120),
            channelTitle: stripHtml(item.snippet?.channelTitle || '', 60),
            channelId: String(item.snippet?.channelId || ''),
            publishedAt: String(item.snippet?.publishedAt || new Date().toISOString()),
            url: item.id?.videoId ? `https://www.youtube.com/watch?v=${encodeURIComponent(item.id.videoId)}` : 'https://www.youtube.com/',
            thumbnail: sanitizeHttpUrl(item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url),
          })).filter((v: any) => v.id);
          res.json({ source: 'youtube-api', videos, updatedAt: new Date().toISOString() });
          return;
        }
      } catch {
        // Fall through to RSS channel feeds
      }
    }

    // Strict YouTube channel ID validation (blocks SSRF)
    const channelIds = channelIdsRaw
      .split(',')
      .map((s) => s.trim())
      .filter((id) => /^UC[a-zA-Z0-9_-]{20,24}$/.test(id))
      .slice(0, 8);

    const feedResults = await Promise.all(
      channelIds.map(async (channelId) => {
        const cacheKey = `yt_ch:${channelId}`;
        const cached = getCached<any[]>(cacheKey);
        if (cached) return cached;
        try {
          const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
          const r = await fetchWithTimeout(url, 5500);
          if (!r.ok) return [];
          const xml = await r.text();
          const parsed = xmlParser.parse(xml) as any;
          const entries = normalizeArray(parsed?.feed?.entry);
          const channelTitle = stripHtml(parsed?.feed?.title || 'YouTube Channel', 60);
          const videos = entries.slice(0, 6).map((e: any) => {
            const vidId = String(e['yt:videoId'] || '').replace(/[^a-zA-Z0-9_-]/g, '');
            const thumb = sanitizeHttpUrl(e['media:group']?.['media:thumbnail']?.['@_url']);
            return {
              id: vidId,
              title: stripHtml(typeof e.title === 'string' ? e.title : e.title?.['#text'] || '', 120),
              channelTitle,
              channelId,
              publishedAt: String(e.published || new Date().toISOString()),
              url: vidId ? `https://www.youtube.com/watch?v=${encodeURIComponent(vidId)}` : 'https://www.youtube.com/',
              thumbnail: thumb || (vidId ? `https://i.ytimg.com/vi/${vidId}/mqdefault.jpg` : ''),
            };
          }).filter((v: any) => v.id && v.title);
          setCached(cacheKey, videos, 15 * 60 * 1000);
          return videos;
        } catch {
          return [];
        }
      })
    );

    const allVideos = feedResults
      .flat()
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    res.json({
      source: allVideos.length > 0 ? 'youtube-rss' : 'search-links',
      videos: allVideos,
      updatedAt: new Date().toISOString(),
    });
  });

  // Mount Vite middleware in dev, or serve static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const host = process.env.HOST || '0.0.0.0';
  const server = app.listen(PORT, host, () => {
    console.log(`SysInfo Command server running at http://${host}:${PORT}`);
  });

  // Graceful shutdown for Docker, Cloud Run, PM2, Railway, Render, and Fly.io
  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
