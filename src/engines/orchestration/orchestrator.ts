import { providerRegistry } from '../../providers/registry';
import type { SearchCategory, SearchFilters, SearchResult, KnowledgeResult } from '../../types/search';
import type { ProviderSearchResponse } from '../../providers/base/types';
import { WikimediaProvider } from '../../providers/wikimedia';
import { getCached, setCache } from '../../cache/searchCache';

interface OrchestratorResult {
  results: SearchResult[];
  knowledgePanel?: KnowledgeResult;
  totalResults: number;
  searchTime: number;
  suggestions: string[];
  hasMore: boolean;
  fromCache?: boolean;
}

export async function orchestrateSearch(
  query: string,
  category: SearchCategory,
  filters: SearchFilters,
  page: number,
  signal?: AbortSignal
): Promise<OrchestratorResult> {
  const cached = await getCached(query, category, page);
  if (cached) {
    return { ...cached, fromCache: true };
  }

  const start = performance.now();
  const providers = providerRegistry.getForCategory(category);

  if (providers.length === 0) {
    return { results: [], totalResults: 0, searchTime: 0, suggestions: [], hasMore: false };
  }

  const searchPromises = providers.map((p) =>
    p.search({ query, category, filters, page, pageSize: 20, signal }).catch((): ProviderSearchResponse => ({
      results: [],
      hasMore: false,
    }))
  );

  let knowledgePromise: Promise<KnowledgeResult | null> = Promise.resolve(null);
  if (category === 'all' && page === 1) {
    const wikiProvider = providerRegistry.get('wikimedia');
    if (wikiProvider instanceof WikimediaProvider) {
      knowledgePromise = wikiProvider.getKnowledge(query, signal).catch(() => null);
    }
  }

  const MAX_WAIT = 5000;
  const settled = await Promise.all([
    Promise.all(searchPromises.map((p) =>
      Promise.race([p, new Promise<ProviderSearchResponse>((resolve) => setTimeout(() => resolve({ results: [], hasMore: false }), MAX_WAIT))])
    )),
    knowledgePromise,
  ]);
  const [responses, knowledgePanel] = settled;

  const allResults: SearchResult[] = [];
  const allSuggestions: string[] = [];
  let totalResults = 0;
  let hasMore = false;

  for (const res of responses) {
    allResults.push(...res.results);
    totalResults += res.totalResults ?? res.results.length;
    if (res.hasMore) hasMore = true;
    if (res.suggestions) allSuggestions.push(...res.suggestions);
  }

  const deduplicated = deduplicateResults(allResults);
  const ranked = rankResults(deduplicated, query);
  const searchTime = Math.round(performance.now() - start);
  const uniqueSuggestions = [...new Set(allSuggestions)].slice(0, 8);

  const result: OrchestratorResult = {
    results: ranked,
    knowledgePanel: knowledgePanel ?? undefined,
    totalResults,
    searchTime,
    suggestions: uniqueSuggestions,
    hasMore,
  };

  if (ranked.length > 0) {
    setCache(query, category, page, {
      results: ranked,
      knowledgePanel: knowledgePanel ?? undefined,
      totalResults,
      searchTime,
      suggestions: uniqueSuggestions,
      hasMore,
    });
  }

  return result;
}

function deduplicateResults(results: SearchResult[]): SearchResult[] {
  const seen = new Map<string, SearchResult>();
  for (const r of results) {
    const key = r.url ? normalizeUrl(r.url) : r.title.toLowerCase();
    const existing = seen.get(key);
    if (!existing || (r.relevanceScore ?? 0) > (existing.relevanceScore ?? 0)) {
      seen.set(key, r);
    }
  }
  return Array.from(seen.values());
}

function normalizeUrl(url: string): string {
  try {
    const u = new URL(url);
    return `${u.hostname}${u.pathname}`.replace(/\/$/, '').toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

function rankResults(results: SearchResult[], query: string): SearchResult[] {
  const queryLower = query.toLowerCase();
  const queryTerms = queryLower.split(/\s+/);

  return results
    .map((r) => {
      let score = r.relevanceScore ?? 0.5;
      const title = r.title.toLowerCase();
      const desc = (r.description ?? '').toLowerCase();

      if (title.includes(queryLower)) score += 0.3;
      else {
        const matchedTerms = queryTerms.filter((t) => title.includes(t));
        score += (matchedTerms.length / queryTerms.length) * 0.2;
      }

      if (desc.includes(queryLower)) score += 0.1;
      if (r.qualityScore) score += r.qualityScore * 0.1;
      if (r.publishedAt) {
        const age = Date.now() - new Date(r.publishedAt).getTime();
        const daysSince = age / (1000 * 60 * 60 * 24);
        if (daysSince < 7) score += 0.05;
        else if (daysSince < 30) score += 0.02;
      }

      return { ...r, relevanceScore: Math.min(score, 1) };
    })
    .sort((a, b) => (b.relevanceScore ?? 0) - (a.relevanceScore ?? 0));
}
