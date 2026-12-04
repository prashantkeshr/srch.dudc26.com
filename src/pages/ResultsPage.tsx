import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { WebResult } from '../components/results/WebResult';
import { ImageResultCard } from '../components/results/ImageResultCard';
import { ImageLightbox } from '../components/results/ImageLightbox';
import { InstantAnswerCard } from '../components/results/InstantAnswer';
import { VideoResultCard } from '../components/results/VideoResultCard';
import { NewsResultCard } from '../components/results/NewsResultCard';
import { KnowledgePanel } from '../components/results/KnowledgePanel';
import { SearchMeta } from '../components/results/SearchMeta';
import { SearchFiltersBar } from '../components/results/SearchFilters';
import { ActiveOperators } from '../components/results/ActiveOperators';
import { RelatedSearches } from '../components/results/RelatedSearches';
import { ScrollToTop } from '../components/results/ScrollToTop';
import { SearchStats } from '../components/results/SearchStats';
import { SearchTips } from '../components/search/SearchTips';
import { ExportResults } from '../components/results/ExportResults';
import { LoadingState, ImageLoadingState, ErrorState } from '../components/results/LoadingState';
import { useSearch } from '../hooks/useSearch';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { usePageTitle } from '../hooks/usePageTitle';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useTheme } from '../hooks/useTheme';
import { getInstantAnswer } from '../engines/instant/answers';
import type { SearchCategory, SearchFilters, ImageResult, VideoResult, NewsResult } from '../types/search';

const VALID_CATEGORIES = ['all', 'images', 'videos', 'news', 'shopping', 'ai', 'short_videos', 'more'] as const;

