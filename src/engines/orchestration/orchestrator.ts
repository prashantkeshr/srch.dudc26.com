import { providerRegistry } from '../../providers/registry';
import type { SearchCategory, SearchFilters, SearchResult, KnowledgeResult } from '../../types/search';
import type { ProviderSearchResponse } from '../../providers/base/types';
import { WikimediaProvider } from '../../providers/wikimedia';
import { getCached, setCache } from '../../cache/searchCache';
import { SOURCE_TRUST, loadClicks, clickBoost } from '../ranking/signals';

export interface OrchestratorResult {
  results: SearchResult[];
  knowledgePanel?: KnowledgeResult;
  totalResults: number;
  searchTime: number;
  suggestions: string[];
  hasMore: boolean;
  fromCache?: boolean;
}

const RESULTS_PER_PAGE: Record<string, number> = {
  all: 28,
  images: 36,
  videos: 18,
  news: 30,
  maps: 20,
};

const MAX_WAIT = 5000;

export async function orchestrateSearch(
  query: string,
  category: SearchCategory,
  filters: SearchFilters,
  page: number,
  signal?: AbortSignal,
  onProgress?: (partial: OrchestratorResult) => void
): Promise<OrchestratorResult> {
  const cached = await getCached(query, category, page, filters);
  if (cached) {
    return { ...cached, fromCache: true };
  }

  const start = performance.now();
  const providers = providerRegistry.getForCategory(category);

  if (providers.length === 0) {
    return { results: [], totalResults: 0, searchTime: 0, suggestions: [], hasMore: false };
  }

  const pageLimit = RESULTS_PER_PAGE[category] ?? 28;
  const perProvider = Math.max(3, Math.ceil(pageLimit / Math.max(providers.length, 1)));
  const maxWait = category === 'maps' ? 12000 : MAX_WAIT;

  const responses: ProviderSearchResponse[] = [];
  let knowledgePanel: KnowledgeResult | null = null;

  const assemble = (): OrchestratorResult => {
    const allResults: SearchResult[] = [];
    const allSuggestions: string[] = [];
    let totalResults = 0;
    let anyHasMore = false;
    for (const res of responses) {
      allResults.push(...res.results);
      totalResults += res.totalResults ?? res.results.length;
      if (res.hasMore) anyHasMore = true;
      if (res.suggestions) allSuggestions.push(...res.suggestions);
    }
    const rankedAll = rankResults(deduplicateResults(allResults), query);
    const ranked = category === 'all' ? rankedAll : interleaveBySource(rankedAll);
    return {
      results: ranked.slice(0, pageLimit),
      knowledgePanel: knowledgePanel ?? undefined,
      totalResults: Math.max(totalResults, ranked.length),
      searchTime: Math.round(performance.now() - start),
      suggestions: [...new Set(allSuggestions)].slice(0, 8),
      hasMore: ranked.length > pageLimit || anyHasMore,
    };
  };

  // Progressive rendering (first page only): re-rank and emit as each source answers,
  // at most every 200 ms, so the first results show up long before the slowest source.
  let lastEmit = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const emit = () => {
    timer = null;
    lastEmit = performance.now();
    if (!onProgress || signal?.aborted) return;
    const partial = assemble();
    if (partial.results.length > 0) onProgress(partial);
  };
  const scheduleEmit = () => {
    if (!onProgress || page !== 1 || timer) return;
    const wait = Math.max(0, 200 - (performance.now() - lastEmit));
    timer = setTimeout(emit, wait);
  };

  const tasks = providers.map((p) => {
    const run = p
      .search({ query, category, filters, page, pageSize: perProvider, signal })
      .catch((): ProviderSearchResponse => ({ results: [], hasMore: false }));
    const timeout = new Promise<ProviderSearchResponse>((resolve) =>
      setTimeout(() => resolve({ results: [], hasMore: false }), maxWait)
    );
    return Promise.race([run, timeout]).then((res) => {
      responses.push(res);
      scheduleEmit();
    });
  });

  if (category === 'all' && page === 1) {
    const wikiProvider = providerRegistry.get('wikimedia');
    if (wikiProvider instanceof WikimediaProvider) {
      tasks.push(
        wikiProvider
          .getKnowledge(query, signal)
          .catch(() => null)
          .then((k) => { knowledgePanel = k; scheduleEmit(); })
      );
    }
  }

  await Promise.all(tasks);
  if (timer) clearTimeout(timer);

  const result = assemble();

  // A cancelled search only has whatever the fastest providers returned: never cache that.
  if (result.results.length > 0 && !signal?.aborted) {
    const { fromCache: _unused, ...entry } = result;
    void _unused;
    setCache(query, category, page, entry, filters);
  }

  return result;
}

// Media tabs: round-robin across sources (best result of each first) so one big
// source cannot crowd out the rest. Rank order is preserved inside each source.
export function interleaveBySource(ranked: SearchResult[]): SearchResult[] {
  const buckets = new Map<string, SearchResult[]>();
  for (const r of ranked) {
    const list = buckets.get(r.source);
    if (list) list.push(r); else buckets.set(r.source, [r]);
  }
  const queues = Array.from(buckets.values());
  const out: SearchResult[] = [];
  for (let i = 0; out.length < ranked.length; i++) {
    for (const q of queues) if (i < q.length) out.push(q[i]);
  }
  return out;
}

