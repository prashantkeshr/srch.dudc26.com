import { useState, useRef, useEffect } from 'react';
import { SEARCH_ENGINES, getEngineById, type SearchEngine } from '../../data/searchEngines';

interface Props {
  selectedId: string;
  onChange: (id: string) => void;
  size?: 'sm' | 'md';
}

export function SearchEngineSelector({ selectedId, onChange, size = 'md' }: Props) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState({ up: false, maxH: 416 });
  const ref = useRef<HTMLDivElement>(null);
  const engine = getEngineById(selectedId);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler as unknown as EventListener);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler as unknown as EventListener);
    };
  }, []);

  const toggleOpen = () => {
    if (!open && ref.current) {
      const r = ref.current.getBoundingClientRect();
      const below = window.innerHeight - r.bottom - 88;
      const above = r.top - 16;
      const up = below < 280 && above > below;
      setPlacement({ up, maxH: Math.max(160, Math.min(416, (up ? above : below) - 8)) });
    }
    setOpen(!open);
  };

  const currentIndex = SEARCH_ENGINES.findIndex(e => e.id === selectedId);

  const cycleEngine = (dir: -1 | 1) => {
    const next = (currentIndex + dir + SEARCH_ENGINES.length) % SEARCH_ENGINES.length;
    onChange(SEARCH_ENGINES[next].id);
  };

  const iconSize = size === 'sm' ? 'w-5 h-5' : 'w-7 h-7';
  const arrowSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <div ref={ref} className="relative flex items-center gap-0.5">
      <button
        type="button"
        onClick={() => cycleEngine(-1)}
        className={`${arrowSize} flex items-center justify-center rounded-md text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors`}
        title="Previous engine"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M6.5 2L3.5 5L6.5 8" />
        </svg>
      </button>

      <button
        type="button"
        onClick={toggleOpen}
        className={`${iconSize} rounded-lg flex items-center justify-center transition-all hover:scale-110`}
        style={{ backgroundColor: engine.bgColor }}
        title={`Search with ${engine.name} — click to change`}
      >
        <span
          className="w-4 h-4 block"
          style={{ color: engine.color }}
          dangerouslySetInnerHTML={{ __html: engine.icon }}
        />
      </button>

      <button
        type="button"
        onClick={() => cycleEngine(1)}
        className={`${arrowSize} flex items-center justify-center rounded-md text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors`}
        title="Next engine"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M3.5 2L6.5 5L3.5 8" />
        </svg>
      </button>

      {open && (
        <div style={{ maxHeight: placement.maxH }} className={`absolute ${placement.up ? 'bottom-full mb-2' : 'top-full mt-2'} left-0 py-2 w-56 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] shadow-[var(--shadow-lg)] z-50 backdrop-blur-xl`}>
          {([['engines', 'Search Engines'], ['sites', 'Search a Site']] as const).map(([group, title]) => (
            <div key={group}>
              <p className="px-3 pt-1 pb-1.5 text-[10px] font-medium text-[var(--text-tertiary)] uppercase tracking-wider">{title}</p>
              {SEARCH_ENGINES.filter((eng) => (eng.group ?? 'engines') === group).map((eng) => (
                <EngineOption
                  key={eng.id}
                  engine={eng}
                  selected={eng.id === selectedId}
                  onSelect={() => { onChange(eng.id); setOpen(false); }}
                />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EngineOption({ engine, selected, onSelect }: { engine: SearchEngine; selected: boolean; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors ${
        selected
          ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
      }`}
    >
      <span
        className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
        style={{ backgroundColor: engine.bgColor }}
      >
        <span className="w-3.5 h-3.5 block" style={{ color: engine.color }} dangerouslySetInnerHTML={{ __html: engine.icon }} />
      </span>
      <span className="flex-1 font-medium">{engine.name}</span>
      {selected && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-[var(--color-blue-600)]">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </button>
  );
}
