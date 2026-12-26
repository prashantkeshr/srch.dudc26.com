import { useState } from 'react';
import { getFaviconUrl, safeIcon, type Shortcut } from '../../hooks/useHomeSettings';

interface Props {
  shortcuts: Shortcut[];
  onAdd: (shortcut: Shortcut) => void;
  onRemove: (id: string) => void;
  maxShortcuts?: number;
  style?: 'grid' | 'compact';
}

export function ShortcutsGrid({ shortcuts, onAdd, onRemove, maxShortcuts = 8, style = 'grid' }: Props) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const handleAdd = () => {
    if (!newName.trim() || !newUrl.trim()) return;
    const url = newUrl.startsWith('http') ? newUrl : `https://${newUrl}`;
    onAdd({
      id: `sc-${Date.now()}`,
      name: newName.trim(),
      url,
      icon: getFaviconUrl(url),
    });
    setNewName('');
    setNewUrl('');
    setShowAddModal(false);
  };

  if (style === 'compact') {
    return (
      <div className="flex flex-wrap justify-center gap-2">
        {shortcuts.map(sc => (
          <a
            key={sc.id}
            href={sc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex items-center gap-2 px-3 py-1.5 rounded-lg glass-card hover:bg-white/15 transition-all"
          >
            <ShortcutIcon shortcut={sc} size={16} />
            <span className="text-xs text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">{sc.name}</span>
            {editMode && (
              <button onClick={(e) => { e.preventDefault(); onRemove(sc.id); }} className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[8px]">x</button>
            )}
          </a>
        ))}
        {shortcuts.length < maxShortcuts && (
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass-card text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-all">
            <span className="text-sm">+</span> Add
          </button>
        )}
        {showAddModal && <AddModal name={newName} url={newUrl} onNameChange={setNewName} onUrlChange={setNewUrl} onAdd={handleAdd} onClose={() => setShowAddModal(false)} />}
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="grid grid-cols-5 gap-3 short:gap-2">
        {shortcuts.slice(0, maxShortcuts).map(sc => (
          <a
            key={sc.id}
            href={sc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col items-center gap-2 p-2.5 rounded-2xl shortcut-tile transition-all duration-200"
          >
            {editMode && (
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRemove(sc.id); }}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-xs font-bold reveal-on-hover transition-opacity z-10"
              >x</button>
            )}
            <div className="w-12 h-12 rounded-2xl bg-[var(--bg-tertiary)]/40 backdrop-blur-sm flex items-center justify-center overflow-hidden shadow-sm">
              <ShortcutIcon shortcut={sc} size={28} />
            </div>
            <span className="text-[10px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] truncate max-w-full text-center leading-tight">{sc.name}</span>
          </a>
        ))}

        {shortcuts.length < maxShortcuts && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex flex-col items-center gap-2 p-2.5 rounded-2xl shortcut-tile transition-all duration-200 group"
          >
            <div className="w-12 h-12 rounded-2xl border-2 border-dashed border-[var(--border-primary)] flex items-center justify-center group-hover:border-[var(--color-blue-500)] transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-[var(--text-tertiary)] group-hover:text-[var(--color-blue-500)]">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </div>
            <span className="text-[10px] font-medium text-[var(--text-tertiary)]">Add</span>
          </button>
        )}
      </div>

      {editMode && (
        <div className="flex justify-center mt-3">
          <button onClick={() => setEditMode(false)} className="text-xs text-[var(--color-blue-600)] hover:underline">Done editing</button>
        </div>
      )}

      {!editMode && shortcuts.length > 0 && (
        <div className="flex justify-center mt-3">
          <button onClick={() => setEditMode(true)} className="text-[10px] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors">Edit shortcuts</button>
        </div>
      )}

      {showAddModal && <AddModal name={newName} url={newUrl} onNameChange={setNewName} onUrlChange={setNewUrl} onAdd={handleAdd} onClose={() => setShowAddModal(false)} />}
    </div>
  );
}

function ShortcutIcon({ shortcut, size }: { shortcut: Shortcut; size: number }) {
  const [failed, setFailed] = useState(false);
  const faviconUrl = safeIcon(shortcut.icon) || getFaviconUrl(shortcut.url, size * 2);
  const letter = shortcut.name.charAt(0).toUpperCase();

  if (failed || !faviconUrl) {
    return (
      <div className="w-full h-full flex items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-blue-600)] to-[var(--color-cyan-500)]">
        <span className="text-white font-bold" style={{ fontSize: size * 0.45 }}>{letter}</span>
      </div>
    );
  }

  return <img src={faviconUrl} alt="" width={size} height={size} className="rounded-lg" onError={() => setFailed(true)} />;
}

function AddModal({ name, url, onNameChange, onUrlChange, onAdd, onClose }: {
  name: string; url: string; onNameChange: (v: string) => void; onUrlChange: (v: string) => void; onAdd: () => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-80 p-5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] shadow-[var(--shadow-lg)]" onClick={e => e.stopPropagation()}>
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 font-display">Add Shortcut</h3>
        <div className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={e => onNameChange(e.target.value)}
            placeholder="Name"
            autoFocus
            className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)] placeholder:text-[var(--text-tertiary)]"
          />
          <input
            type="text"
            value={url}
            onChange={e => onUrlChange(e.target.value)}
            placeholder="URL (e.g. example.com)"
            onKeyDown={e => e.key === 'Enter' && onAdd()}
            className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)] placeholder:text-[var(--text-tertiary)]"
          />
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={onClose} className="flex-1 py-2 rounded-lg text-sm font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors">Cancel</button>
          <button onClick={onAdd} className="flex-1 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] text-white hover:opacity-90 transition-opacity">Add</button>
        </div>
      </div>
    </div>
  );
}
