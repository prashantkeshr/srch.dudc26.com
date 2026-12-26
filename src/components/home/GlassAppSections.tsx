import { useState, useRef, useCallback, useEffect } from 'react';
import { getFaviconUrl, safeIcon, type Shortcut } from '../../hooks/useHomeSettings';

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

  const slotsForApps = perPage - 2;
  const totalPages = Math.max(1, Math.ceil(shortcuts.length / slotsForApps));

  useEffect(() => {
    if (currentPage >= totalPages) setCurrentPage(Math.max(0, totalPages - 1));
  }, [totalPages, currentPage]);

  const pageShortcuts = shortcuts.slice(currentPage * slotsForApps, (currentPage + 1) * slotsForApps);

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
      <div className="glass-app-section p-3 pb-2.5 sm:p-4 sm:pb-3 short:p-2.5 short:pb-2 w-full max-w-md">
        <div
          ref={containerRef}
          className="overflow-hidden touch-pan-y select-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div
            className="grid grid-cols-4 gap-1 sm:gap-2.5"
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
            {/* Add button */}
            <button
              onClick={() => setShowAddModal(true)}
              className="flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all group"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 short:w-11 short:h-11 rounded-2xl bg-[var(--bg-tertiary)]/40 backdrop-blur-sm flex items-center justify-center shadow-sm group-hover:shadow-md transition-all group-hover:bg-[var(--bg-secondary)]/50">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-[var(--text-secondary)] group-hover:text-[var(--color-blue-500)] transition-colors">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </div>
              <span className="text-[10px] font-medium text-[var(--text-secondary)]">Add</span>
            </button>
            {/* Edit button */}
            <button
              onClick={() => setEditMode(!editMode)}
              className="flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all group"
            >
              <div className={`w-12 h-12 sm:w-14 sm:h-14 short:w-11 short:h-11 rounded-2xl flex items-center justify-center shadow-sm transition-all backdrop-blur-sm ${
                editMode
                  ? 'bg-[var(--color-blue-500)]/20 shadow-md'
                  : 'bg-[var(--bg-tertiary)]/40 group-hover:shadow-md group-hover:bg-[var(--bg-secondary)]/50'
              }`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-colors ${
                  editMode
                    ? 'text-[var(--color-blue-500)]'
                    : 'text-[var(--text-secondary)] group-hover:text-[var(--color-blue-500)]'
                }`}>
                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  <path d="m15 5 4 4" />
                </svg>
              </div>
              <span className={`text-[10px] font-medium ${
                editMode ? 'text-[var(--color-blue-500)]' : 'text-[var(--text-secondary)]'
              }`}>{editMode ? 'Done' : 'Edit'}</span>
            </button>
          </div>
        </div>

        {/* Page dots */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-2.5 pt-1">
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
  const faviconUrl = safeIcon(shortcut.icon) || getFaviconUrl(shortcut.url, 64);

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
      <div className="w-12 h-12 sm:w-14 sm:h-14 short:w-11 short:h-11 rounded-2xl bg-[var(--bg-tertiary)]/40 backdrop-blur-sm flex items-center justify-center overflow-hidden shadow-sm group-hover:shadow-md transition-shadow">
        {iconFailed ? (
          <img src={DHURTA_ICON} alt="" className="w-9 h-9 object-contain" />
        ) : (
          <img
            src={faviconUrl}
            alt=""
            className="w-9 h-9 rounded-lg object-contain"
            onError={() => setIconFailed(true)}
          />
        )}
      </div>
      <span className="text-[10px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] truncate max-w-full text-center leading-tight">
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
