import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchBar } from '../components/search/SearchBar';
import { MoonIcon, SunIcon, SettingsIcon, SearchIcon, XIcon } from '../components/common/Icons';
import { useTheme } from '../hooks/useTheme';
import { usePageTitle } from '../hooks/usePageTitle';
import { getHistory, removeHistoryEntry, type HistoryEntry } from '../cache/searchHistory';

export function HomePage() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  usePageTitle();

  const loadHistory = useCallback(() => {
    getHistory(8).then(setHistory).catch(() => {});
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const handleSearch = (query: string) => {
    navigate(`/search?q=${encodeURIComponent(query)}&cat=all`);
  };

  const handleRemoveHistory = (query: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeHistoryEntry(query).then(loadHistory).catch(() => {});
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)]">
      <header className="relative z-10 flex justify-end items-center gap-1 p-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
        >
          {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
        </button>
        <button
          onClick={() => navigate('/settings')}
          className="p-2 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
        >
          <SettingsIcon size={18} />
        </button>
      </header>

      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--color-blue-600)] focus:text-white focus:rounded-lg">
        Skip to main content
      </a>

      <main id="main-content" className="flex-1 flex flex-col items-center justify-center px-4 -mt-20">
        <div className="w-full max-w-2xl text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--color-blue-600)] to-[var(--color-cyan-500)] flex items-center justify-center shadow-[var(--shadow-md)]">
              <span className="text-white font-bold text-2xl">D</span>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold mb-2">
            <span className="bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] bg-clip-text text-transparent">
              Dhurta Search
            </span>
          </h1>

          <p className="text-sm text-[var(--text-tertiary)] mb-10 tracking-wide">
            Your Search. Your Device. Your Control.
          </p>

          <SearchBar onSearch={handleSearch} variant="hero" autoFocus />

          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {['Wikipedia', 'Images', 'Videos', 'News', 'AI Mode'].map((label) => (
              <button
                key={label}
                onClick={() => {
                  const catMap: Record<string, string> = { Wikipedia: 'all', Images: 'images', Videos: 'videos', News: 'news', 'AI Mode': 'ai' };
                  if (label === 'Wikipedia') {
                    navigate('/search?q=Wikipedia&cat=all');
                  } else {
                    navigate(`/search?cat=${catMap[label]}`);
                  }
                }}
                className="px-4 py-2 rounded-full text-sm font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] hover:border-[var(--border-secondary)] transition-all"
              >
                {label}
              </button>
            ))}
          </div>

          {history.length > 0 && (
            <div className="mt-10 w-full max-w-md mx-auto text-left">
              <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-3 px-1">Recent searches</p>
              <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)] overflow-hidden">
                {history.map((h) => (
                  <button
                    key={h.query}
                    onClick={() => handleSearch(h.query)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors group"
                  >
                    <SearchIcon size={14} className="text-[var(--text-tertiary)] shrink-0" />
                    <span className="flex-1 truncate">{h.query}</span>
                    <span
                      onClick={(e) => handleRemoveHistory(h.query, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-[var(--bg-tertiary)] transition-all text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                    >
                      <XIcon size={12} />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="py-6 text-center">
        <p className="text-xs text-[var(--text-tertiary)]">
          Privacy-first search powered by open-source providers &middot;{' '}
          <a href="https://dhurta.org" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--color-blue-600)] transition-colors">
            Dhurta.Org
          </a>
        </p>
      </footer>
    </div>
  );
}
