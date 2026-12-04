import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class StackExchangeProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'stackexchange',
    name: 'StackExchange',
    enabled: true,
    baseUrl: 'https://api.stackexchange.com',
    timeout: 6000,
    categories: ['all'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 3) return { results: [], hasMore: false };

    const url = `https://api.stackexchange.com/2.3/search/excerpts?order=desc&sort=relevance&q=${encodeURIComponent(query)}&site=stackoverflow&pagesize=5&page=${page}&filter=default`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) throw new Error(`StackExchange returned ${res.status}`);
      const data = await res.json();

      const items = data.items ?? [];
      const results: SearchResult[] = items.map((item: Record<string, unknown>, i: number): SearchResult => {
        const questionId = item.question_id ?? item.answer_id;
        const itemUrl = `https://stackoverflow.com/questions/${questionId}`;
        const title = String(item.title ?? '').replace(/&#(\d+);/g, (_, c) => String.fromCharCode(Number(c))).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
        const excerpt = String(item.excerpt ?? '').replace(/<[^>]*>/g, '').substring(0, 200);

        return {
          id: `se-${page}-${i}`,
          title,
          url: itemUrl,
          displayUrl: itemUrl,
          description: excerpt,
          category: 'all',
          source: 'stackexchange',
          sourceName: 'Stack Overflow',
          favicon: 'https://cdn.sstatic.net/Sites/stackoverflow/Img/favicon.ico',
          publishedAt: item.creation_date ? new Date(Number(item.creation_date) * 1000).toISOString() : undefined,
          relevanceScore: 0.65 - i * 0.03,
          isLocal: false,
          isSponsored: false,
        };
      });

      return {
        results,
        totalResults: data.total ?? results.length,
        hasMore: data.has_more ?? false,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://api.stackexchange.com/2.3/info?site=stackoverflow', {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
