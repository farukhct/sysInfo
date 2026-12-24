import * as XLSX from 'xlsx';
import type {
  MarketPayload,
  NewsPayload,
  RatesPayload,
  SystemMetrics,
  WeatherPayload,
} from '../types/dashboard';
import { formatBytes, formatUptime } from './format';

export function exportExcelReport(params: {
  system: SystemMetrics | null;
  weather: WeatherPayload | null;
  market: MarketPayload | null;
  news: NewsPayload | null;
  rates: RatesPayload | null;
  watchlist: string[];
}): void {
  const { system, weather, market, news, rates, watchlist } = params;
  const wb = XLSX.utils.book_new();
  const stamp = new Date().toISOString().slice(0, 10);

  // Sheet 1: System Information
  const sysRows = system
    ? [
        { Metric: 'Hostname', Value: system.hostname },
        { Metric: 'Platform', Value: `${system.platform} ${system.release} (${system.arch})` },
        { Metric: 'CPU Model', Value: system.cpuModel },
        { Metric: 'CPU Cores', Value: system.cpuCores },
        { Metric: 'CPU Usage (%)', Value: system.cpuUsagePercent },
        { Metric: 'Load Average (1m / 5m / 15m)', Value: system.loadAvg.join(' / ') },
        { Metric: 'RAM Total', Value: formatBytes(system.ramTotalBytes) },
        { Metric: 'RAM Used', Value: `${formatBytes(system.ramUsedBytes)} (${system.ramUsagePercent}%)` },
        { Metric: 'Disk Total', Value: formatBytes(system.diskTotalBytes) },
        { Metric: 'Disk Used', Value: `${formatBytes(system.diskUsedBytes)} (${system.diskUsagePercent}%)` },
        { Metric: 'Uptime', Value: formatUptime(system.uptimeSeconds) },
        { Metric: 'Node Version', Value: system.nodeVersion },
        { Metric: 'Captured At', Value: system.timestamp },
      ]
    : [{ Metric: 'Status', Value: 'No system telemetry available' }];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sysRows), 'System Info');

  // Sheet 2: DSE Indices & Summary
  const idxRows = market
    ? [
        ...market.indices.map((idx) => ({
          Code: idx.code,
          Name: idx.name,
          Value: idx.value,
          Change: idx.change,
          'Change (%)': idx.changePercent,
          Source: market.sourceLabel,
        })),
        { Code: 'TRADES', Name: 'Total Trades', Value: market.summary.totalTrade, Change: '', 'Change (%)': '', Source: market.sourceLabel },
        { Code: 'VOLUME', Name: 'Total Volume', Value: market.summary.totalVolume, Change: '', 'Change (%)': '', Source: market.sourceLabel },
        { Code: 'VALUE_MN', Name: 'Total Value (BDT Mn)', Value: market.summary.totalValueMn, Change: '', 'Change (%)': '', Source: market.sourceLabel },
      ]
    : [{ Code: 'DSE', Name: 'Unavailable', Value: 0 }];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(idxRows), 'DSE Indices');

  // Sheet 3: DSE Stocks & Watchlist
  const stockRows = market
    ? market.stocks.map((s) => ({
        Symbol: s.symbol,
        Watchlist: watchlist.includes(s.symbol) ? 'YES' : '',
        LTP: s.ltp,
        High: s.high,
        Low: s.low,
        Close: s.closep,
        YCP: s.ycp,
        Change: s.change,
        'Change (%)': s.changePercent,
        Trade: s.trade,
        'Value (Mn)': s.valueMn,
        Volume: s.volume,
      }))
    : [];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(stockRows), 'DSE Shares');

  // Sheet 4: Weather Forecast
  const weatherRows = weather
    ? weather.daily.map((d) => ({
        City: weather.city,
        Date: d.date,
        Day: d.dayLabel,
        Condition: d.condition,
        'Max (°C)': d.tempMaxC,
        'Min (°C)': d.tempMinC,
        'Rain Prob (%)': d.precipitationProb,
        'Max Wind (km/h)': d.windSpeedMaxKmh,
      }))
    : [];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(weatherRows), 'Weather 7-Day');

  // Sheet 5: News Headlines
  const newsRows = news
    ? news.articles.map((a) => ({
        Category: a.category,
        Language: a.lang.toUpperCase(),
        Source: a.source,
        Title: a.title,
        Published: a.publishedAt,
        URL: a.url,
      }))
    : [];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(newsRows), 'Headlines');

  // Sheet 6: FX Rates
  const rateRows = rates
    ? rates.rates.map((r) => ({
        Currency: r.code,
        Name: r.label,
        'Per 1 USD': r.perUsd,
        'To BDT': r.toBdt,
      }))
    : [];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rateRows), 'FX Rates');

  XLSX.writeFile(wb, `SysInfo-Command-Report-${stamp}.xlsx`);
}

export function exportWindowsLauncherScript(): void {
  const origin = window.location.origin;
  const content = [
    '@echo off',
    'title SysInfo Command Launcher',
    `start "" "${origin}"`,
    'exit',
  ].join('\r\n');
  const blob = new Blob([content], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'SysInfo-Command-Startup.bat';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
