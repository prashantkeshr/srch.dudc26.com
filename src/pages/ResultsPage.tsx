import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { WebResult } from '../components/results/WebResult';
import { ImageResultCard } from '../components/results/ImageResultCard';
import { ImageLightbox } from '../components/results/ImageLightbox';
import { ImageSidePanel } from '../components/results/ImageSidePanel';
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
const MapResults = lazy(() => import('../components/results/MapResults').then((m) => ({ default: m.MapResults })));
import { ImageStrip, VideoRow } from '../components/results/MediaStrips';
import { useMediaPreview } from '../hooks/useMediaPreview';
import { AIMode } from '../components/ai/AIMode';
import { useSearch } from '../hooks/useSearch';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePageMeta } from '../hooks/usePageMeta';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useTheme } from '../hooks/useTheme';
import { getInstantAnswer } from '../engines/instant/answers';
import type { SearchCategory, SearchFilters, ImageResult, VideoResult, NewsResult } from '../types/search';

const VALID_CATEGORIES = ['all', 'images', 'videos', 'news', 'shopping', 'ai', 'short_videos', 'maps', 'more'] as const;

export function ResultsPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const q = params.get('q') ?? '';
  const cat = (params.get('cat') ?? 'all') as SearchCategory;
  const validCat = VALID_CATEGORIES.includes(cat as typeof VALID_CATEGORIES[number]) ? cat : 'all';
  const [filters, setFilters] = useState<SearchFilters>({ safeSearch: 'moderate' });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const instantAnswer = useMemo(() => (q && validCat === 'all') ? getInstantAnswer(q) : null, [q, validCat]);

  const { query: searchedQuery, results, isLoading, error, knowledgePanel, totalResults, searchTime, fromCache, suggestions, hasMore, search, loadMore } = useSearch();
  useInfiniteScroll(() => {}, false);
  const { toggleTheme } = useTheme();
  const [focusedResult, setFocusedResult] = useState(-1);
  const media = useMediaPreview(q, validCat === 'all' && !isLoading && results.length > 0 && searchedQuery === q);

  usePageTitle(q, validCat);
  usePageMeta({
    title: q ? `${q} — Dhurta Search` : 'Search — Dhurta Search',
    description: q ? `Private search results for "${q}" on Dhurta Search. No tracking, no data collection.` : 'Search the web privately with Dhurta Search.',
    canonical: q ? `https://search.dhurta.com/search?q=${encodeURIComponent(q)}&cat=${validCat}` : 'https://search.dhurta.com/search',
    ogTitle: q ? `${q} — Dhurta Search` : 'Dhurta Search Results',
    robots: 'noindex, follow',
  });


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

  const searchCat = validCat === 'ai' ? 'all' as SearchCategory : validCat;

  useEffect(() => {
    if (q) search(q, searchCat, filters);
  }, [q, searchCat]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFilterChange = useCallback((newFilters: SearchFilters) => {
    setFilters(newFilters);
    if (q) search(q, searchCat, newFilters);
  }, [q, searchCat, search]);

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
      return <ErrorState message={error} onRetry={() => search(q, searchCat)} />;
    }

    if (results.length === 0 && !isLoading) {
      return (
        <div className="py-20 text-center">
          <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-tertiary)]">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </div>
          <p className="text-xl font-medium text-[var(--text-primary)]">No results found for &ldquo;{q}&rdquo;</p>
          <p className="mt-3 text-sm text-[var(--text-tertiary)] max-w-md mx-auto leading-relaxed">
            Try different keywords, check your spelling, or use fewer search terms.
          </p>
          <button
            onClick={() => search(q, searchCat)}
            className="mt-5 px-5 py-2.5 text-sm font-medium text-white bg-[var(--color-blue-600)] rounded-full hover:bg-[var(--color-blue-700)] transition-colors"
          >
            Try again
          </button>
        </div>
      );
    }

    switch (validCat) {
      case 'images':
        return (
          <div className={`grid gap-3 ${lightboxIndex !== null ? 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5'}`}>
            {results.map((r, i) => (
              <ImageResultCard
                key={r.id}
                result={r as ImageResult}
                onClick={() => setLightboxIndex(lightboxIndex === i ? null : i)}
                selected={i === lightboxIndex}
              />
            ))}
          </div>
        );

      case 'videos':
      case 'short_videos':
        return (
          <div className="space-y-5">
            {results.map((r) => (
              <VideoResultCard key={r.id} result={r as VideoResult} />
            ))}
          </div>
        );

      case 'news':
        return (
          <div className="space-y-1">
            {results.map((r) => (
              <NewsResultCard key={r.id} result={r as NewsResult} />
            ))}
          </div>
        );

      case 'maps':
        return (
          <Suspense fallback={<LoadingState />}>
            <MapResults results={results} />
          </Suspense>
        );

      case 'ai':
        return (
          <div>
            <AIMode query={q} results={results} isLoading={isLoading} />
            <div className="max-w-[652px] mt-6">
              {results.map((r, i) => <WebResult key={r.id} result={r} query={q} focused={i === focusedResult} />)}
            </div>
          </div>
        );

      default: {
        const showMedia = validCat === 'all';
        const imageAt = Math.min(4, results.length);
        const videoAt = Math.min(9, results.length);
        const row = (r: typeof results[number], i: number) => <WebResult key={r.id} result={r} query={q} focused={i === focusedResult} />;
        return (
          <div className="max-w-[652px]">
            {results.slice(0, imageAt).map((r, i) => row(r, i))}
            {showMedia && <ImageStrip images={media.images} query={q} onSeeAll={() => handleCategoryChange('images')} />}
            {results.slice(imageAt, videoAt).map((r, i) => row(r, imageAt + i))}
            {showMedia && <VideoRow videos={media.videos} query={q} onSeeAll={() => handleCategoryChange('videos')} />}
            {results.slice(videoAt).map((r, i) => row(r, videoAt + i))}
          </div>
        );
      }
    }
  };

  const contentOffset = 'pl-0 sm:pl-[calc(2rem+1.5rem+1rem)]';

  return (
    <div className="min-h-dvh bg-[var(--bg-primary)]">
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

      <main id="search-results" className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-5 pb-10" aria-label={`Search results for "${q}"`}>
        <div className={contentOffset}>
          <div className="flex gap-6">
            <div className={`flex-1 min-w-0 transition-all duration-300 ${validCat === 'images' && lightboxIndex !== null ? 'md:mr-0' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-1">
                <SearchMeta totalResults={totalResults} searchTime={searchTime} fromCache={fromCache} />
                <div className="flex items-center gap-2 shrink-0">
                  {!isLoading && results.length > 0 && <ExportResults results={results} query={q} />}
                  <SearchTips onSearch={handleSearch} />
                </div>
              </div>
              <ActiveOperators query={q} onSearch={handleSearch} />
              <SearchFiltersBar filters={filters} onChange={handleFilterChange} />
              {instantAnswer && <InstantAnswerCard answer={instantAnswer} />}
              {renderResults()}

              {isLoading && results.length > 0 && (
                <div className="mt-8 flex justify-center" role="status" aria-label="Loading more results">
                  <div className="w-7 h-7 border-2 border-[var(--color-blue-600)] border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {!isLoading && hasMore && results.length > 0 && (
                <div className="mt-8 flex justify-center">
                  <button
                    onClick={loadMore}
                    className="group flex items-center gap-2.5 px-8 py-3 rounded-full border border-[var(--border-primary)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all duration-200 text-sm font-medium"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-[var(--color-blue-500)]">
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.35-4.35" />
                    </svg>
                    Show more results
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="transition-transform group-hover:translate-y-0.5">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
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
              <aside className="hidden lg:block w-[370px] shrink-0" aria-label="Knowledge panel">
                <KnowledgePanel data={knowledgePanel} />
              </aside>
            )}

            {/* Image side panel — sticky on right, within main content */}
            {validCat === 'images' && lightboxIndex !== null && results[lightboxIndex] && (
              <aside className="hidden md:block w-[380px] lg:w-[420px] shrink-0" aria-label="Image preview">
                <ImageSidePanel
                  image={results[lightboxIndex] as ImageResult}
                  allImages={results as ImageResult[]}
                  currentIndex={lightboxIndex}
                  onClose={() => setLightboxIndex(null)}
                  onSelect={(idx) => setLightboxIndex(idx)}
                  onPrev={lightboxIndex > 0 ? () => setLightboxIndex(lightboxIndex - 1) : undefined}
                  onNext={lightboxIndex < results.length - 1 ? () => setLightboxIndex(lightboxIndex + 1) : undefined}
                />
              </aside>
            )}
          </div>
        </div>
      </main>

      <ScrollToTop />

      {/* Mobile lightbox fallback for images */}
      {validCat === 'images' && lightboxIndex !== null && results[lightboxIndex] && (
        <div className="md:hidden">
          <ImageLightbox
            image={results[lightboxIndex] as ImageResult}
            onClose={() => setLightboxIndex(null)}
            onPrev={lightboxIndex > 0 ? () => setLightboxIndex(lightboxIndex - 1) : undefined}
            onNext={lightboxIndex < results.length - 1 ? () => setLightboxIndex(lightboxIndex + 1) : undefined}
          />
        </div>
      )}
    </div>
  );
}
