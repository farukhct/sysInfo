import { useMemo, useState } from 'react';
import { ExternalLink, Printer, RefreshCw, Search } from 'lucide-react';
import { MEDIA_DIRECTORY_GROUPS, type DirectoryGroupId } from '../../data/newsDirectory';
import type { NewsCategory, NewsLang, NewsPayload } from '../../types/dashboard';
import { safeExternalUrl, timeAgo } from '../../utils/format';

const CATEGORY_TABS: { id: NewsCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'bangladesh', label: 'Bangladesh' },
  { id: 'legal', label: 'Legal & Judicial' },
  { id: 'international', label: 'Global Affairs' },
  { id: 'market', label: 'Market' },
  { id: 'technology', label: 'Tech' },
];

const LANG_TABS: { id: NewsLang; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'en', label: 'English' },
  { id: 'bn', label: 'বাংলা' },
];

function categoryLabel(cat: NewsCategory): string {
  switch (cat) {
    case 'bangladesh':
      return 'Bangladesh';
    case 'legal':
      return 'Legal & Judicial';
    case 'international':
      return 'Global Affairs';
    case 'market':
      return 'Market';
    case 'technology':
      return 'Tech';
    default:
      return 'All';
  }
}

export function NewsCard({
  news,
  onOpenFull,
  onPrintHeadlines,
}: {
  news: NewsPayload | null;
  onOpenFull?: () => void;
  onPrintHeadlines?: () => void;
}) {
  const [category, setCategory] = useState<NewsCategory>('all');
  const [lang, setLang] = useState<NewsLang>('all');

  const items = useMemo(() => {
    const all = news?.articles || [];
    return all
      .filter((a) => (category === 'all' ? true : a.category === category))
      .filter((a) => (lang === 'all' ? true : a.lang === lang))
      .slice(0, 12);
  }, [news, category, lang]);

  return (
    <div className="surface-card flex h-full flex-col p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
            Daily Leading News
          </h2>
          <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
            {LANG_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setLang(t.id)}
                className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  lang === t.id ? 'bg-[var(--bg-panel)] text-[var(--accent)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onPrintHeadlines && (
            <button
              type="button"
              onClick={onPrintHeadlines}
              className="rounded-md border border-[var(--border-hairline)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent)]"
              title="Print headlines"
              aria-label="Print headlines"
            >
              <Printer className="h-3.5 w-3.5" />
            </button>
          )}
          {onOpenFull && (
            <button
              type="button"
              onClick={onOpenFull}
              className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0"
            >
              All Headlines
            </button>
          )}
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-1">
        {CATEGORY_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setCategory(t.id)}
            className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              category === t.id
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="max-h-72 flex-1 divide-y divide-[var(--border-hairline)] overflow-auto pr-1">
        {items.length > 0 ? (
          items.map((a) => (
            <a
              key={a.id}
              href={safeExternalUrl(a.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2.5 transition-colors hover:text-[var(--accent)]"
            >
              <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                <span className="font-medium text-[var(--text-secondary)]">{a.source}</span>
                <span aria-hidden="true">·</span>
                <span>{categoryLabel(a.category)}</span>
                <span aria-hidden="true">·</span>
                <span>{timeAgo(a.publishedAt)}</span>
                {a.lang === 'bn' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-bengali">বাংলা</span>
                  </>
                )}
              </div>
              <div
                className={`mt-1 text-sm font-medium leading-snug text-[var(--text-primary)] hover:text-[var(--accent)] ${
                  a.lang === 'bn' ? 'font-bengali' : ''
                }`}
              >
                {a.title}
              </div>
            </a>
          ))
        ) : (
          <div className="py-8 text-center text-xs text-[var(--text-muted)]">
            {news ? 'No headlines match this filter.' : 'Fetching RSS news feeds…'}
          </div>
        )}
      </div>
    </div>
  );
}

