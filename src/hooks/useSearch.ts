import { useState, useCallback, useRef, useEffect } from 'react';
import type { SearchState, SearchCategory, SearchFilters } from '../types/search';
import { orchestrateSearch, normalizeUrl } from '../engines/orchestration/orchestrator';
import { providerRegistry } from '../providers/registry';
import { SearXNGProvider } from '../providers/searxng';
import { WikimediaProvider } from '../providers/wikimedia';
import { OpenverseProvider } from '../providers/openverse';
import { DuckDuckGoProvider } from '../providers/duckduckgo';
import { ArchiveOrgProvider } from '../providers/archiveorg';
import { StackExchangeProvider } from '../providers/stackexchange';
import { HackerNewsProvider } from '../providers/hackernews';
import { WikidataProvider } from '../providers/wikidata';
import { InvidiousProvider } from '../providers/invidious';
import { YouTubeProvider } from '../providers/youtube';
import { PixabayProvider } from '../providers/pixabay';
import { PexelsProvider } from '../providers/pexels';
import { SensesProvider } from '../providers/senses';
import { WikinewsProvider } from '../providers/wikinews';
import { GitHubProvider } from '../providers/github';
import { RedditProvider } from '../providers/reddit';
import { WikiSearchProvider } from '../providers/wikisearch';
import { DevDocsProvider } from '../providers/devdocs';
import { BraveSearchProvider } from '../providers/brave';
import { WiktionaryProvider } from '../providers/wiktionary';
import { AskUbuntuProvider } from '../providers/askubuntu';
import { WikiquoteProvider } from '../providers/wikiquote';
import { WikibooksProvider } from '../providers/wikibooks';
import { OpenLibraryProvider } from '../providers/openlibrary';
import { SemanticScholarProvider } from '../providers/semanticscholar';
import { DevToProvider } from '../providers/devto';
import { CrossRefProvider } from '../providers/crossref';
import { NominatimProvider } from '../providers/nominatim';
import { MusicBrainzProvider } from '../providers/musicbrainz';
import { WikivoyageProvider } from '../providers/wikivoyage';
import { WikimediaCommonsProvider } from '../providers/mediawikicommons';
import { LobstersProvider } from '../providers/lobsters';
import { ArxivProvider } from '../providers/arxiv';
import { MixernoProvider } from '../providers/mixerno';
import { DailymotionProvider } from '../providers/dailymotion';
import { PeerTubeProvider } from '../providers/peertube';
import { VimeoProvider } from '../providers/vimeo';
import { LBRYProvider } from '../providers/lbry';
import { MarginaliaProvider } from '../providers/marginalia';
import { OpenAlexProvider } from '../providers/openalex';
import { PubMedProvider } from '../providers/pubmed';
import { GutenbergProvider } from '../providers/gutenberg';
import { NasaProvider } from '../providers/nasa';
import { MetMuseumProvider } from '../providers/met';
import { EuropeanaProvider } from '../providers/europeana';
import { GdeltProvider } from '../providers/gdelt';
import { PhotonProvider } from '../providers/photon';
import { OverpassProvider } from '../providers/overpass';
import { addHistoryEntry } from '../cache/searchHistory';
import { getSettings } from './useSettings';

