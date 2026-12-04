import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class WikidataProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'wikidata',
    name: 'Wikidata',
    enabled: true,
    baseUrl: 'https://www.wikidata.org',
    timeout: 6000,
    categories: ['all'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, signal } = params;
    if (params.page > 1) return { results: [], hasMore: false };

    const url = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=en&format=json&origin=*&limit=5&type=item`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) throw new Error(`Wikidata returned ${res.status}`);
      const data = await res.json();

      const entities = data.search ?? [];
      const results: SearchResult[] = entities.map((entity: Record<string, unknown>, i: number): SearchResult => {
        const entityUrl = String(entity.concepturi ?? entity.url ?? '');
        return {
          id: `wikidata-${i}`,
          title: String(entity.label ?? ''),
          url: entityUrl,
          displayUrl: entityUrl,
          description: String(entity.description ?? 'Wikidata entity'),
          category: 'all',
          source: 'wikidata',
          sourceName: 'Wikidata',
          relevanceScore: 0.5 - i * 0.05,
          isLocal: false,
          isSponsored: false,
        };
      });

      return {
        results,
        totalResults: results.length,
        hasMore: false,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://www.wikidata.org/w/api.php?action=wbsearchentities&search=test&language=en&format=json&origin=*&limit=1', {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
