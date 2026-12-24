import { useState } from 'react';
import { ChevronDown, ChevronRight, Save, Trash2 } from 'lucide-react';
import type { QuickNote } from '../../types/dashboard';
import { timeAgo } from '../../utils/format';

interface NotesProps {
  notes: QuickNote[];
  onSaveNote: (title: string, body: string) => void;
  onDeleteNote: (id: string) => void;
}

export function NotesCard({ notes, onSaveNote, onDeleteNote }: NotesProps) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSaveNote(title.trim().slice(0, 140), body.trim().slice(0, 5000));
    setTitle('');
    setBody('');
  };

  return (
    <div className="surface-card flex h-full flex-col p-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">Quick Notes</h2>
        <span className="font-mono-num text-[11px] text-[var(--text-muted)]">{notes.length} saved</span>
      </div>

      <form onSubmit={handleSave} className="mb-3 space-y-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title"
          className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
        <textarea
          rows={2}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a market memo or task…"
          className="w-full resize-none rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] py-1.5 text-xs font-semibold text-slate-950 hover:opacity-90"
        >
          <Save className="h-3.5 w-3.5" /> Save Note
        </button>
      </form>

      <div className="max-h-40 flex-1 divide-y divide-[var(--border-hairline)] overflow-auto">
        {notes.map((n) => {
          const open = expandedId === n.id;
          return (
            <div key={n.id} className="py-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedId(open ? null : n.id)}
                  className="flex min-w-0 flex-1 items-center gap-1.5 text-left font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
                >
                  {open ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
                  <span className="truncate">{n.title}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteNote(n.id)}
                  className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--loss)]"
                  title="Delete note"
                  aria-label={`Delete ${n.title}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
              {open && (
                <div className="mt-1.5 pl-5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  <p className="whitespace-pre-wrap">{n.body || '(No details)'}</p>
                  <div className="mt-1 text-[10px] text-[var(--text-muted)]">Updated {timeAgo(n.updatedAt)}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function NotesView({ notes, onSaveNote, onDeleteNote }: NotesProps) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSaveNote(title.trim().slice(0, 140), body.trim().slice(0, 10000));
    setTitle('');
    setBody('');
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div className="surface-card p-5">
        <h2 className="mb-3 text-base font-semibold text-[var(--text-primary)]">New Operational Note</h2>
        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. DSE Watchlist Review)"
            className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          <textarea
            rows={8}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Capture trade thesis, system alerts, or daily reminders…"
            className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] py-2 text-xs font-semibold text-slate-950 hover:opacity-90"
          >
            <Save className="h-4 w-4" /> Save Note
          </button>
        </form>
      </div>

      <div className="space-y-4 lg:col-span-2">
        {notes.length > 0 ? (
          notes.map((n) => (
            <div key={n.id} className="surface-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">{n.title}</h3>
                  <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    Saved {new Date(n.updatedAt).toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteNote(n.id)}
                  className="rounded-md border border-[var(--border-hairline)] p-1.5 text-[var(--text-muted)] hover:text-[var(--loss)]"
                  title="Delete note"
                  aria-label={`Delete ${n.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                {n.body || '(Empty note)'}
              </p>
            </div>
          ))
        ) : (
          <div className="surface-card p-10 text-center text-sm text-[var(--text-muted)]">
            No saved notes yet. Create one using the form.
          </div>
        )}
      </div>
    </div>
  );
}
