import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class ArchiveOrgProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'archiveorg',
    name: 'Internet Archive',
    enabled: true,
    baseUrl: 'https://archive.org',
    timeout: 8000,
    categories: ['all', 'videos', 'news'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal, category } = params;
    const rows = 10;
    const start = (page - 1) * rows;

    let mediatype = '';
    if (category === 'videos') mediatype = ' AND mediatype:movies';
    else if (category === 'news') mediatype = ' AND mediatype:texts AND collection:newspaper*';

    const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query + mediatype)}&fl=identifier,title,description,mediatype,date,creator,downloads&sort=downloads+desc&output=json&rows=${rows}&page=${page}&start=${start}`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 8000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) throw new Error(`Archive.org returned ${res.status}`);
      const data = await res.json();

      const docs = data.response?.docs ?? [];
      const totalResults = data.response?.numFound ?? 0;

      const results: SearchResult[] = docs.map((doc: Record<string, unknown>, i: number): SearchResult => {
        const identifier = String(doc.identifier ?? '');
        const itemUrl = `https://archive.org/details/${identifier}`;
        const desc = doc.description
          ? String(Array.isArray(doc.description) ? doc.description[0] : doc.description).substring(0, 300)
          : '';

        return {
          id: `archive-${page}-${i}`,
          title: String(doc.title ?? identifier),
          url: itemUrl,
          displayUrl: itemUrl,
          description: desc,
          category: category,
          source: 'archiveorg',
          sourceName: 'Internet Archive',
          favicon: 'https://archive.org/favicon.ico',
          publishedAt: doc.date ? String(doc.date) : undefined,
          thumbnailUrl: `https://archive.org/services/img/${identifier}`,
          relevanceScore: 0.6 - i * 0.03,
          isLocal: false,
          isSponsored: false,
        };
      });

      return {
        results,
        totalResults,
        hasMore: start + rows < totalResults,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://archive.org/advancedsearch.php?q=test&output=json&rows=1', {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
