import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class OpenLibraryProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'openlibrary',
    name: 'Open Library',
    enabled: true,
    baseUrl: 'https://openlibrary.org',
    timeout: 5000,
    categories: ['all'],
  };

  private bookTerms = /\b(book|books|novel|author|read|reading|literature|fiction|nonfiction|biography|memoir|poetry|textbook|ebook|isbn|publish|edition|bestseller|library|chapter|volume)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.bookTerms.test(query)) return { results: [], hasMore: false };

    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=5&fields=key,title,author_name,first_publish_year,cover_i,subject,edition_count`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const docs = data.docs ?? [];
      const results: SearchResult[] = docs.map((doc: Record<string, unknown>, i: number): SearchResult => {
        const title = String(doc.title ?? '');
        const authors = (doc.author_name as string[] | undefined)?.slice(0, 2).join(', ') ?? 'Unknown';
        const year = doc.first_publish_year ? ` (${doc.first_publish_year})` : '';
        const editions = doc.edition_count ? `${doc.edition_count} editions` : '';
        const coverId = doc.cover_i;
        const thumb = coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : undefined;

        return {
          id: `ol-${i}`,
          title: `${title} — ${authors}`,
          url: `https://openlibrary.org${doc.key}`,
          displayUrl: `openlibrary.org${doc.key}`,
          description: `${authors}${year}${editions ? ' · ' + editions : ''}`,
          category: 'all',
          source: 'openlibrary',
          sourceName: 'Open Library',
          favicon: 'https://openlibrary.org/static/images/openlibrary-128x128.png',
          thumbnailUrl: thumb,
          relevanceScore: 0.62 - i * 0.03,
          isLocal: false,
          isSponsored: false,
        };
      });

      return { results, totalResults: data.numFound ?? results.length, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://openlibrary.org/search.json?q=test&limit=1', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
