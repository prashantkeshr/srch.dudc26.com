import { useState, useEffect } from 'react';
import type { SearchResult } from '../../types/search';
import { addBookmark, removeBookmark, isBookmarked } from '../../cache/bookmarks';

interface BookmarkButtonProps {
  result: SearchResult;
  className?: string;
}

export function BookmarkButton({ result, className = '' }: BookmarkButtonProps) {
  const [saved, setSaved] = useState(false);
  const [animating, setAnimating] = useState(false);

  const bookmarkId = result.url || result.id;

  useEffect(() => {
    isBookmarked(bookmarkId).then(setSaved);
  }, [bookmarkId]);

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAnimating(true);
    if (saved) {
      await removeBookmark(bookmarkId);
      setSaved(false);
    } else {
      await addBookmark(result);
      setSaved(true);
    }
    setTimeout(() => setAnimating(false), 300);
  };

  return (
    <button
      onClick={toggle}
      title={saved ? 'Remove bookmark' : 'Bookmark this result'}
      className={`p-1.5 rounded-md transition-all duration-200 ${
        saved
          ? 'text-amber-500 hover:text-amber-600'
          : 'text-[var(--text-tertiary)] hover:text-amber-500'
      } hover:bg-[var(--bg-secondary)] ${animating ? 'scale-125' : 'scale-100'} ${className}`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill={saved ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  );
}
