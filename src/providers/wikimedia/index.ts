import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult, KnowledgeResult } from '../../types/search';

export class WikimediaProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'wikimedia',
    name: 'Wikipedia',
    enabled: true,
    baseUrl: 'https://en.wikipedia.org',
    timeout: 6000,
    categories: ['all', 'knowledge'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, signal } = params;
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*&srlimit=5&srprop=snippet|titlesnippet|timestamp`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) throw new Error(`Wikipedia returned ${res.status}`);
      const data = await res.json();
      const items = data.query?.search ?? [];

      const results: SearchResult[] = items.map((item: Record<string, unknown>, i: number): SearchResult => {
        const title = String(item.title ?? '');
        const rawSnippet = String(item.snippet ?? '').replace(/<[^>]*>/g, '');
        const doc = new DOMParser().parseFromString(rawSnippet, 'text/html');
        const snippet = doc.body.textContent ?? rawSnippet;
        return {
          id: `wiki-${i}`,
          title,
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
          displayUrl: `en.wikipedia.org › wiki › ${title}`,
          description: snippet,
          category: 'knowledge',
          source: 'wikimedia',
          sourceName: 'Wikipedia',
          publishedAt: item.timestamp ? String(item.timestamp) : undefined,
          isLocal: false,
          isSponsored: false,
          relevanceScore: 0.9 - i * 0.05,
          qualityScore: 0.85,
        };
      });

      return { results, totalResults: data.query?.searchinfo?.totalhits, hasMore: items.length >= 5 };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async getKnowledge(query: string, signal?: AbortSignal): Promise<KnowledgeResult | null> {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query.replace(/ /g, '_'))}`;
    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal, headers: { Accept: 'application/json' } });
      if (!res.ok) return null;
      const data = await res.json();
      if (data.type === 'disambiguation' || !data.extract) return null;

      return {
        title: data.title ?? query,
        subtitle: data.description,
        description: data.extract,
        imageUrl: data.thumbnail?.source,
        source: { name: 'Wikipedia', url: data.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(query)}` },
      };
    } catch {
      return null;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://en.wikipedia.org/w/api.php?action=query&meta=siteinfo&format=json&origin=*', {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
