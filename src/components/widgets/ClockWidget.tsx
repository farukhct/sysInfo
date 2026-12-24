import { useEffect, useState } from 'react';

const WORLD_ZONES = [
  { label: 'UTC', tz: 'UTC' },
  { label: 'London', tz: 'Europe/London' },
  { label: 'New York', tz: 'America/New_York' },
  { label: 'Singapore', tz: 'Asia/Singapore' },
  { label: 'Tokyo', tz: 'Asia/Tokyo' },
];

function getTimeParts(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });
  const parts = formatter.formatToParts(date);
  const pick = (type: string) => parts.find((p) => p.type === type)?.value || '00';
  return {
    hour: Number(pick('hour')) % 24,
    minute: Number(pick('minute')),
    second: Number(pick('second')),
    display: `${pick('hour')}:${pick('minute')}:${pick('second')}`,
    short: `${pick('hour')}:${pick('minute')}`,
    dateLabel: `${pick('weekday')}, ${pick('day')} ${pick('month')}`,
  };
}

export function ClockWidget() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const dhaka = getTimeParts(now, 'Asia/Dhaka');
  const secDeg = dhaka.second * 6;
  const minDeg = dhaka.minute * 6 + dhaka.second * 0.1;
  const hourDeg = (dhaka.hour % 12) * 30 + dhaka.minute * 0.5;

  return (
    <div className="surface-card flex h-full flex-col justify-between p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">World Clock</h2>
        <span className="font-mono-num text-[11px] text-[var(--text-muted)]">Asia/Dhaka · UTC+6</span>
      </div>

      <div className="my-4 flex items-center gap-5">
        <svg width="86" height="86" viewBox="0 0 100 100" className="shrink-0" aria-label={`Dhaka analog clock ${dhaka.display}`}>
          <circle cx="50" cy="50" r="46" fill="var(--bg-subtle)" stroke="var(--border-hairline)" strokeWidth="2" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => {
            const major = angle % 90 === 0;
            return (
              <line
                key={angle}
                x1="50"
                y1={major ? 9 : 11}
                x2="50"
                y2={major ? 16 : 14}
                stroke={major ? 'var(--accent)' : 'var(--text-muted)'}
                strokeWidth={major ? 2.2 : 1.2}
                strokeLinecap="round"
                transform={`rotate(${angle} 50 50)`}
              />
            );
          })}
          <line x1="50" y1="50" x2="50" y2="27" stroke="var(--text-primary)" strokeWidth="3.2" strokeLinecap="round" transform={`rotate(${hourDeg} 50 50)`} />
          <line x1="50" y1="50" x2="50" y2="19" stroke="var(--text-secondary)" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${minDeg} 50 50)`} />
          <line x1="50" y1="56" x2="50" y2="15" stroke="var(--accent)" strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${secDeg} 50 50)`} />
          <circle cx="50" cy="50" r="3" fill="var(--accent)" />
        </svg>

        <div className="min-w-0">
          <div className="font-mono-num text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {dhaka.display}
          </div>
          <div className="mt-1 text-xs text-[var(--text-secondary)]">Dhaka · {dhaka.dateLabel}</div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 border-t border-[var(--border-hairline)] pt-3">
        {WORLD_ZONES.map((z) => {
          const p = getTimeParts(now, z.tz);
          return (
            <div key={z.label} className="min-w-0">
              <div className="truncate text-[11px] text-[var(--text-muted)]">{z.label}</div>
              <div className="font-mono-num text-xs font-medium text-[var(--text-primary)]">{p.short}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
