import type { SearchCategory } from '../../types/search';
import {
  SearchIcon, SparklesIcon, ImageIcon, VideoIcon,
  NewspaperIcon, ShoppingBagIcon, MoreHorizontalIcon,
} from '../common/Icons';
import { type ReactNode } from 'react';

interface Tab {
  id: SearchCategory;
  label: string;
  icon: ReactNode;
}

const tabs: Tab[] = [
  { id: 'ai', label: 'AI Mode', icon: <SparklesIcon size={16} /> },
  { id: 'all', label: 'All', icon: <SearchIcon size={16} /> },
  { id: 'images', label: 'Images', icon: <ImageIcon size={16} /> },
  { id: 'videos', label: 'Videos', icon: <VideoIcon size={16} /> },
  { id: 'news', label: 'News', icon: <NewspaperIcon size={16} /> },
  { id: 'shopping', label: 'Shopping', icon: <ShoppingBagIcon size={16} /> },
  { id: 'more', label: 'More', icon: <MoreHorizontalIcon size={16} /> },
];

interface CategoryTabsProps {
  active: SearchCategory;
  onChange: (category: SearchCategory) => void;
}

export function CategoryTabs({ active, onChange }: CategoryTabsProps) {
  return (
    <nav className="flex gap-1 overflow-x-auto scrollbar-none -mb-px" role="tablist" aria-label="Search categories">
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        const isAI = tab.id === 'ai';

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`
              flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-all duration-200
              ${isActive
                ? isAI
                  ? 'border-[var(--color-cyan-500)] text-[var(--color-cyan-500)]'
                  : 'border-[var(--color-blue-600)] text-[var(--color-blue-600)]'
                : 'border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:border-[var(--border-secondary)]'
              }
            `}
          >
            <span className={isAI && isActive ? 'text-[var(--color-cyan-500)]' : ''}>{tab.icon}</span>
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
