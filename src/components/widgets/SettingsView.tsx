import { ArrowDown, ArrowUp, Download, Eye, EyeOff, FileSpreadsheet, Printer, RotateCcw } from 'lucide-react';
import type { AppHealth, DashboardPreferences, WidgetId } from '../../types/dashboard';
import { exportWindowsLauncherScript } from '../../utils/exportReports';
import { DEFAULT_PREFERENCES, POPULAR_CITIES, PRESET_WIDGET_VISIBILITY } from '../../utils/preferences';

interface SettingsViewProps {
  prefs: DashboardPreferences;
  health: AppHealth | null;
  onUpdatePrefs: (next: DashboardPreferences) => void;
  onExportExcel: () => void;
  onPrintReport: (mode: 'dashboard' | 'headlines') => void;
}

export function SettingsView({
  prefs,
  health,
  onUpdatePrefs,
  onExportExcel,
  onPrintReport,
}: SettingsViewProps) {
  const applyPreset = (preset: 'overview' | 'market' | 'news' | 'system') => {
    const allowed = new Set<WidgetId>(PRESET_WIDGET_VISIBILITY[preset]);
    onUpdatePrefs({
      ...prefs,
      activePreset: preset,
      widgets: prefs.widgets.map((w) => ({ ...w, visible: allowed.has(w.id) })),
    });
  };

  const toggleWidget = (id: WidgetId) => {
    onUpdatePrefs({
      ...prefs,
      activePreset: 'custom',
      widgets: prefs.widgets.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w)),
    });
  };

  const moveWidget = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= prefs.widgets.length) return;
    const next = [...prefs.widgets];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onUpdatePrefs({ ...prefs, activePreset: 'custom', widgets: next });
  };

  return (
    <div className="space-y-5">
      {/* Presets & General Controls */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="surface-card p-5">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Display &amp; Data Preferences</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Saved automatically in your browser</p>

          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-[var(--text-secondary)]">Color Theme</span>
              <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
                {(['dark', 'light'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...prefs, theme: t })}
                    className={`rounded px-3 py-1 text-xs font-medium capitalize whitespace-nowrap shrink-0 ${
                      prefs.theme === t ? 'bg-[var(--bg-panel)] text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-[var(--text-secondary)]">Temperature Unit</span>
              <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
                {(['C', 'F'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...prefs, tempUnit: u })}
                    className={`rounded px-3 py-1 font-mono-num text-xs font-medium whitespace-nowrap shrink-0 ${
                      prefs.tempUnit === u ? 'bg-[var(--bg-panel)] text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    °{u}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-[var(--text-secondary)]">Default Weather City</span>
              <select
                value={prefs.city}
                onChange={(e) => onUpdatePrefs({ ...prefs, city: e.target.value })}
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              >
                {Array.from(new Set([prefs.city, ...POPULAR_CITIES])).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-[var(--text-secondary)]">Telemetry Refresh Interval</span>
              <select
                value={prefs.refreshSeconds}
                onChange={(e) => onUpdatePrefs({ ...prefs, refreshSeconds: Number(e.target.value) })}
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono-num text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              >
                <option value={5}>Every 5 seconds</option>
                <option value={15}>Every 15 seconds</option>
                <option value={30}>Every 30 seconds</option>
                <option value={60}>Every 60 seconds</option>
                <option value={0}>Manual only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Reports & Desktop Companion */}
        <div className="surface-card p-5">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Reports &amp; Desktop Companion</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Export multi-sheet Excel workbooks, printable PDF summaries, or Windows startup shortcut
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={onExportExcel}
              className="flex items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-slate-950 hover:opacity-90"
            >
              <FileSpreadsheet className="h-4 w-4" /> Download Excel (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => onPrintReport('dashboard')}
              className="flex items-center justify-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <Printer className="h-4 w-4" /> Print / PDF Dashboard
            </button>
            <button
              type="button"
              onClick={() => onPrintReport('headlines')}
              className="flex items-center justify-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <Printer className="h-4 w-4" /> Print Headlines Digest
            </button>
            <button
              type="button"
              onClick={exportWindowsLauncherScript}
              className="flex items-center justify-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <Download className="h-4 w-4" /> Windows Startup (.bat)
            </button>
          </div>

          <div className="mt-4 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-muted)]">
            Place the downloaded <span className="font-mono-num text-[var(--text-secondary)]">SysInfo-Command-Startup.bat</span> into{' '}
            <span className="font-mono-num text-[var(--text-secondary)]">shell:startup</span> to launch SysInfo Command automatically with Windows.
            {health && (
              <div className="mt-2 font-mono-num text-[11px]">
                Version {health.version} · Open-Meteo active · RSS active · YouTube API {health.integrations.youtubeApi ? 'configured' : 'using RSS & search'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Widget Visibility & Order */}
      <div className="surface-card p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Customize Overview Widgets</h2>
            <p className="text-xs text-[var(--text-muted)]">Show, hide, or reorder cards displayed on your Overview screen</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['overview', 'market', 'news', 'system'] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                  prefs.activePreset === preset
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {preset}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onUpdatePrefs(DEFAULT_PREFERENCES)}
              className="flex items-center gap-1 rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {prefs.widgets.map((w, idx) => (
            <div key={w.id} className="flex items-center justify-between gap-4 py-3 text-xs">
              <div className="min-w-0">
                <div className="font-semibold text-[var(--text-primary)]">{w.label}</div>
                <div className="truncate text-[11px] text-[var(--text-muted)]">{w.description}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => moveWidget(idx, -1)}
                  disabled={idx === 0}
                  className="rounded border border-[var(--border-hairline)] p-1.5 text-[var(--text-secondary)] disabled:opacity-30 hover:text-[var(--accent)]"
                  title="Move up"
                  aria-label={`Move ${w.label} up`}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveWidget(idx, 1)}
                  disabled={idx === prefs.widgets.length - 1}
                  className="rounded border border-[var(--border-hairline)] p-1.5 text-[var(--text-secondary)] disabled:opacity-30 hover:text-[var(--accent)]"
                  title="Move down"
                  aria-label={`Move ${w.label} down`}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleWidget(w.id)}
                  className={`flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    w.visible
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                  }`}
                >
                  {w.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {w.visible ? 'Shown' : 'Hidden'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
