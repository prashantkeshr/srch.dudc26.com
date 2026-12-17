import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getBookmarks, removeBookmark, clearBookmarks, type Bookmark } from '../cache/bookmarks';
import { usePageMeta } from '../hooks/usePageMeta';

export function BookmarksPage() {
  usePageMeta({
    title: 'Bookmarks — Dhurta Search',
    description: 'Your saved search results on Dhurta Search. All bookmarks stored locally on your device — never on any server.',
    canonical: 'https://search.dhurta.com/bookmarks',
    ogTitle: 'Bookmarks — Dhurta Search',
    robots: 'noindex, nofollow',
  });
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

  const getDomain = (url?: string) => {
    try { return new URL(url ?? '').hostname.replace(/^www\./, ''); } catch { return ''; }
  };

  return (
    <div className="min-h-dvh bg-[var(--bg-primary)]">
      <header className="sticky top-0 z-40 bg-[var(--bg-primary)] border-b border-[var(--border-primary)] pt-[env(safe-area-inset-top)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M19 12H5m7-7-7 7 7 7" />
              </svg>
            </Link>
            <h1 className="text-xl font-normal text-[var(--text-primary)]">Bookmarks</h1>
          </div>
          {bookmarks.length > 0 && (
            <button
              onClick={handleClearAll}
              className="px-4 py-2 rounded-full text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-7 h-7 border-2 border-[var(--color-blue-600)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="py-24 text-center">
            <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-tertiary)]">
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <p className="text-xl font-medium text-[var(--text-primary)]">No bookmarks yet</p>
            <p className="mt-3 text-sm text-[var(--text-tertiary)] max-w-sm mx-auto leading-relaxed">
              Click the bookmark icon on any search result to save it here for later.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex px-5 py-2.5 text-sm font-medium text-white bg-[var(--color-blue-600)] rounded-full hover:bg-[var(--color-blue-700)] transition-colors"
            >
              Start searching
            </Link>
          </div>
        ) : (
          <div>
            {bookmarks.map((bm) => {
              const domain = getDomain(bm.result.url);
              return (
                <div key={bm.id} className="group pb-7">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-7 h-7 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
                        alt=""
                        width={18}
                        height={18}
                        className="rounded-sm"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-sm text-[var(--text-primary)] font-medium line-clamp-1">{domain}</span>
                      <span className="text-xs text-[var(--text-tertiary)] line-clamp-1 block">{bm.result.url}</span>
                    </div>
                    <span className="text-[11px] text-[var(--text-tertiary)] shrink-0">
                      Saved {formatDate(bm.savedAt)}
                    </span>
                    <button
                      onClick={() => handleRemove(bm.id)}
                      className="p-1.5 rounded-full text-[var(--text-tertiary)] hover:text-red-500 hover:bg-[var(--bg-secondary)] transition-colors reveal-on-hover shrink-0"
                      title="Remove bookmark"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <a
                    href={bm.result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <h3 className="text-xl font-normal text-[var(--link-color)] hover:underline decoration-1 underline-offset-2 line-clamp-1">
                      {bm.result.title}
                    </h3>
                  </a>
                  {bm.result.description && (
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {bm.result.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
