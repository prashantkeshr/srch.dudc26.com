import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class CrossRefProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'crossref',
    name: 'CrossRef',
    enabled: true,
    baseUrl: 'https://api.crossref.org',
    timeout: 5000,
    categories: ['all'],
  };

  private academicTerms = /\b(research|paper|study|journal|academic|doi|publication|article|review|meta.?analysis|clinical|trial|proceedings|conference|volume|issue|peer|cited|citation|bibliography|abstract|preprint)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.academicTerms.test(query)) return { results: [], hasMore: false };

    const url = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=4&sort=relevance&order=desc`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal, headers: { 'Accept': 'application/json' } });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const items = data.message?.items ?? [];
      const results: SearchResult[] = items.map((item: Record<string, unknown>, i: number): SearchResult => {
        const titles = item.title as string[] | undefined;
        const title = titles?.[0] ?? 'Untitled';
        const authors = (item.author as Array<{ given?: string; family?: string }> | undefined)
          ?.slice(0, 3).map(a => `${a.given ?? ''} ${a.family ?? ''}`.trim()).join(', ') ?? '';
        const dateParts = ((item.published as Record<string, unknown>)?.['date-parts'] as number[][] | undefined);
        const year = dateParts?.[0]?.[0] ?? '';
        const doi = item.DOI ? String(item.DOI) : '';
        const journal = item['container-title'] as string[] | undefined;
        const venue = journal?.[0] ?? '';
        const cited = item['is-referenced-by-count'] ?? 0;

        return {
          id: `crossref-${i}`,
          title: String(title),
          url: doi ? `https://doi.org/${doi}` : '#',
          displayUrl: doi ? `doi.org/${doi}` : 'crossref.org',
          description: `${authors}${year ? ' (' + year + ')' : ''}${venue ? ' — ' + venue : ''}${cited ? ' · Cited by ' + cited : ''}`,
          category: 'all',
          source: 'crossref',
          sourceName: 'CrossRef',
          favicon: 'https://www.crossref.org/favicon.ico',
          relevanceScore: 0.60 - i * 0.03,
          qualityScore: Math.min(1, (cited as number) / 300),
          isLocal: false,
          isSponsored: false,
        };
      });

      return { results, totalResults: data.message?.['total-results'] ?? results.length, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://api.crossref.org/works?query=test&rows=1', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
