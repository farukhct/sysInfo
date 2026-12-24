import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { SystemMetrics } from '../../types/dashboard';
import { formatBytes, formatUptime } from '../../utils/format';
import { ArcGauge } from '../charts/ArcGauge';
import { Sparkline } from '../charts/Sparkline';

export interface ResourceHistoryPoint {
  time: string;
  cpu: number;
  ram: number;
}

interface ResourceProps {
  system: SystemMetrics | null;
  history: ResourceHistoryPoint[];
}

export function ResourcePulseCard({ system, history }: ResourceProps) {
  const cpuSeries = history.map((h) => h.cpu);
  const ramSeries = history.map((h) => h.ram);

  return (
    <div className="surface-card flex h-full flex-col justify-between p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Resource Pulse</h2>
        <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
          {system ? `${system.cpuCores} cores · up ${formatUptime(system.uptimeSeconds)}` : 'Loading…'}
        </span>
      </div>

      {system ? (
        <>
          <div className="my-3 grid grid-cols-3 gap-2">
            <ArcGauge
              label="CPU"
              value={system.cpuUsagePercent}
              sublabel={`Load ${system.loadAvg[0].toFixed(2)}`}
              color="var(--accent)"
              size={96}
            />
            <ArcGauge
              label="RAM"
              value={system.ramUsagePercent}
              sublabel={formatBytes(system.ramUsedBytes)}
              color="#38bdf8"
              size={96}
            />
            <ArcGauge
              label="Disk"
              value={system.diskUsagePercent}
              sublabel={system.diskTotalBytes > 0 ? formatBytes(system.diskUsedBytes) : 'N/A'}
              color={system.diskUsagePercent > 85 ? 'var(--loss)' : '#f59e0b'}
              size={96}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">CPU trend</div>
                <div className="font-mono-num text-xs font-medium text-[var(--text-primary)]">
                  {system.cpuUsagePercent.toFixed(1)}%
                </div>
              </div>
              <Sparkline data={cpuSeries} color="var(--accent)" width={70} height={24} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">RAM trend</div>
                <div className="font-mono-num text-xs font-medium text-[var(--text-primary)]">
                  {system.ramUsagePercent.toFixed(1)}%
                </div>
              </div>
              <Sparkline data={ramSeries} color="#38bdf8" width={70} height={24} />
            </div>
          </div>
        </>
      ) : (
        <div className="my-8 text-center text-xs text-[var(--text-muted)]">Collecting live system telemetry…</div>
      )}
    </div>
  );
}

export function SystemProfileCard({ system }: { system: SystemMetrics | null }) {
  const rows = system
    ? [
        { k: 'Hostname', v: system.hostname },
        { k: 'OS Platform', v: `${system.platform} ${system.release}` },
        { k: 'Architecture', v: system.arch },
        { k: 'Processor', v: system.cpuModel },
        { k: 'Cores / Load', v: `${system.cpuCores} · ${system.loadAvg.join(' / ')}` },
        { k: 'Memory', v: `${formatBytes(system.ramUsedBytes)} / ${formatBytes(system.ramTotalBytes)}` },
        { k: 'Disk Storage', v: system.diskTotalBytes > 0 ? `${formatBytes(system.diskUsedBytes)} / ${formatBytes(system.diskTotalBytes)}` : 'Unavailable' },
        { k: 'Uptime', v: formatUptime(system.uptimeSeconds) },
        { k: 'Runtime', v: `Node ${system.nodeVersion} · RSS ${formatBytes(system.processRssBytes)}` },
      ]
    : [];

  return (
    <div className="surface-card flex h-full flex-col p-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">System Profile</h2>
        <span className="text-[11px] text-[var(--text-muted)]">Host telemetry</span>
      </div>
      <div className="flex-1 divide-y divide-[var(--border-hairline)] overflow-auto">
        {rows.length > 0 ? (
          rows.map((r) => (
            <div key={r.k} className="flex items-center justify-between gap-3 py-2 text-xs">
              <span className="shrink-0 text-[var(--text-muted)]">{r.k}</span>
              <span className="truncate text-right font-mono-num text-[var(--text-primary)]" title={r.v}>
                {r.v}
              </span>
            </div>
          ))
        ) : (
          <div className="py-6 text-center text-xs text-[var(--text-muted)]">Loading host profile…</div>
        )}
      </div>
    </div>
  );
}

export function NetworkCard({ system }: { system: SystemMetrics | null }) {
  const ifaces = system?.interfaces || [];
  return (
    <div className="surface-card flex h-full flex-col p-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Network Interfaces</h2>
        <span className="font-mono-num text-[11px] text-[var(--text-muted)]">{ifaces.length} entries</span>
      </div>
      <div className="max-h-72 flex-1 divide-y divide-[var(--border-hairline)] overflow-auto">
        {ifaces.length > 0 ? (
          ifaces.map((iface, i) => (
            <div key={`${iface.name}-${iface.address}-${i}`} className="py-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-num font-medium text-[var(--accent)]">{iface.name}</span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {iface.family} · {iface.internal ? 'Loopback' : 'External'}
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2 font-mono-num text-[11px] text-[var(--text-secondary)]">
                <span className="truncate">{iface.address}</span>
                <span className="shrink-0 text-[var(--text-muted)]">{iface.mac}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="py-6 text-center text-xs text-[var(--text-muted)]">Reading network adapters…</div>
        )}
      </div>
    </div>
  );
}

export function SystemView({ system, history }: ResourceProps) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="surface-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-baseline justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Live Utilization History</h2>
              <p className="text-xs text-[var(--text-muted)]">CPU and memory percentage sampled from the host server</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
              <span>CPU <strong className="font-mono-num text-[var(--accent)]">{system?.cpuUsagePercent.toFixed(1) ?? '0.0'}%</strong></span>
              <span>RAM <strong className="font-mono-num text-sky-400">{system?.ramUsagePercent.toFixed(1) ?? '0.0'}%</strong></span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="cpuArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="ramArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-panel)',
                    border: '1px solid var(--border-hairline)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="cpu" name="CPU %" stroke="#2dd4bf" strokeWidth={2} fill="url(#cpuArea)" isAnimationActive={false} />
                <Area type="monotone" dataKey="ram" name="RAM %" stroke="#38bdf8" strokeWidth={2} fill="url(#ramArea)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <ResourcePulseCard system={system} history={history} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SystemProfileCard system={system} />
        <NetworkCard system={system} />
      </div>
    </div>
  );
}
