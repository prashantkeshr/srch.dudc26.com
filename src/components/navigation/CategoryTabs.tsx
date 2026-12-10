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
  { id: 'ai', label: 'AI Mode', icon: <SparklesIcon size={15} /> },
  { id: 'all', label: 'All', icon: <SearchIcon size={15} /> },
  { id: 'images', label: 'Images', icon: <ImageIcon size={15} /> },
  { id: 'videos', label: 'Videos', icon: <VideoIcon size={15} /> },
  { id: 'news', label: 'News', icon: <NewspaperIcon size={15} /> },
  { id: 'shopping', label: 'Shopping', icon: <ShoppingBagIcon size={15} /> },
  { id: 'more', label: 'More', icon: <MoreHorizontalIcon size={15} /> },
];

interface CategoryTabsProps {
  active: SearchCategory;
  onChange: (category: SearchCategory) => void;
}

export function CategoryTabs({ active, onChange }: CategoryTabsProps) {
  return (
    <nav className="flex gap-0.5 overflow-x-auto scrollbar-none -mb-px" role="tablist" aria-label="Search categories">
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
              flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium whitespace-nowrap border-b-2 transition-all duration-200 rounded-t-lg
              ${isActive
                ? isAI
                  ? 'border-[var(--color-cyan-500)] text-[var(--color-cyan-500)] bg-[var(--color-cyan-50)]'
                  : 'border-[var(--color-blue-600)] text-[var(--color-blue-600)] bg-[var(--color-blue-50)]'
                : 'border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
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
