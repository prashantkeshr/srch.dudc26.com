import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class WikivoyageProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'wikivoyage',
    name: 'Wikivoyage',
    enabled: true,
    baseUrl: 'https://en.wikivoyage.org',
    timeout: 5000,
    categories: ['all'],
  };

  private travelTerms = /\b(travel|trip|visit|tour|tourist|tourism|vacation|holiday|flight|hotel|hostel|resort|beach|backpack|itinerary|passport|visa|customs|immigration|airport|destination|sightseeing|attraction|explore|adventure|cruise|camping|hiking|trek|pilgrimage|road\s?trip|budget\s?travel|luxury|resort|spa|island|tropical|safari|snorkel|scuba|diving|surfing)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.travelTerms.test(query)) return { results: [], hasMore: false };

    const url = `https://en.wikivoyage.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=4&format=json&origin=*`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const items = data.query?.search ?? [];
      const results: SearchResult[] = items.map((item: Record<string, unknown>, i: number): SearchResult => {
        const title = String(item.title ?? '');
        const snippet = String(item.snippet ?? '').replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
        const pageUrl = `https://en.wikivoyage.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

        return {
          id: `wv-${i}`,
          title: `${title} — Travel Guide`,
          url: pageUrl,
          displayUrl: `en.wikivoyage.org/wiki/${title.replace(/ /g, '_')}`,
          description: snippet,
          category: 'all',
          source: 'wikivoyage',
          sourceName: 'Wikivoyage',
          favicon: 'https://en.wikivoyage.org/favicon.ico',
          relevanceScore: 0.56 - i * 0.03,
          isLocal: false,
          isSponsored: false,
        };
      });

      return { results, totalResults: data.query?.searchinfo?.totalhits ?? results.length, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://en.wikivoyage.org/w/api.php?action=query&list=search&srsearch=test&srlimit=1&format=json&origin=*', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