export function deduplicateResults(results: SearchResult[]): SearchResult[] {
  const seen = new Map<string, SearchResult>();
  const sources = new Map<string, Set<string>>();
  for (const r of results) {
    const key = r.url ? normalizeUrl(r.url) : r.title.toLowerCase();
    (sources.get(key) ?? sources.set(key, new Set()).get(key)!).add(r.source);
    const existing = seen.get(key);
    if (!existing || (r.relevanceScore ?? 0) > (existing.relevanceScore ?? 0)) {
      seen.set(key, r);
    }
  }
  // Agreement: the same page surfaced by several independent sources is a strong signal.
  return Array.from(seen.entries()).map(([key, r]) => {
    const agreement = sources.get(key)?.size ?? 1;
    return agreement > 1 ? { ...r, metadata: { ...r.metadata, agreement } } : r;
  });
}

const TRACKING_PARAM = /^(utm_|fbclid$|gclid$|msclkid$|mc_|ref$|ref_src$|source$|igshid$)/i;

export function normalizeUrl(url: string): string {
  try {
    const u = new URL(url);
    // Keep meaningful query strings (watch?v=..., ?id=...) so distinct pages are not merged,
    // but drop tracking parameters so the same page is.
    const params = [...u.searchParams.entries()]
      .filter(([k]) => !TRACKING_PARAM.test(k))
      .sort(([a], [b]) => a.localeCompare(b));
    const query = params.length ? `?${params.map(([k, v]) => `${k}=${v}`).join('&')}` : '';
    return `${u.hostname.replace(/^www\./, '')}${u.pathname}`.replace(/\/$/, '').toLowerCase() + query.toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

export function rankResults(results: SearchResult[], query: string): SearchResult[] {
  const queryLower = query.toLowerCase();
  const queryTerms = queryLower.split(/\s+/).filter(Boolean);
  const clicks = loadClicks();

  return results
    .map((r) => {
      let score = r.relevanceScore ?? 0.5;
      const title = r.title.toLowerCase();
      const desc = (r.description ?? '').toLowerCase();

      // Exact title match = strongest signal
      if (title === queryLower) score += 0.4;
      else if (title.includes(queryLower)) score += 0.3;
      else {
        const matchedTerms = queryTerms.filter((t) => title.includes(t));
        score += (matchedTerms.length / queryTerms.length) * 0.2;
      }

      // Description match
      if (desc.includes(queryLower)) score += 0.1;
      else {
        const descMatches = queryTerms.filter((t) => desc.includes(t));
        score += (descMatches.length / queryTerms.length) * 0.05;
      }

      // Quality/popularity signals from providers (stars, upvotes, etc.)
      if (r.qualityScore) score += r.qualityScore * 0.15;

      // Freshness boost
      if (r.publishedAt) {
        const age = Date.now() - new Date(r.publishedAt).getTime();
        const daysSince = age / (1000 * 60 * 60 * 24);
        if (daysSince < 3) score += 0.08;
        else if (daysSince < 7) score += 0.05;
        else if (daysSince < 30) score += 0.02;
      }

      // Source trust, cross-source agreement, and the user's own on-device click history
      score += SOURCE_TRUST[r.source] ?? 0;
      const agreement = Number((r.metadata as { agreement?: number } | undefined)?.agreement ?? 1);
      if (agreement > 1) score += Math.min(0.15, (agreement - 1) * 0.07);
      score += clickBoost(clicks, r.url);

      // Authoritative domain boost
      if (r.url) {
        try {
          const host = new URL(r.url).hostname.replace(/^www\./, '');
          if (AUTHORITY_DOMAINS.has(host)) score += 0.1;
        } catch { /* ignore */ }
      }

      return { ...r, relevanceScore: Math.min(score, 1) };
    })
    .sort((a, b) => (b.relevanceScore ?? 0) - (a.relevanceScore ?? 0));
}

const AUTHORITY_DOMAINS = new Set([
  'en.wikipedia.org',
  'stackoverflow.com',
  'github.com',
  'developer.mozilla.org',
  'learn.microsoft.com',
  'reactjs.org',
  'react.dev',
  'nodejs.org',
  'python.org',
  'docs.python.org',
  'medium.com',
  'dev.to',
  'freecodecamp.org',
  'geeksforgeeks.org',
  'w3schools.com',
  'bbc.com',
  'reuters.com',
  'theguardian.com',
  'nature.com',
  'arxiv.org',
  'reddit.com',
  'openlibrary.org',
  'semanticscholar.org',
  'musicbrainz.org',
  'commons.wikimedia.org',
  'en.wikivoyage.org',
  'lobste.rs',
  'openstreetmap.org',
  'doi.org',
  'scholar.google.com',
  'nytimes.com',
  'washingtonpost.com',
  'apnews.com',
  'cnn.com',
  'aljazeera.com',
  'dw.com',
  'nhk.or.jp',
  'abc.net.au',
  'thehindu.com',
  'wired.com',
  'arstechnica.com',
  'techcrunch.com',
  'hackernews.com',
  'quora.com',
  'coursera.org',
  'khanacademy.org',
  'edx.org',
  'mit.edu',
  'stanford.edu',
  'harvard.edu',
  'ox.ac.uk',
  'cam.ac.uk',
]);
