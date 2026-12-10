import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getBookmarks, removeBookmark, clearBookmarks, type Bookmark } from '../cache/bookmarks';

export function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await getBookmarks();
    setBookmarks(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleRemove = async (id: string) => {
    await removeBookmark(id);
    setBookmarks(prev => prev.filter(b => b.id !== id));
  };

  const handleClearAll = async () => {
    await clearBookmarks();
    setBookmarks([]);
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <header className="sticky top-0 z-40 bg-[var(--bg-primary)] border-b border-[var(--border-primary)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M19 12H5m7-7-7 7 7 7" />
              </svg>
              <span className="text-sm font-medium">Back</span>
            </Link>
            <h1 className="text-lg font-semibold text-[var(--text-primary)]">Bookmarks</h1>
          </div>
          {bookmarks.length > 0 && (
            <button
              onClick={handleClearAll}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-red-200 dark:border-red-800 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              Clear All
            </button>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-6 h-6 border-2 border-[var(--color-blue-600)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-tertiary)]">
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <p className="text-lg text-[var(--text-secondary)]">No bookmarks yet</p>
            <p className="mt-2 text-sm text-[var(--text-tertiary)] max-w-sm mx-auto">
              Click the bookmark icon on any search result to save it here for later.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex px-4 py-2 text-sm font-medium text-[var(--color-blue-600)] border border-[var(--border-primary)] rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
            >
              Start searching
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-primary)]">
            {bookmarks.map((bm) => (
              <div key={bm.id} className="py-4 group">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <a
                      href={bm.result.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--color-blue-600)] hover:underline font-medium text-sm line-clamp-1"
                    >
                      {bm.result.title}
                    </a>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5 truncate">
                      {bm.result.displayUrl || bm.result.url}
                    </p>
                    {bm.result.description && (
                      <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-2">
                        {bm.result.description}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-tertiary)] font-medium">
                        {bm.result.sourceName}
                      </span>
                      <span className="text-[10px] text-[var(--text-tertiary)]">
                        Saved {formatDate(bm.savedAt)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemove(bm.id)}
                    className="p-1.5 rounded-md text-[var(--text-tertiary)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors opacity-0 group-hover:opacity-100"
                    title="Remove bookmark"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