export function NewsView({
  news,
  onRefresh,
  onPrintHeadlines,
}: {
  news: NewsPayload | null;
  onRefresh: () => void;
  onPrintHeadlines: () => void;
}) {
  const [sectionTab, setSectionTab] = useState<'feed' | 'directory'>('feed');
  const [category, setCategory] = useState<NewsCategory>('all');
  const [lang, setLang] = useState<NewsLang>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  // Media directory filters
  const [dirGroup, setDirGroup] = useState<'all' | DirectoryGroupId>('all');
  const [dirLang, setDirLang] = useState<'all' | 'en' | 'bn'>('all');
  const [dirQuery, setDirQuery] = useState('');

  const sourceStatusMap = useMemo(() => {
    const map = new Map<string, { ok: boolean; count: number }>();
    for (const s of news?.sources || []) {
      map.set(s.name, { ok: s.ok, count: s.count });
    }
    return map;
  }, [news]);

  const activeSources = useMemo(() => {
    const names = new Set(
      (news?.articles || [])
        .filter((a) => (category === 'all' ? true : a.category === category))
        .map((a) => a.source)
    );
    return ['all', ...Array.from(names).sort()];
  }, [news, category]);

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (news?.articles || []).filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (lang !== 'all' && a.lang !== lang) return false;
      if (sourceFilter !== 'all' && a.source !== sourceFilter) return false;
      if (q && !a.title.toLowerCase().includes(q) && !a.summary.toLowerCase().includes(q) && !a.source.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [news, category, lang, sourceFilter, query]);

  const filteredDirectory = useMemo(() => {
    const q = dirQuery.trim().toLowerCase();
    return MEDIA_DIRECTORY_GROUPS.filter((g) => (dirGroup === 'all' ? true : g.id === dirGroup))
      .map((g) => ({
        ...g,
        outlets: g.outlets.filter((o) => {
          if (dirLang === 'en' && (o.lang === 'bn' || (o.lang === 'intl' && !o.langLabel?.toLowerCase().includes('english')))) return false;
          if (dirLang === 'bn' && o.lang !== 'bn' && o.lang !== 'both') return false;
          if (
            q &&
            !o.name.toLowerCase().includes(q) &&
            !o.medium.toLowerCase().includes(q) &&
            !o.summary.toLowerCase().includes(q) &&
            !(o.note || '').toLowerCase().includes(q)
          ) {
            return false;
          }
          return true;
        }),
      }))
      .filter((g) => g.outlets.length > 0);
  }, [dirGroup, dirLang, dirQuery]);

  const totalOutletsCount = useMemo(
    () => MEDIA_DIRECTORY_GROUPS.reduce((sum, g) => sum + g.outlets.length, 0),
    []
  );

  return (
    <div className="space-y-5">
      {/* Headlines Section Switcher */}
      <div className="surface-card no-print flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
            <button
              type="button"
              onClick={() => setSectionTab('feed')}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                sectionTab === 'feed'
                  ? 'bg-[var(--bg-panel)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Live Headlines
            </button>
            <button
              type="button"
              onClick={() => setSectionTab('directory')}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                sectionTab === 'directory'
                  ? 'bg-[var(--bg-panel)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Media Directory ({totalOutletsCount})
            </button>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            {sectionTab === 'feed'
              ? `${news?.sources.filter((s) => s.ok).length ?? 0} of ${news?.sources.length ?? 0} RSS feeds active · ${filteredArticles.length} headlines`
              : 'Bangladesh, Legal/Judicial, Global PR, Print, TV, Radio & E-Paper portals'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-md border border-[var(--border-hairline)] p-2 text-[var(--text-secondary)] hover:text-[var(--accent)]"
            title="Refresh feeds"
            aria-label="Refresh feeds"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onPrintHeadlines}
            className="flex items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-slate-950 whitespace-nowrap shrink-0 hover:opacity-90"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
        </div>
      </div>

      {sectionTab === 'feed' ? (
        <>
          {/* Live Feed Filters */}
          <div className="surface-card no-print flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
                {CATEGORY_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setCategory(t.id);
                      setSourceFilter('all');
                    }}
                    className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                      category === t.id ? 'bg-[var(--bg-panel)] text-[var(--accent)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
                {LANG_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setLang(t.id)}
                    className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                      lang === t.id ? 'bg-[var(--bg-panel)] text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                aria-label="Filter by news source"
              >
                {activeSources.map((s) => (
                  <option key={s} value={s}>
                    {s === 'all' ? 'All Sources' : s}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search headlines…"
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          {/* Article Grid */}
          {filteredArticles.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredArticles.map((a) => (
                <a
                  key={a.id}
                  href={safeExternalUrl(a.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="surface-card flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                      <div className="truncate">
                        <span className="font-medium text-[var(--accent)]">{a.source}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{categoryLabel(a.category)}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{timeAgo(a.publishedAt)}</span>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                    </div>
                    <h3
                      className={`mt-2 text-base font-semibold leading-snug text-[var(--text-primary)] ${
                        a.lang === 'bn' ? 'font-bengali' : ''
                      }`}
                    >
                      {a.title}
                    </h3>
                    {a.summary && (
                      <p
                        className={`mt-2 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)] ${
                          a.lang === 'bn' ? 'font-bengali' : ''
                        }`}
                      >
                        {a.summary}
                      </p>
                    )}
                  </div>
                  <div className="mt-4 text-[11px] text-[var(--text-muted)]">
                    {a.lang === 'bn' ? 'Bangla · ' : 'English · '}
                    {new Date(a.publishedAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="surface-card p-10 text-center text-sm text-[var(--text-muted)]">
              {news
                ? 'No headlines match the selected filters. Try switching categories or explore the Media Directory tab for direct portal links.'
                : 'Loading Bangladesh, Legal/Judicial, Global, Market, and Tech news feeds…'}
            </div>
          )}

          {/* Connected RSS Feed Summary */}
          {news && (
            <div className="surface-card no-print p-4">
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">Connected RSS Feeds</span>
                <button
                  type="button"
                  onClick={() => setSectionTab('directory')}
                  className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0"
                >
                  Open full media directory
                </button>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[var(--text-secondary)]">
                {news.sources.map((s) => (
                  <span key={s.name} className="whitespace-nowrap">
                    {s.name}{' '}
                    <span
                      className="font-mono-num"
                      style={{ color: s.ok ? 'var(--gain)' : 'var(--text-muted)' }}
                    >
                      ({s.ok ? s.count : 'portal only'})
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Media & Source Directory View */
        <div className="space-y-5">
          <div className="surface-card no-print flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDirGroup('all')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                    dirGroup === 'all'
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  All Categories
                </button>
                {MEDIA_DIRECTORY_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setDirGroup(g.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                      dirGroup === g.id
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {g.shortTitle}
                  </button>
                ))}
              </div>

              <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
                {LANG_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDirLang(t.id)}
                    className={`rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                      dirLang === t.id ? 'bg-[var(--bg-panel)] text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {t.label}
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
                placeholder="Search outlets, TV, radio…"
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          {filteredDirectory.map((group) => (
            <section key={group.id} className="surface-card p-5">
              <div className="mb-4 border-b border-[var(--border-hairline)] pb-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">{group.title}</h2>
                  <span className="font-mono-num text-xs text-[var(--text-muted)]">
                    {group.outlets.length} outlets
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{group.description}</p>
              </div>

              <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
                {group.outlets.map((outlet) => {
                  const feedStatus = outlet.rssName ? sourceStatusMap.get(outlet.rssName) : undefined;
                  return (
                    <a
                      key={`${group.id}-${outlet.name}`}
                      href={safeExternalUrl(outlet.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between border-b border-[var(--border-hairline)] pb-3 transition-colors hover:border-[var(--accent)]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                            {outlet.name}
                          </h3>
                          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent)]" />
                        </div>
                        <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                          <span>{outlet.medium}</span>
                          <span aria-hidden="true"> · </span>
                          <span>
                            {outlet.langLabel
                              ? outlet.langLabel
                              : outlet.lang === 'bn'
                                ? 'Bengali'
                                : outlet.lang === 'both'
                                  ? 'English & Bengali'
                                  : outlet.lang === 'intl'
                                    ? 'International'
                                    : 'English'}
                          </span>
                          {feedStatus?.ok && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span style={{ color: 'var(--gain)' }}>RSS live ({feedStatus.count})</span>
                            </>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {outlet.summary}
                        </p>
                      </div>
                      {outlet.note && (
                        <div className="mt-2 text-[11px] font-medium" style={{ color: 'var(--warn)' }}>
                          Print shift: {outlet.note}
                        </div>
                      )}
                    </a>
                  );
                })}
              </div>
            </section>
          ))}

          {filteredDirectory.length === 0 && (
            <div className="surface-card p-10 text-center text-sm text-[var(--text-muted)]">
              No outlets match your search.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
