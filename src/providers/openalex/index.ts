import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';
import { getJson } from '../base/http';

const ACADEMIC = /\b(research|study|studies|paper|papers|journal|thesis|dissertation|review|meta-?analysis|theory|hypothesis|experiment|clinical|trial|science|scientific|climate|genome|protein|algorithm|model|effects?\s+of|impact\s+of|analysis|survey|neuroscience|biology|chemistry|physics|economics|psychology|sociology|epidemiology)\b/i;

export class OpenAlexProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'openalex',
    name: 'OpenAlex',
    enabled: true,
    baseUrl: 'https://api.openalex.org',
    timeout: 6000,
    categories: ['all'],
  };

  async search({ query, page, signal }: ProviderSearchParams): Promise<ProviderSearchResponse> {
    if (page > 1 || !ACADEMIC.test(query)) return { results: [], hasMore: false };
    const url = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=4&select=id,title,doi,publication_year,cited_by_count,primary_location,authorships`;
    const data = await getJson(url, signal, this.config.timeout);
    const results: SearchResult[] = (data?.results ?? []).map((w: Record<string, any>, i: number): SearchResult => {
      const authors = (w.authorships ?? []).slice(0, 3).map((a: any) => a.author?.display_name).filter(Boolean).join(', ');
      const venue = w.primary_location?.source?.display_name;
      const cites = Number(w.cited_by_count ?? 0);
      return {
        id: `openalex-${i}`,
        title: String(w.title ?? 'Untitled'),
        url: String(w.doi ?? w.id ?? ''),
        displayUrl: 'openalex.org',
        description: [authors, venue, w.publication_year, cites ? `${cites.toLocaleString()} citations` : ''].filter(Boolean).join(' · '),
        category: 'all',
        source: 'openalex',
        sourceName: 'OpenAlex',
        favicon: 'https://www.google.com/s2/favicons?domain=openalex.org&sz=32',
        publishedAt: w.publication_year ? `${w.publication_year}-01-01` : undefined,
        relevanceScore: 0.56 - i * 0.02,
        qualityScore: Math.min(1, Math.log10(1 + cites) / 4),
        isLocal: false,
        isSponsored: false,
      };
    }).filter((r: SearchResult) => r.url);
    return { results, hasMore: false };
  }

  async healthCheck(): Promise<boolean> {
    return (await getJson('https://api.openalex.org/works?per-page=1', undefined, 4000)) !== null;
  }
}
