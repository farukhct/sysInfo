import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Play, Plus, Search, Trash2, Tv } from 'lucide-react';
import {
  LIVE_FEED_MONITORING_TIPS,
  VIDEO_CATEGORIES,
  type VideoCategoryId,
} from '../../data/videoDirectory';
import type { YouTubeChannelSub, YouTubeVideo } from '../../types/dashboard';
import { safeExternalUrl, timeAgo } from '../../utils/format';

function openYouTubeSearch(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

// Strictly validate and extract an 11-character YouTube video ID
function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.endsWith('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => p === 'embed' || p === 'live' || p === 'shorts');
      if (markerIdx !== -1 && parts[markerIdx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[markerIdx + 1])) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    return null;
  }
  return null;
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
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Trending Videos</h2>
        {onOpenFull && (
          <button
            type="button"
            onClick={onOpenFull}
            className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0"
          >
            Watch Hub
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
            {VIDEO_CATEGORIES.slice(0, 5).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={onOpenFull}
                className="flex w-full items-center justify-between gap-2 rounded-md border border-[var(--border-hairline)] px-3 py-2 text-left text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span className="truncate">{cat.shortTitle}</span>
                <Play className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              </button>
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
  const [activeTab, setActiveTab] = useState<'feeds' | 'directory'>('feeds');
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [embedError, setEmbedError] = useState('');

  const [query, setQuery] = useState('');
  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [channelError, setChannelError] = useState('');

  // Directory filters
  const [dirCategory, setDirCategory] = useState<'all' | VideoCategoryId>('all');
  const [dirRegion, setDirRegion] = useState<'all' | 'Bangladesh' | 'Global'>('all');
  const [dirQuery, setDirQuery] = useState('');

  // Auto-select first video in the watch screen when feed arrives
  useEffect(() => {
    if (!selectedVideo && videos.length > 0) {
      setSelectedVideo(videos[0]);
    }
  }, [videos, selectedVideo]);

  const handleLoadUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const vidId = extractYouTubeVideoId(customUrlInput);
    if (!vidId) {
      setEmbedError('Paste a valid YouTube video URL (youtube.com/watch?v=..., youtu.be/..., or /live/...) or 11-character video ID.');
      return;
    }
    setEmbedError('');
    setSelectedVideo({
      id: vidId,
      title: `YouTube Video (${vidId})`,
      channelTitle: 'Direct Stream / Video',
      channelId: '',
      publishedAt: new Date().toISOString(),
      url: `https://www.youtube.com/watch?v=${vidId}`,
      thumbnail: `https://i.ytimg.com/vi/${vidId}/mqdefault.jpg`,
    });
    setCustomUrlInput('');
  };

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
    onAddChannel({ id, name: newName.trim() || 'Subscribed Channel', topic: 'Trending' });
    setNewId('');
    setNewName('');
  };

  const subscribedIds = useMemo(() => new Set(channels.map((c) => c.id)), [channels]);

  const filteredCategories = useMemo(() => {
    const q = dirQuery.trim().toLowerCase();
    return VIDEO_CATEGORIES.filter((c) => (dirCategory === 'all' ? true : c.id === dirCategory))
      .map((c) => ({
        ...c,
        sources: c.sources.filter((s) => {
          if (dirRegion !== 'all' && s.region !== dirRegion) return false;
          if (
            q &&
            !s.name.toLowerCase().includes(q) &&
            !s.desks.toLowerCase().includes(q) &&
            !(s.groupLabel || '').toLowerCase().includes(q)
          ) {
            return false;
          }
          return true;
        }),
      }))
      .filter((c) => c.sources.length > 0);
  }, [dirCategory, dirRegion, dirQuery]);

  const totalSources = useMemo(
    () => VIDEO_CATEGORIES.reduce((sum, c) => sum + c.sources.length, 0),
    []
  );

  const validEmbedId =
    selectedVideo && /^[a-zA-Z0-9_-]{11}$/.test(selectedVideo.id) ? selectedVideo.id : null;

  return (
    <div className="space-y-5">
      {/* Watch Screen (Theater Player) */}
      <section className="surface-card overflow-hidden p-5">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Trending Videos — Watch Screen</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Watch any video from the trending feed inline, or paste a YouTube video/live link to load it here.
            </p>
          </div>
          <form onSubmit={handleLoadUrl} className="flex w-full items-center gap-2 lg:w-auto">
            <input
              type="text"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              placeholder="Paste YouTube URL or video ID…"
              className="min-w-0 flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none lg:w-72"
            />
            <button
              type="submit"
              className="rounded-md bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-slate-950 whitespace-nowrap shrink-0 hover:opacity-90"
            >
              Load Player
            </button>
          </form>
        </div>
        {embedError && (
          <p className="mb-3 text-xs" style={{ color: 'var(--loss)' }}>
            {embedError}
          </p>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Player Frame */}
          <div className="lg:col-span-2">
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-black">
              {validEmbedId ? (
                <iframe
                  key={validEmbedId}
                  src={`https://www.youtube-nocookie.com/embed/${validEmbedId}?rel=0&modestbranding=1`}
                  title={selectedVideo?.title || 'Trending Video Player'}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-slate-300">
                  <Tv className="h-10 w-10 text-slate-500" />
                  <div className="text-sm font-medium">Select a video from the feed below or paste a YouTube link</div>
                  <div className="text-xs text-slate-400">
                    If a broadcast stream is region-locked, open the broadcaster&apos;s direct web player link.
                  </div>
                </div>
              )}
            </div>
            {selectedVideo && (
              <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{selectedVideo.title}</h3>
                  <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {selectedVideo.channelTitle} · {timeAgo(selectedVideo.publishedAt)}
                  </div>
                </div>
                <a
                  href={safeExternalUrl(selectedVideo.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap shrink-0"
                >
                  Open on YouTube <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>

          {/* Up Next Queue */}
          <div className="flex max-h-[380px] flex-col rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
            <div className="mb-2 flex items-baseline justify-between px-1">
              <span className="text-xs font-semibold text-[var(--text-primary)]">Up Next Feed</span>
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">{videos.length} videos</span>
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
              {videos.length > 0 ? (
                videos.slice(0, 12).map((v) => {
                  const active = selectedVideo?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVideo(v)}
                      className={`flex w-full items-start gap-2.5 rounded-md p-2 text-left transition-colors ${
                        active
                          ? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
                          : 'hover:bg-[var(--bg-panel)]'
                      }`}
                    >
                      <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded bg-[var(--bg-canvas)]">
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
                        <div className="line-clamp-2 text-xs font-medium leading-snug text-[var(--text-primary)]">
                          {v.title}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                          {v.channelTitle} · {timeAgo(v.publishedAt)}
                        </div>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                  Loading channel feeds…
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section Switcher & Search */}
      <div className="surface-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('feeds')}
              className={`rounded px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                activeTab === 'feeds'
                  ? 'bg-[var(--bg-panel)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Trending Feeds ({videos.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('directory')}
              className={`rounded px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                activeTab === 'directory'
                  ? 'bg-[var(--bg-panel)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Source Directory ({totalSources})
            </button>
          </div>
          <span className="font-mono-num text-[11px] text-[var(--text-muted)]">Feed mode: {source}</span>
        </div>

        <form onSubmit={handleSearch} className="flex flex-1 items-center gap-2 lg:max-w-md">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search live news, AI, education, vlogs…"
              className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-slate-950 whitespace-nowrap shrink-0 hover:opacity-90"
          >
            {hasApiKey ? 'Search' : 'Search YouTube'}
          </button>
        </form>
      </div>

      {activeTab === 'feeds' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Feed Videos Grid */}
          <div className="surface-card p-5 lg:col-span-2">
            <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">
              Latest Videos from Subscribed Channels
            </h3>
            {videos.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {videos.map((v) => {
                  const isPlaying = selectedVideo?.id === v.id;
                  return (
                    <div
                      key={v.id}
                      className={`group overflow-hidden rounded-lg border bg-[var(--bg-subtle)] transition-colors ${
                        isPlaying ? 'border-[var(--accent)]' : 'border-[var(--border-hairline)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVideo(v);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="block w-full text-left"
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
                          <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                            <span className="truncate">{v.channelTitle} · {timeAgo(v.publishedAt)}</span>
                            <span className="font-medium text-[var(--accent)] whitespace-nowrap ml-2">
                              {isPlaying ? 'Playing' : 'Watch'}
                            </span>
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-10 text-center text-xs text-[var(--text-muted)]">
                No feed videos loaded yet. Subscribe to channels from the Source Directory tab or add a YouTube channel ID on the right.
              </div>
            )}
          </div>

          {/* Subscriptions Manager */}
          <div className="space-y-5">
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
                      <div className="truncate text-[11px] text-[var(--text-muted)]">
                        {ch.topic} · <span className="font-mono-num">{ch.id}</span>
                      </div>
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

            <div className="surface-card p-5">
              <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">Tips for Monitoring Live Feeds</h3>
              <div className="space-y-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {LIVE_FEED_MONITORING_TIPS.map((tip) => (
                  <div key={tip.title}>
                    <div className="font-semibold text-[var(--text-primary)]">{tip.title}</div>
                    <p className="mt-0.5">{tip.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Categorized Source Directory */
        <div className="space-y-5">
          <div className="surface-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDirCategory('all')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                    dirCategory === 'all'
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  All Categories
                </button>
                {VIDEO_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setDirCategory(c.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                      dirCategory === c.id
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {c.shortTitle}
                  </button>
                ))}
              </div>

              <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
                {(['all', 'Bangladesh', 'Global'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setDirRegion(r)}
                    className={`rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                      dirRegion === r ? 'bg-[var(--bg-panel)] text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {r === 'all' ? 'All Regions' : r}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={dirQuery}
                onChange={(e) => setDirQuery(e.target.value)}
                placeholder="Filter channels & desks…"
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          {filteredCategories.map((cat) => (
            <section key={cat.id} className="surface-card p-5">
              <div className="mb-4 border-b border-[var(--border-hairline)] pb-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">{cat.title}</h3>
                  <span className="font-mono-num text-xs text-[var(--text-muted)]">{cat.sources.length} sources</span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{cat.description}</p>
              </div>

              <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
                {cat.sources.map((s) => {
                  const isSubscribed = s.channelId ? subscribedIds.has(s.channelId) : false;
                  return (
                    <div
                      key={`${cat.id}-${s.name}`}
                      className="flex flex-col justify-between border-b border-[var(--border-hairline)] pb-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-semibold text-[var(--text-primary)]">{s.name}</h4>
                          {s.note && (
                            <span className="shrink-0 font-mono-num text-[11px] font-medium text-[var(--accent)]">
                              {s.note}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                          <span>{s.region}</span>
                          {s.groupLabel && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span>{s.groupLabel}</span>
                            </>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{s.desks}</p>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                        <a
                          href={safeExternalUrl(s.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
                        >
                          Open Stream / Channel <ExternalLink className="h-3 w-3" />
                        </a>
                        {s.channelId && (
                          <button
                            type="button"
                            onClick={() => {
                              if (!isSubscribed && s.channelId) {
                                onAddChannel({ id: s.channelId, name: s.name, topic: cat.shortTitle });
                              } else if (isSubscribed && s.channelId) {
                                onRemoveChannel(s.channelId);
                              }
                            }}
                            className="text-[var(--text-secondary)] hover:text-[var(--accent)] whitespace-nowrap"
                          >
                            {isSubscribed ? 'Subscribed ✓' : '+ Add to Feed'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Monitoring Tips */}
          <section className="surface-card p-5">
            <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">Tips for Monitoring Live Feeds</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {LIVE_FEED_MONITORING_TIPS.map((tip) => (
                <div key={tip.title} className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  <div className="font-semibold text-[var(--text-primary)]">{tip.title}</div>
                  <p className="mt-1">{tip.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
