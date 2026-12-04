import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class HackerNewsProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'hackernews',
    name: 'Hacker News',
    enabled: true,
    baseUrl: 'https://hn.algolia.com',
    timeout: 6000,
    categories: ['all', 'news'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal, category } = params;
    if (page > 3) return { results: [], hasMore: false };

    const hitsPerPage = category === 'news' ? 10 : 5;
    const tags = category === 'news' ? 'story' : '(story,comment)';
    const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=${tags}&hitsPerPage=${hitsPerPage}&page=${page - 1}`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) throw new Error(`HN returned ${res.status}`);
      const data = await res.json();

      const hits = data.hits ?? [];
      const results: SearchResult[] = hits.map((hit: Record<string, unknown>, i: number): SearchResult => {
        const storyUrl = hit.url ? String(hit.url) : `https://news.ycombinator.com/item?id=${hit.objectID}`;
        const title = String(hit.title ?? hit.story_title ?? '');
        const points = Number(hit.points ?? 0);
        const comments = Number(hit.num_comments ?? 0);
        const desc = hit.url
          ? `${points} points · ${comments} comments on Hacker News`
          : String(hit.comment_text ?? '').replace(/<[^>]*>/g, '').substring(0, 200);

        return {
          id: `hn-${page}-${i}`,
          title: title || `HN Discussion #${hit.objectID}`,
          url: storyUrl,
          displayUrl: storyUrl,
          description: desc,
          category: category,
          source: 'hackernews',
          sourceName: 'Hacker News',
          favicon: 'https://news.ycombinator.com/favicon.ico',
          publishedAt: hit.created_at ? String(hit.created_at) : undefined,
          relevanceScore: category === 'news' ? 0.7 - i * 0.03 : 0.55 - i * 0.03,
          isLocal: false,
          isSponsored: false,
        };
      });

      return {
        results,
        totalResults: data.nbHits ?? results.length,
        hasMore: (data.page ?? 0) < (data.nbPages ?? 1) - 1,
        suggestions: [],
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://hn.algolia.com/api/v1/search?query=test&hitsPerPage=1', {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
