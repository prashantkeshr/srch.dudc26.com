import type { SearchCategory } from '../../types/search';
import {
  SearchIcon, SparklesIcon, ImageIcon, VideoIcon,
  NewspaperIcon, ShoppingBagIcon, MapPinIcon, MoreHorizontalIcon,
} from '../common/Icons';
import { type ReactNode } from 'react';

interface Tab {
  id: SearchCategory;
  label: string;
  icon: ReactNode;
}

const tabs: Tab[] = [
  { id: 'all', label: 'All', icon: <SearchIcon size={16} /> },
  { id: 'images', label: 'Images', icon: <ImageIcon size={16} /> },
  { id: 'videos', label: 'Videos', icon: <VideoIcon size={16} /> },
  { id: 'news', label: 'News', icon: <NewspaperIcon size={16} /> },
  { id: 'maps', label: 'Maps', icon: <MapPinIcon size={16} /> },
  { id: 'shopping', label: 'Shopping', icon: <ShoppingBagIcon size={16} /> },
  { id: 'ai', label: 'AI Mode', icon: <SparklesIcon size={16} /> },
  { id: 'more', label: 'More', icon: <MoreHorizontalIcon size={16} /> },
];

interface CategoryTabsProps {
  active: SearchCategory;
  onChange: (category: SearchCategory) => void;
}

export function CategoryTabs({ active, onChange }: CategoryTabsProps) {
  return (
    <nav className="flex gap-0 overflow-x-auto scrollbar-none -mb-px" role="tablist" aria-label="Search categories">
      {tabs.map((tab) => {
        const isActive = tab.id === active;

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`
              flex items-center gap-1.5 px-4 py-2.5 text-sm whitespace-nowrap border-b-[3px] transition-colors duration-150
              ${isActive
                ? 'border-[var(--color-blue-600)] text-[var(--color-blue-600)] font-medium'
                : 'border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] font-normal'
              }
            `}
          >
            <span className={isActive ? 'text-[var(--color-blue-600)]' : 'opacity-70'}>{tab.icon}</span>
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
