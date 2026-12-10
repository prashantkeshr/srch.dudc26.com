import { useState, useRef, useCallback, useEffect } from 'react';
import { getFaviconUrl, type Shortcut } from '../../hooks/useHomeSettings';

interface Props {
  shortcuts: Shortcut[];
  align: 'left' | 'center' | 'right';
  perPage: number;
  onAdd: (shortcut: Shortcut) => void;
  onRemove: (id: string) => void;
}

const DHURTA_ICON = '/dhurta-icon.png';

export function AppShortcutGrid({ shortcuts, align, perPage, onAdd, onRemove }: Props) {
  const [currentPage, setCurrentPage] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef({ x: 0, startOffset: 0 });

  const totalPages = Math.max(1, Math.ceil((shortcuts.length + 1) / perPage));

  useEffect(() => {
    if (currentPage >= totalPages) setCurrentPage(Math.max(0, totalPages - 1));
  }, [totalPages, currentPage]);

  const pageShortcuts = shortcuts.slice(currentPage * perPage, (currentPage + 1) * perPage);
  const showAddButton = pageShortcuts.length < perPage || currentPage === totalPages - 1;

  const goTo = useCallback((page: number) => {
    setCurrentPage(Math.max(0, Math.min(page, totalPages - 1)));
    setDragOffset(0);
  }, [totalPages]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (editMode) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, startOffset: 0 };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }, [editMode]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    setDragOffset(dx);
  }, [isDragging]);

  const handlePointerUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = 60;
    if (dragOffset < -threshold && currentPage < totalPages - 1) {
      goTo(currentPage + 1);
    } else if (dragOffset > threshold && currentPage > 0) {
      goTo(currentPage - 1);
    } else {
      setDragOffset(0);
    }
  }, [isDragging, dragOffset, currentPage, totalPages, goTo]);

  const alignClass = align === 'left' ? 'justify-start' : align === 'right' ? 'justify-end' : 'justify-center';

  return (
    <div className={`w-full flex ${alignClass}`}>
      <div className="glass-app-section p-4 pb-3 w-full max-w-md">
        <div
          ref={containerRef}
          className="overflow-hidden touch-pan-y select-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div
            className="grid grid-cols-4 gap-2.5"
            style={{
              transform: isDragging ? `translateX(${dragOffset}px)` : 'translateX(0)',
              transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              opacity: isDragging ? 0.9 : 1,
            }}
          >
            {pageShortcuts.map(sc => (
              <AppGridItem
                key={sc.id}
                shortcut={sc}
                editMode={editMode}
                onRemove={() => onRemove(sc.id)}
              />
            ))}
            {showAddButton && (
              <button
                onClick={() => setShowAddModal(true)}
                className="flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all group"
              >
                <div className="w-11 h-11 rounded-2xl border-2 border-dashed border-[var(--border-primary)] flex items-center justify-center group-hover:border-[var(--color-blue-500)] transition-colors">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-[var(--text-tertiary)] group-hover:text-[var(--color-blue-500)]">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </div>
                <span className="text-[9px] font-medium text-[var(--text-tertiary)]">Add</span>
              </button>
            )}
          </div>
        </div>

        {/* Page dots + edit toggle */}
        <div className="flex items-center justify-center gap-3 mt-2.5 pt-1">
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  className={`rounded-full transition-all duration-300 ${
                    i === currentPage
                      ? 'w-5 h-1.5 bg-[var(--color-blue-500)]'
                      : 'w-1.5 h-1.5 bg-[var(--text-tertiary)] opacity-40 hover:opacity-70'
                  }`}
                />
              ))}
            </div>
          )}
          {shortcuts.length > 0 && (
            <button
              onClick={() => setEditMode(!editMode)}
              className="text-[9px] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
            >
              {editMode ? 'Done' : 'Edit'}
            </button>
          )}
        </div>

        {showAddModal && (
          <AddAppModal
            onAdd={(sc) => { onAdd(sc); setShowAddModal(false); }}
            onClose={() => setShowAddModal(false)}
          />
        )}
      </div>
    </div>
  );
}

function AppGridItem({ shortcut, editMode, onRemove }: { shortcut: Shortcut; editMode: boolean; onRemove: () => void }) {
  const [iconFailed, setIconFailed] = useState(false);
  const faviconUrl = shortcut.icon || getFaviconUrl(shortcut.url, 64);

  return (
    <a
      href={editMode ? undefined : shortcut.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={editMode ? (e) => e.preventDefault() : undefined}
      className="group relative flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-white/5 transition-all"
    >
      {editMode && (
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRemove(); }}
          className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] font-bold z-10 shadow-sm hover:bg-red-600 transition-colors animate-wiggle"
        >
          &times;
        </button>
      )}
      <div className="w-11 h-11 rounded-2xl bg-[var(--bg-tertiary)] flex items-center justify-center overflow-hidden shadow-sm group-hover:shadow-md transition-shadow">
        {iconFailed ? (
          <img src={DHURTA_ICON} alt="" className="w-7 h-7 object-contain" />
        ) : (
          <img
            src={faviconUrl}
            alt=""
            className="w-7 h-7 rounded-lg object-contain"
            onError={() => setIconFailed(true)}
          />
        )}
      </div>
      <span className="text-[9px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] truncate max-w-full text-center leading-tight">
        {shortcut.name}
      </span>
    </a>
  );
}

function AddAppModal({ onAdd, onClose }: { onAdd: (sc: Shortcut) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');

  const handleAdd = () => {
    if (!name.trim() || !url.trim()) return;
    const fullUrl = url.startsWith('http') ? url : `https://${url}`;
    onAdd({
      id: `ag-${Date.now()}`,
      name: name.trim(),
      url: fullUrl,
      icon: getFaviconUrl(fullUrl, 64),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-80 p-5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] shadow-[var(--shadow-lg)]" onClick={e => e.stopPropagation()}>
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 font-display">Add App</h3>
        <div className="space-y-3">
          <input
            type="text" value={name} onChange={e => setName(e.target.value)}
            placeholder="App name" autoFocus
            className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)] placeholder:text-[var(--text-tertiary)]"
          />
          <input
            type="text" value={url} onChange={e => setUrl(e.target.value)}
            placeholder="URL (e.g. example.com)"
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)] placeholder:text-[var(--text-tertiary)]"
          />
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={onClose} className="flex-1 py-2 rounded-lg text-sm font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors">Cancel</button>
          <button onClick={handleAdd} className="flex-1 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] text-white hover:opacity-90 transition-opacity">Add</button>
        </div>
      </div>
    </div>
  );
}
