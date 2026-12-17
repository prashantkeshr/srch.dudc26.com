import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchBar } from '../components/search/SearchBar';
import { MoonIcon, SunIcon, SettingsIcon, SearchIcon, XIcon } from '../components/common/Icons';
import { useTheme } from '../hooks/useTheme';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePageMeta } from '../hooks/usePageMeta';
import { getHistory, removeHistoryEntry, type HistoryEntry } from '../cache/searchHistory';
import { useHomeSettings } from '../hooks/useHomeSettings';
import { getEngineById, getSearchUrl } from '../data/searchEngines';
import { SearchEngineSelector } from '../components/home/SearchEngineSelector';
import { ShortcutsGrid } from '../components/home/ShortcutsGrid';
import { AppDrawer } from '../components/home/AppDrawer';
import { ClockGreeting } from '../components/home/ClockGreeting';
import { AppShortcutGrid } from '../components/home/GlassAppSections';
import { SensesBackground } from '../components/home/SensesBackground';
import { ProductTour } from '../components/tour/ProductTour';
import { useSensesBackground } from '../hooks/useSensesBackground';
import type { SensesTopic, SensesRefresh, SensesMediaType } from '../hooks/useSensesBackground';

export function HomePage() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const { settings, update, addShortcut, removeShortcut } = useHomeSettings();

  const { current: bgImage, loaded: bgLoaded, credit: bgCredit, pickNext: bgNext, videoSpeed } = useSensesBackground({
    enabled: settings.sensesEnabled && settings.backgroundType === 'senses',
    topic: settings.sensesTopic as SensesTopic,
    refresh: settings.sensesRefresh as SensesRefresh,
    dim: settings.sensesDim,
    blur: settings.sensesBlur,
    mediaType: (settings.sensesMediaType ?? 'both') as SensesMediaType,
    videoSpeed: settings.sensesVideoSpeed ?? 0.6,
  });

  const hasSensesBg = settings.sensesEnabled && settings.backgroundType === 'senses' && bgLoaded;

  usePageTitle();
  usePageMeta({
    title: 'Dhurta Search — Your Search. Your Device. Your Control.',
    description: 'Privacy-first, AI-powered universal search engine. No tracking, no cookies, no data collection. Search web, images, videos, news privately — all on your device.',
    canonical: 'https://search.dhurta.com/',
    ogTitle: 'Dhurta Search — Privacy-First AI-Powered Universal Search Engine',
  });

  const loadHistory = useCallback(() => {
    getHistory(8).then(setHistory).catch(() => {});
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const handleSearch = (query: string) => {
    navigate(`/search?q=${encodeURIComponent(query)}&cat=all`);
  };

  const handleEngineSearch = (query: string) => {
    const url = getSearchUrl(settings.selectedEngine, query);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleRemoveHistory = (query: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeHistoryEntry(query).then(loadHistory).catch(() => {});
  };

  const selectedEngine = getEngineById(settings.selectedEngine);

  return (
    <div className={`min-h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] sm:min-h-dvh flex flex-col ${hasSensesBg ? 'bg-transparent' : 'bg-[var(--bg-primary)]'}`}>
      {hasSensesBg && (
        <SensesBackground
          image={bgImage}
          loaded={bgLoaded}
          dim={settings.sensesDim}
          blur={settings.sensesBlur}
          credit={bgCredit}
          onNext={bgNext}
          videoSpeed={videoSpeed}
        />
      )}
      {/* Top bar */}
      <header className="relative z-20 flex items-center justify-between px-4 py-2 short:py-1 pt-[calc(0.5rem+env(safe-area-inset-top))]">
        <AppDrawer
          shortcuts={settings.drawerShortcuts}
          onAdd={(sc) => addShortcut(sc, 'drawerShortcuts')}
          onRemove={(id) => removeShortcut(id, 'drawerShortcuts')}
        />
        <div className="flex items-center gap-0.5">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-all"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>
          <button
            onClick={() => navigate('/settings')}
            className="p-2.5 rounded-xl text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-all"
            title="Settings"
            data-tour="settings-btn"
          >
            <SettingsIcon size={18} />
          </button>
        </div>
      </header>

      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--color-blue-600)] focus:text-white focus:rounded-lg">
        Skip to main content
      </a>

      <main id="main-content" className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-2 short:py-1">
        <div className="w-full max-w-2xl text-center space-y-3 short:space-y-2">

          {/* Swipeable App Grid */}
          {settings.showAppGrid && (
            <AppShortcutGrid
              shortcuts={settings.appGridShortcuts}
              align={settings.appGridAlign}
              perPage={settings.appGridPerPage}
              onAdd={(sc) => addShortcut(sc, 'appGridShortcuts')}
              onRemove={(id) => removeShortcut(id, 'appGridShortcuts')}
            />
          )}

          {/* Dhurta Logo & Brand */}
          <div className="flex flex-col items-center justify-center gap-1.5">
            <img
              src="/dhurta-icon.png"
              alt="Dhurta"
              className="w-14 h-14 short:w-10 short:h-10 object-contain select-none dhurta-icon-glow"
              draggable={false}
            />
            <h1 className="text-3xl short:text-2xl brand-text-animated font-brand select-none tracking-wide" style={{ animation: 'brand-shimmer 4s ease-in-out infinite, brand-float 6s ease-in-out infinite' }}>
              Dhurta Search
            </h1>
          </div>

          {/* Clock & Greeting */}
          {settings.showClock && (
            <ClockGreeting format={settings.clockFormat} showGreeting={settings.showGreeting} />
          )}

          {/* Main search bar */}
          <div className="space-y-2 max-w-2xl mx-auto" data-tour="search-bar">
            <SearchBar onSearch={handleSearch} variant="hero" autoFocus />

            {/* Secondary engine search bar */}
            <div className="flex items-center gap-2 max-w-lg mx-auto px-3 py-2 rounded-full border border-[var(--border-primary)] bg-[var(--surface-search)] hover:border-[var(--border-secondary)] transition-all relative z-30">
              <SearchEngineSelector
                selectedId={settings.selectedEngine}
                onChange={(id) => update('selectedEngine', id)}
                size="sm"
              />
              <span className="w-px h-4 bg-[var(--border-primary)]" />
              <EngineSearchInput
                placeholder={`Search with ${selectedEngine.name}...`}
                onSearch={handleEngineSearch}
              />
            </div>
          </div>

          {/* Quick category pills */}
          <div className="flex flex-wrap justify-center gap-2" data-tour="category-pills">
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
                className="px-4 py-1.5 rounded-full text-xs font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] hover:border-[var(--border-secondary)] transition-all"
              >
                {label}
              </button>
            ))}
          </div>

          {/* Shortcuts grid */}
          {settings.showShortcuts && (
            <ShortcutsGrid
              shortcuts={settings.shortcuts}
              onAdd={(sc) => addShortcut(sc, 'shortcuts')}
              onRemove={(id) => removeShortcut(id, 'shortcuts')}
              style={settings.shortcutsStyle}
              maxShortcuts={settings.maxShortcuts}
            />
          )}

          {/* Recent searches */}
          {settings.showSearchHistory && history.length > 0 && (
            <div className="w-full max-w-md mx-auto text-left">
              <p className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-2.5 px-1 font-display">Recent searches</p>
              <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)] overflow-hidden">
                {history.map((h) => (
                  <button
                    key={h.query}
                    onClick={() => handleSearch(h.query)}
                    className="w-full flex items-center gap-3 px-4 py-2 text-left text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors group"
                  >
                    <SearchIcon size={13} className="text-[var(--text-tertiary)] shrink-0" />
                    <span className="flex-1 truncate">{h.query}</span>
                    <span
                      onClick={(e) => handleRemoveHistory(h.query, e)}
                      className="reveal-on-hover p-1 rounded hover:bg-[var(--bg-tertiary)] transition-all text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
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

      <ProductTour />
      <footer className="relative z-10 py-2 short:py-1 text-center space-y-0.5 short:space-y-0 short:flex short:items-center short:justify-center short:gap-2">
        <p className="text-[10px] text-[var(--text-tertiary)] font-modern tracking-wide">
          Privacy-first search powered by open-source providers
        </p>
        <p className="text-[10px] text-[var(--text-tertiary)]">
          <a href="https://dhurta.org" target="_blank" rel="noopener noreferrer" className="font-script text-sm brand-text-animated hover:opacity-80 transition-opacity">
            Dhurta.Org
          </a>
        </p>
      </footer>
    </div>
  );
}

function EngineSearchInput({ placeholder, onSearch }: { placeholder: string; onSearch: (q: string) => void }) {
  const [query, setQuery] = useState('');

  return (
    <form
      className="flex-1 flex items-center"
      onSubmit={(e) => { e.preventDefault(); if (query.trim()) onSearch(query.trim()); }}
    >
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent outline-none text-xs text-[var(--text-primary)] placeholder-[var(--text-tertiary)]"
      />
      {query && (
        <button type="submit" className="p-1 text-[var(--text-tertiary)] hover:text-[var(--color-blue-600)] transition-colors" title="Search">
          <SearchIcon size={13} />
        </button>
      )}
    </form>
  );
}
