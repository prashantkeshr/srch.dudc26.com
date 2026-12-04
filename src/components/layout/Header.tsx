import { Link } from 'react-router-dom';
import { SearchBar } from '../search/SearchBar';
import { MoonIcon, SunIcon, SettingsIcon } from '../common/Icons';
import { useTheme } from '../../hooks/useTheme';
import type { SearchCategory } from '../../types/search';
import { CategoryTabs } from '../navigation/CategoryTabs';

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
    <header className="sticky top-0 z-40 bg-[var(--bg-primary)] border-b border-[var(--border-primary)]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-4 py-3">
          <Link to="/" className="shrink-0 flex items-center gap-2" aria-label="Dhurta Search home">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--color-blue-600)] to-[var(--color-cyan-500)] flex items-center justify-center" aria-hidden="true">
              <span className="text-white font-bold text-sm">D</span>
            </div>
            <span className="hidden sm:inline text-lg font-semibold bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] bg-clip-text text-transparent">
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

          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
            </button>
            <Link
              to="/settings"
              className="p-2 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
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
