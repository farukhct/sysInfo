import { useState } from 'react';
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, Droplets, Search, Sun, Wind } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TempUnit, WeatherPayload } from '../../types/dashboard';
import { formatTemp, formatTempValue, windDirectionLabel } from '../../utils/format';
import { POPULAR_CITIES } from '../../utils/preferences';

function WeatherGlyph({ code, className = 'h-6 w-6' }: { code: number; className?: string }) {
  if (code === 0 || code === 1) return <Sun className={`${className} text-amber-400`} />;
  if (code === 45 || code === 48) return <CloudFog className={`${className} text-slate-400`} />;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return <CloudRain className={`${className} text-sky-400`} />;
  if (code >= 71 && code <= 77) return <CloudSnow className={`${className} text-sky-200`} />;
  if (code >= 95) return <CloudLightning className={`${className} text-amber-300`} />;
  return <Cloud className={`${className} text-slate-300`} />;
}

interface WeatherProps {
  weather: WeatherPayload | null;
  tempUnit: TempUnit;
  onToggleUnit: (unit: TempUnit) => void;
  onChangeCity: (city: string) => void;
  loading?: boolean;
}

export function WeatherCard({ weather, tempUnit, onToggleUnit }: Pick<WeatherProps, 'weather' | 'tempUnit' | 'onToggleUnit'>) {
  return (
    <div className="surface-card flex h-full flex-col justify-between p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            {weather ? `Weather · ${weather.city}` : 'Weather'}
          </h2>
          <p className="text-[11px] text-[var(--text-muted)]">
            {weather ? `${weather.source === 'open-meteo' ? 'Open-Meteo' : 'Reference'} · ${weather.current.condition}` : 'Loading forecast…'}
          </p>
        </div>
        <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
          {(['C', 'F'] as TempUnit[]).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => onToggleUnit(u)}
              className={`rounded px-2 py-0.5 font-mono-num text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                tempUnit === u ? 'bg-[var(--bg-panel)] text-[var(--accent)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              °{u}
            </button>
          ))}
        </div>
      </div>

      {weather ? (
        <>
          <div className="my-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <WeatherGlyph code={weather.current.weatherCode} className="h-11 w-11 shrink-0" />
              <div>
                <div className="font-mono-num text-3xl font-bold leading-none text-[var(--text-primary)]">
                  {formatTemp(weather.current.temperatureC, tempUnit)}
                </div>
                <div className="mt-1 text-xs text-[var(--text-secondary)]">
                  Feels {formatTemp(weather.current.apparentTemperatureC, tempUnit)}
                </div>
              </div>
            </div>
            <div className="space-y-1 text-right font-mono-num text-xs text-[var(--text-secondary)]">
              <div>Humidity {weather.current.humidity}%</div>
              <div>Wind {Math.round(weather.current.windSpeedKmh)} km/h</div>
              <div>{weather.current.pressureHpa} hPa</div>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5 border-t border-[var(--border-hairline)] pt-3">
            {weather.daily.slice(0, 5).map((d) => (
              <div key={d.date} className="flex flex-col items-center rounded-md bg-[var(--bg-subtle)] px-1 py-2">
                <span className="text-[11px] text-[var(--text-muted)]">{d.dayLabel}</span>
                <WeatherGlyph code={d.weatherCode} className="my-1 h-4 w-4" />
                <span className="font-mono-num text-[11px] font-medium text-[var(--text-primary)]">
                  {Math.round(formatTempValue(d.tempMaxC, tempUnit))}°
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="my-8 text-center text-xs text-[var(--text-muted)]">Fetching Open-Meteo data…</div>
      )}
    </div>
  );
}

export function WeatherView({ weather, tempUnit, onToggleUnit, onChangeCity, loading }: WeatherProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      onChangeCity(trimmed);
      setQuery('');
    }
  };

  const hourlyData = (weather?.hourly || []).slice(0, 18).map((h) => ({
    hour: h.hourLabel,
    temp: formatTempValue(h.temperatureC, tempUnit),
    rain: h.precipitationProb,
  }));

  return (
    <div className="space-y-5">
      {/* City Search Toolbar */}
      <div className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSubmit} className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city (e.g. Dhaka, Sylhet, Tokyo)…"
              className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          >
            Update City
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          {POPULAR_CITIES.slice(0, 6).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onChangeCity(c)}
              className={`rounded-md border px-2.5 py-1 text-xs transition-colors whitespace-nowrap shrink-0 ${
                weather?.city.toLowerCase() === c.toLowerCase()
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {weather ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <div className="surface-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-5">
                  <WeatherGlyph code={weather.current.weatherCode} className="h-16 w-16" />
                  <div>
                    <div className="text-sm text-[var(--text-secondary)]">
                      {weather.city}{weather.country ? `, ${weather.country}` : ''} · {weather.current.condition}
                    </div>
                    <div className="font-mono-num text-5xl font-bold tracking-tight text-[var(--text-primary)]">
                      {formatTemp(weather.current.temperatureC, tempUnit)}
                    </div>
                    <div className="mt-1 text-xs text-[var(--text-muted)]">
                      Feels like {formatTemp(weather.current.apparentTemperatureC, tempUnit)} · Open-Meteo {weather.source === 'open-meteo' ? 'Live' : 'Reference'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
                  {(['C', 'F'] as TempUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => onToggleUnit(u)}
                      className={`rounded px-3 py-1.5 font-mono-num text-xs font-medium whitespace-nowrap shrink-0 ${
                        tempUnit === u ? 'bg-[var(--bg-panel)] text-[var(--accent)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      °{u}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-5 sm:grid-cols-4">
                <div className="flex items-center gap-3">
                  <Droplets className="h-4 w-4 text-sky-400" />
                  <div>
                    <div className="text-[11px] text-[var(--text-muted)]">Humidity</div>
                    <div className="font-mono-num text-base font-semibold text-[var(--text-primary)]">{weather.current.humidity}%</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Wind className="h-4 w-4 text-[var(--accent)]" />
                  <div>
                    <div className="text-[11px] text-[var(--text-muted)]">Wind</div>
                    <div className="font-mono-num text-base font-semibold text-[var(--text-primary)]">
                      {Math.round(weather.current.windSpeedKmh)} km/h {windDirectionLabel(weather.current.windDirection)}
                    </div>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">Pressure</div>
                  <div className="font-mono-num text-base font-semibold text-[var(--text-primary)]">{weather.current.pressureHpa} hPa</div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">Cloud Cover</div>
                  <div className="font-mono-num text-base font-semibold text-[var(--text-primary)]">{weather.current.cloudCover}%</div>
                </div>
              </div>
            </div>

            <div className="surface-card p-5">
              <div className="mb-4 flex items-baseline justify-between">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Next 18 Hours Temperature Curve</h3>
                <span className="text-[11px] text-[var(--text-muted)]">{loading ? 'Refreshing…' : `Timezone: ${weather.timezone}`}</span>
              </div>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="hour" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} unit="°" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-panel)',
                        border: '1px solid var(--border-hairline)',
                        borderRadius: '8px',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                      }}
                    />
                    <Area type="monotone" dataKey="temp" name={`Temp (°${tempUnit})`} stroke="#38bdf8" strokeWidth={2} fill="url(#tempGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="surface-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">7-Day Forecast</h3>
            <div className="divide-y divide-[var(--border-hairline)]">
              {weather.daily.map((d) => (
                <div key={d.date} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <WeatherGlyph code={d.weatherCode} className="h-5 w-5 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--text-primary)]">{d.dayLabel}</div>
                      <div className="truncate text-[11px] text-[var(--text-muted)]">
                        {d.condition} · Rain {d.precipitationProb}%
                      </div>
                    </div>
                  </div>
                  <div className="font-mono-num text-sm shrink-0">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {Math.round(formatTempValue(d.tempMaxC, tempUnit))}°
                    </span>
                    <span className="ml-1.5 text-[var(--text-muted)]">
                      {Math.round(formatTempValue(d.tempMinC, tempUnit))}°
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="surface-card p-10 text-center text-sm text-[var(--text-muted)]">Loading weather forecast…</div>
      )}
    </div>
  );
}
