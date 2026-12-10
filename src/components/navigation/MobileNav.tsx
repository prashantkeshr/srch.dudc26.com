import { Link, useLocation } from 'react-router-dom';
import { SearchIcon, ImageIcon, VideoIcon, BookmarkIcon, SettingsIcon } from '../common/Icons';

const NAV_ITEMS = [
  { path: '/', label: 'Search', icon: SearchIcon },
  { path: '/search?cat=images', label: 'Images', icon: ImageIcon },
  { path: '/search?cat=videos', label: 'Videos', icon: VideoIcon },
  { path: '/bookmarks', label: 'Saved', icon: BookmarkIcon },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

export function MobileNav() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const currentCat = params.get('cat');

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path === '/settings' && location.pathname === '/settings') return true;
    if (path === '/bookmarks' && location.pathname === '/bookmarks') return true;
    if (path.includes('cat=')) {
      const cat = new URLSearchParams(path.split('?')[1]).get('cat');
      return location.pathname === '/search' && currentCat === cat;
    }
    return false;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 sm:hidden bg-[var(--bg-primary)] border-t border-[var(--border-primary)] safe-area-bottom" aria-label="Mobile navigation">
      <div className="flex items-center justify-around py-1.5 px-2">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
          const active = isActive(path);
          return (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors ${
                active
                  ? 'text-[var(--color-blue-600)]'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
              }`}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