function initProviders() {
  if (providerRegistry.getAll().length > 0) return;
  providerRegistry.register(new SearXNGProvider());
  providerRegistry.register(new WikimediaProvider());
  providerRegistry.register(new OpenverseProvider());
  providerRegistry.register(new DuckDuckGoProvider());
  providerRegistry.register(new ArchiveOrgProvider());
  providerRegistry.register(new StackExchangeProvider());
  providerRegistry.register(new HackerNewsProvider());
  providerRegistry.register(new WikidataProvider());
  providerRegistry.register(new InvidiousProvider());
  providerRegistry.register(new YouTubeProvider());
  providerRegistry.register(new PixabayProvider());
  providerRegistry.register(new PexelsProvider());
  providerRegistry.register(new SensesProvider());
  providerRegistry.register(new WikinewsProvider());
  providerRegistry.register(new GitHubProvider());
  providerRegistry.register(new RedditProvider());
  providerRegistry.register(new WikiSearchProvider());
  providerRegistry.register(new DevDocsProvider());
  providerRegistry.register(new BraveSearchProvider());
  providerRegistry.register(new WiktionaryProvider());
  providerRegistry.register(new AskUbuntuProvider());
  providerRegistry.register(new WikiquoteProvider());
  providerRegistry.register(new WikibooksProvider());
  providerRegistry.register(new OpenLibraryProvider());
  providerRegistry.register(new SemanticScholarProvider());
  providerRegistry.register(new DevToProvider());
  providerRegistry.register(new CrossRefProvider());
  providerRegistry.register(new NominatimProvider());
  providerRegistry.register(new MusicBrainzProvider());
  providerRegistry.register(new WikivoyageProvider());
  providerRegistry.register(new WikimediaCommonsProvider());
  providerRegistry.register(new LobstersProvider());
  providerRegistry.register(new ArxivProvider());
  providerRegistry.register(new MixernoProvider());
  providerRegistry.register(new DailymotionProvider());
  providerRegistry.register(new PeerTubeProvider());
  providerRegistry.register(new VimeoProvider());
  providerRegistry.register(new LBRYProvider());
  providerRegistry.register(new MarginaliaProvider());
  providerRegistry.register(new OpenAlexProvider());
  providerRegistry.register(new PubMedProvider());
  providerRegistry.register(new GutenbergProvider());
  providerRegistry.register(new NasaProvider());
  providerRegistry.register(new MetMuseumProvider());
  providerRegistry.register(new EuropeanaProvider());
  providerRegistry.register(new GdeltProvider());
  providerRegistry.register(new PhotonProvider());
  providerRegistry.register(new OverpassProvider());
}

initProviders();

const defaultState: SearchState = {
  query: '',
  category: 'all',
  filters: { safeSearch: 'moderate' },
  results: [],
  isLoading: false,
  page: 1,
  hasMore: false,
  suggestions: [],
};

export function useSearch() {
  const [state, setState] = useState<SearchState>(defaultState);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => { abortRef.current?.abort(); };
  }, []);

  const search = useCallback(async (query: string, category: SearchCategory, filters: SearchFilters = {}, page = 1) => {
    if (!query.trim()) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState((prev) => ({
      ...prev,
      query,
      category,
      filters: { ...prev.filters, ...filters },
      isLoading: true,
      error: undefined,
      ...(page === 1 ? { results: [], knowledgePanel: undefined } : {}),
      page,
    }));

    try {
      const appSettings = getSettings();
      const mergedFilters = { ...state.filters, safeSearch: appSettings.safeSearch as SearchFilters['safeSearch'], ...filters };
      if (page === 1 && appSettings.searchHistory) {
        addHistoryEntry(query, category).catch(() => {});
      }
      const result = await orchestrateSearch(query, category, mergedFilters, page, controller.signal, (partial) => {
        if (controller.signal.aborted) return;
        setState((prev) => ({
          ...prev,
          results: partial.results,
          knowledgePanel: partial.knowledgePanel ?? prev.knowledgePanel,
          totalResults: partial.totalResults,
          searchTime: partial.searchTime,
          fromCache: false,
          suggestions: partial.suggestions,
          hasMore: partial.hasMore,
        }));
      });

      if (controller.signal.aborted) return;

      setState((prev) => {
        if (page === 1) {
          return {
            ...prev,
            results: result.results,
            knowledgePanel: result.knowledgePanel ?? prev.knowledgePanel,
            totalResults: result.totalResults,
            searchTime: result.searchTime,
            fromCache: result.fromCache,
            suggestions: result.suggestions,
            hasMore: result.hasMore,
            isLoading: false,
            page,
          };
        }
        // Later pages: drop anything already shown (same page or same id); if a page adds
        // nothing new there is no point offering "Show more" again.
        const seenUrls = new Set(prev.results.map((r) => (r.url ? normalizeUrl(r.url) : r.id)));
        const seenIds = new Set(prev.results.map((r) => r.id));
        const fresh = result.results.filter((r) => {
          const key = r.url ? normalizeUrl(r.url) : r.id;
          return !seenUrls.has(key) && !seenIds.has(r.id);
        });
        return {
          ...prev,
          results: [...prev.results, ...fresh],
          totalResults: result.totalResults,
          searchTime: result.searchTime,
          fromCache: result.fromCache,
          hasMore: fresh.length > 0 && result.hasMore,
          isLoading: false,
          page,
        };
      });
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: (err as Error).message ?? 'Search failed',
      }));
    }
  }, [state.filters]);

  const loadMore = useCallback(() => {
    if (!state.isLoading && state.hasMore) {
      search(state.query, state.category, state.filters, state.page + 1);
    }
  }, [search, state]);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    setState(defaultState);
  }, []);

  return { ...state, search, loadMore, clear };
}
