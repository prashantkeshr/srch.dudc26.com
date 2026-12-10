import { Link } from 'react-router-dom';
import { SearchBar } from '../search/SearchBar';
import { MoonIcon, SunIcon, SettingsIcon } from '../common/Icons';
import { useTheme } from '../../hooks/useTheme';
import type { SearchCategory } from '../../types/search';
import { CategoryTabs } from '../navigation/CategoryTabs';
import { EcosystemGrid } from '../home/EcosystemGrid';

interface HeaderProps {
  query: string;
  category: SearchCategory;
  suggestions?: string[];
  onSearch: (query: string) => void;
  onCategoryChange: (category: SearchCategory) => void;
}

export function Header({ query, category, suggestions = [], onSearch, onCategoryChange }: HeaderProps) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-primary)]/95 backdrop-blur-md border-b border-[var(--border-primary)]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-4 py-2.5">
          <Link to="/" className="shrink-0 flex items-center gap-2.5 group" aria-label="Dhurta Search home">
            <img
              src="/dhurta-icon.png"
              alt="Dhurta"
              className="w-8 h-8 object-contain group-hover:scale-110 transition-transform"
              draggable={false}
            />
            <span className="hidden sm:inline text-lg font-bold font-display bg-gradient-to-r from-[var(--color-blue-500)] to-[var(--color-cyan-500)] bg-clip-text text-transparent">
              Dhurta
            </span>
          </Link>

          <div className="flex-1 max-w-2xl">
            <SearchBar
              initialQuery={query}
              onSearch={onSearch}
              suggestions={suggestions}
              variant="compact"
            />
          </div>

          <div className="flex items-center gap-0.5">
            <EcosystemGrid />
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-all"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
            </button>
            <Link
              to="/settings"
              className="p-2 rounded-xl text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-all"
              aria-label="Settings"
            >
              <SettingsIcon size={18} />
            </Link>
          </div>
        </div>

        <CategoryTabs active={category} onChange={onCategoryChange} />
      </div>
    </header>
  );
}
