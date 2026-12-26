import { useState, useRef, useEffect } from 'react';
import { getFaviconUrl, safeIcon, type Shortcut } from '../../hooks/useHomeSettings';

interface Props {
  shortcuts: Shortcut[];
  onAdd: (shortcut: Shortcut) => void;
  onRemove: (id: string) => void;
}

export function AppDrawer({ shortcuts, onAdd, onRemove }: Props) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setAdding(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleAdd = () => {
    if (!name.trim() || !url.trim()) return;
    const fullUrl = url.startsWith('http') ? url : `https://${url}`;
    onAdd({ id: `dr-${Date.now()}`, name: name.trim(), url: fullUrl, icon: getFaviconUrl(fullUrl) });
    setName('');
    setUrl('');
    setAdding(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-xl text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-all"
        title="Quick links"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <rect x="3" y="3" width="7" height="7" rx="2" />
          <rect x="14" y="3" width="7" height="7" rx="2" />
          <rect x="3" y="14" width="7" height="7" rx="2" />
          <rect x="14" y="14" width="7" height="7" rx="2" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-2 w-64 p-3 rounded-2xl glass-panel border border-[var(--border-primary)] shadow-[var(--shadow-lg)] z-50">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-[var(--text-primary)]">Quick Links</p>
            <button
              onClick={() => setAdding(!adding)}
              className="text-[10px] text-[var(--color-blue-600)] hover:underline"
            >
              {adding ? 'Cancel' : '+ Add'}
            </button>
          </div>

          {adding && (
            <div className="mb-3 space-y-2">
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Name"
                autoFocus
                className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
              />
              <input
                type="text"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="URL"
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
                className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
              />
              <button onClick={handleAdd} className="w-full py-1.5 rounded-lg text-xs font-medium bg-[var(--color-blue-600)] text-white hover:opacity-90 transition-opacity">Add</button>
            </div>
          )}

          {shortcuts.length === 0 && !adding && (
            <p className="text-xs text-[var(--text-tertiary)] text-center py-4">No quick links yet. Click + Add to create one.</p>
          )}

          <div className="space-y-0.5 max-h-64 overflow-y-auto">
            {shortcuts.map(sc => (
              <a
                key={sc.id}
                href={sc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <DrawerIcon shortcut={sc} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[var(--text-primary)] truncate">{sc.name}</p>
                  <p className="text-[10px] text-[var(--text-tertiary)] truncate">{new URL(sc.url).hostname}</p>
                </div>
                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRemove(sc.id); }}
                  className="reveal-on-hover p-1 rounded hover:bg-[var(--bg-tertiary)] transition-all text-[var(--text-tertiary)]"
                  title="Remove"
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DrawerIcon({ shortcut }: { shortcut: Shortcut }) {
  const [failed, setFailed] = useState(false);
  const faviconUrl = safeIcon(shortcut.icon) || getFaviconUrl(shortcut.url, 32);
  const letter = shortcut.name.charAt(0).toUpperCase();

  if (failed || !faviconUrl) {
    return (
      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--color-blue-600)] to-[var(--color-cyan-500)] flex items-center justify-center shrink-0">
        <span className="text-white font-bold text-xs">{letter}</span>
      </div>
    );
  }

  return (
    <div className="w-7 h-7 rounded-lg bg-[var(--bg-secondary)] flex items-center justify-center shrink-0 overflow-hidden">
      <img src={faviconUrl} alt="" width={20} height={20} className="rounded" onError={() => setFailed(true)} />
    </div>
  );
}
