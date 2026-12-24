import { useState } from 'react';
import { ExternalLink, Play, Plus, Search, Trash2 } from 'lucide-react';
import type { YouTubeChannelSub, YouTubeVideo } from '../../types/dashboard';
import { safeExternalUrl, timeAgo } from '../../utils/format';
import { BANGLADESH_TRADING_SEARCHES } from '../../utils/preferences';

function openYouTubeSearch(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function YouTubeCard({
  videos,
  onOpenFull,
}: {
  videos: YouTubeVideo[];
  onOpenFull?: () => void;
}) {
  return (
    <div className="surface-card flex h-full flex-col justify-between p-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Trading Videos</h2>
        {onOpenFull && (
          <button
            type="button"
            onClick={onOpenFull}
            className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0"
          >
            YouTube Hub
          </button>
        )}
      </div>

      <div className="flex-1 space-y-2 overflow-auto">
        {videos.length > 0 ? (
          videos.slice(0, 4).map((v) => (
            <a
              key={v.id}
              href={safeExternalUrl(v.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 rounded-md p-1.5 transition-colors hover:bg-[var(--bg-subtle)]"
            >
              <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded bg-[var(--bg-subtle)]">
                {v.thumbnail ? (
                  <img
                    src={safeExternalUrl(v.thumbnail)}
                    alt={v.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                    <Play className="h-4 w-4" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="line-clamp-2 text-xs font-medium leading-snug text-[var(--text-primary)]">{v.title}</div>
                <div className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                  {v.channelTitle} · {timeAgo(v.publishedAt)}
                </div>
              </div>
            </a>
          ))
        ) : (
          <div className="space-y-1.5">
            {BANGLADESH_TRADING_SEARCHES.slice(0, 5).map((preset) => (
              <a
                key={preset.label}
                href={openYouTubeSearch(preset.query)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-md border border-[var(--border-hairline)] px-3 py-2 text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span className="truncate">{preset.label}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function YouTubeView({
  videos,
  channels,
  source,
  hasApiKey,
  onSearch,
  onAddChannel,
  onRemoveChannel,
}: {
  videos: YouTubeVideo[];
  channels: YouTubeChannelSub[];
  source: string;
  hasApiKey: boolean;
  onSearch: (q: string) => void;
  onAddChannel: (ch: YouTubeChannelSub) => void;
  onRemoveChannel: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [channelError, setChannelError] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (hasApiKey) {
      onSearch(trimmed);
    } else {
      const a = document.createElement('a');
      a.href = openYouTubeSearch(trimmed);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleAddChannel = (e: React.FormEvent) => {
    e.preventDefault();
    const id = newId.trim();
    if (!/^UC[a-zA-Z0-9_-]{20,24}$/.test(id)) {
      setChannelError('Enter a valid YouTube channel ID starting with UC (22–26 characters).');
      return;
    }
    setChannelError('');
    onAddChannel({ id, name: newName.trim() || 'Subscribed Channel', topic: 'Trading & Market' });
    setNewId('');
    setNewName('');
  };

  return (
    <div className="space-y-5">
      <div className="surface-card p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Bangladesh Share-Market &amp; Trading Videos</h2>
            <p className="text-xs text-[var(--text-muted)]">
              {hasApiKey
                ? 'Live YouTube Data API search enabled on server.'
                : 'Quick YouTube trading searches plus live Atom RSS feeds from subscribed channel IDs.'}
            </p>
          </div>
          <span className="font-mono-num text-[11px] text-[var(--text-muted)]">Feed mode: {source}</span>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search DSE, stock analysis, dividend news…"
              className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-slate-950 whitespace-nowrap shrink-0 hover:opacity-90"
          >
            {hasApiKey ? 'Search Videos' : 'Search on YouTube'}
          </button>
        </form>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {BANGLADESH_TRADING_SEARCHES.map((p) => (
            <a
              key={p.label}
              href={openYouTubeSearch(p.query)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span className="truncate">{p.label}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
            </a>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="surface-card p-5 lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Latest Feed Videos</h3>
          {videos.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {videos.map((v) => (
                <a
                  key={v.id}
                  href={safeExternalUrl(v.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] transition-colors hover:border-[var(--accent)]"
                >
                  <div className="relative aspect-video w-full bg-[var(--bg-canvas)]">
                    {v.thumbnail ? (
                      <img
                        src={safeExternalUrl(v.thumbnail)}
                        alt={v.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                        <Play className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <div className="line-clamp-2 text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                      {v.title}
                    </div>
                    <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {v.channelTitle} · {timeAgo(v.publishedAt)}
                    </div>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-[var(--text-muted)]">
              No feed videos loaded yet. Use the Bangladesh trading search shortcuts above, or subscribe to a YouTube channel ID on the right.
            </div>
          )}
        </div>

        <div className="surface-card p-5">
          <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">Channel Subscriptions</h3>
          <form onSubmit={handleAddChannel} className="space-y-2.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Channel name"
              className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
            <input
              type="text"
              value={newId}
              onChange={(e) => setNewId(e.target.value)}
              placeholder="Channel ID (UC…)"
              className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono-num text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
            {channelError && <p className="text-[11px]" style={{ color: 'var(--loss)' }}>{channelError}</p>}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] py-2 text-xs font-semibold text-slate-950 hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" /> Subscribe Channel
            </button>
          </form>

          <div className="mt-4 divide-y divide-[var(--border-hairline)]">
            {channels.map((ch) => (
              <div key={ch.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <div className="min-w-0">
                  <div className="truncate font-medium text-[var(--text-primary)]">{ch.name}</div>
                  <div className="truncate font-mono-num text-[11px] text-[var(--text-muted)]">{ch.id}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveChannel(ch.id)}
                  className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--loss)]"
                  aria-label={`Unsubscribe ${ch.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