export function ResultsPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const q = params.get('q') ?? '';
  const cat = (params.get('cat') ?? 'all') as SearchCategory;
  const validCat = VALID_CATEGORIES.includes(cat as typeof VALID_CATEGORIES[number]) ? cat : 'all';
  const [filters, setFilters] = useState<SearchFilters>({ safeSearch: 'moderate' });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const instantAnswer = useMemo(() => (q && validCat === 'all') ? getInstantAnswer(q) : null, [q, validCat]);

  const { results, isLoading, error, knowledgePanel, totalResults, searchTime, fromCache, suggestions, hasMore, search, loadMore } = useSearch();
  const scrollSentinelRef = useInfiniteScroll(loadMore, hasMore && !isLoading && results.length > 0);
  const { toggleTheme } = useTheme();
  const [focusedResult, setFocusedResult] = useState(-1);

  usePageTitle(q, validCat);

  useKeyboardShortcuts({
    onFocusSearch: () => document.querySelector<HTMLInputElement>('input[role="searchbox"]')?.focus(),
    onNextResult: () => setFocusedResult((i) => Math.min(i + 1, results.length - 1)),
    onPrevResult: () => setFocusedResult((i) => Math.max(i - 1, 0)),
    onOpenResult: () => {
      if (focusedResult >= 0 && results[focusedResult]?.url) {
        window.open(results[focusedResult].url, '_blank', 'noopener,noreferrer');
      }
    },
    onGoHome: () => navigate('/'),
    onToggleTheme: toggleTheme,
  });

  useEffect(() => { setFocusedResult(-1); }, [q, validCat]);

  useEffect(() => {
    if (q) search(q, validCat, filters);
  }, [q, validCat]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFilterChange = useCallback((newFilters: SearchFilters) => {
    setFilters(newFilters);
    if (q) search(q, validCat, newFilters);
  }, [q, validCat, search]);

  const handleSearch = useCallback((query: string) => {
    setParams({ q: query, cat: validCat });
  }, [setParams, validCat]);

  const handleCategoryChange = useCallback((category: SearchCategory) => {
    if (!q) {
      navigate(`/search?cat=${category}`);
    } else {
      setParams({ q, cat: category });
    }
  }, [q, setParams, navigate]);

  if (!q) {
    navigate('/');
    return null;
  }

  const renderResults = () => {
    if (isLoading && results.length === 0) {
      return validCat === 'images' ? <ImageLoadingState /> : <LoadingState />;
    }

    if (error) {
      return <ErrorState message={error} onRetry={() => search(q, validCat)} />;
    }

    if (results.length === 0 && !isLoading) {
      return (
        <div className="py-20 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-tertiary)]">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </div>
          <p className="text-lg text-[var(--text-secondary)]">No results found for &ldquo;{q}&rdquo;</p>
          <p className="mt-2 text-sm text-[var(--text-tertiary)] max-w-sm mx-auto">
            Results come from Wikipedia and open-source providers. Try different keywords, check your spelling, or switch categories.
          </p>
          <button
            onClick={() => search(q, validCat)}
            className="mt-4 px-4 py-2 text-sm font-medium text-[var(--color-blue-600)] border border-[var(--border-primary)] rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
          >
            Search again
          </button>
        </div>
      );
    }

    switch (validCat) {
      case 'images':
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {results.map((r, i) => (
              <ImageResultCard key={r.id} result={r as ImageResult} onClick={() => setLightboxIndex(i)} />
            ))}
          </div>
        );

      case 'videos':
      case 'short_videos':
        return (
          <div className="divide-y divide-[var(--border-primary)]">
            {results.map((r) => (
              <VideoResultCard key={r.id} result={r as VideoResult} />
            ))}
          </div>
        );

      case 'news':
        return (
          <div className="divide-y divide-[var(--border-primary)]">
            {results.map((r) => (
              <NewsResultCard key={r.id} result={r as NewsResult} />
            ))}
          </div>
        );

      case 'ai':
        return (
          <div className="max-w-2xl">
            <div className="mb-6 p-5 rounded-2xl border border-[var(--color-cyan-200)] bg-gradient-to-br from-[var(--color-cyan-50)] to-transparent">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-full bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] flex items-center justify-center">
                  <span className="text-white text-xs font-bold">AI</span>
                </span>
                <span className="text-sm font-medium text-[var(--text-primary)]">AI Summary</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                AI-powered summaries require a local LLM connection. Connect an Ollama instance in Settings to enable this feature.
              </p>
            </div>
            <div className="divide-y divide-[var(--border-primary)]">
              {results.map((r, i) => <WebResult key={r.id} result={r} query={q} focused={i === focusedResult} />)}
            </div>
          </div>
        );

      default:
        return (
          <div className="divide-y divide-[var(--border-primary)]">
            {results.map((r, i) => <WebResult key={r.id} result={r} query={q} focused={i === focusedResult} />)}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <a href="#search-results" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--color-blue-600)] focus:text-white focus:rounded-lg">
        Skip to results
      </a>

      <Header
        query={q}
        category={validCat}
        suggestions={suggestions}
        onSearch={handleSearch}
        onCategoryChange={handleCategoryChange}
      />

      <main id="search-results" className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6" aria-label={`Search results for "${q}"`}>
        <div className={`flex gap-8 ${validCat === 'images' ? '' : 'max-w-4xl'}`}>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <SearchMeta totalResults={totalResults} searchTime={searchTime} fromCache={fromCache} />
              <div className="flex items-center gap-2">
                {!isLoading && results.length > 0 && <ExportResults results={results} query={q} />}
                <SearchTips onSearch={handleSearch} />
              </div>
            </div>
            <ActiveOperators query={q} onSearch={handleSearch} />
            <SearchFiltersBar filters={filters} onChange={handleFilterChange} />
            {instantAnswer && <InstantAnswerCard answer={instantAnswer} />}
            {renderResults()}

            <div ref={scrollSentinelRef} className="h-1" aria-hidden="true" />

            {isLoading && results.length > 0 && (
              <div className="mt-6 flex justify-center" role="status" aria-label="Loading more results">
                <div className="w-6 h-6 border-2 border-[var(--color-blue-600)] border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {!isLoading && results.length > 0 && (validCat === 'all' || validCat === 'news') && (
              <RelatedSearches query={q} suggestions={suggestions} onSearch={handleSearch} />
            )}

            {!isLoading && results.length > 0 && (
              <SearchStats
                totalResults={totalResults ?? 0}
                searchTime={searchTime ?? 0}
                resultCount={results.length}
                fromCache={fromCache ?? false}
                query={q}
              />
            )}
          </div>

          {validCat === 'all' && knowledgePanel && (
            <aside className="hidden lg:block w-80 shrink-0" aria-label="Knowledge panel">
              <KnowledgePanel data={knowledgePanel} />
            </aside>
          )}
        </div>
      </main>

      <ScrollToTop />

      {validCat === 'images' && lightboxIndex !== null && results[lightboxIndex] && (
        <ImageLightbox
          image={results[lightboxIndex] as ImageResult}
          onClose={() => setLightboxIndex(null)}
          onPrev={lightboxIndex > 0 ? () => setLightboxIndex(lightboxIndex - 1) : undefined}
          onNext={lightboxIndex < results.length - 1 ? () => setLightboxIndex(lightboxIndex + 1) : undefined}
        />
      )}
    </div>
  );
}
