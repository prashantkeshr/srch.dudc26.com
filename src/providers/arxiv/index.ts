import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class ArxivProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'arxiv',
    name: 'arXiv',
    enabled: true,
    baseUrl: 'https://export.arxiv.org',
    timeout: 6000,
    categories: ['all'],
  };

  private scienceTerms = /\b(arxiv|preprint|physics|mathematics|math|quantum|relativity|cosmology|astrophysics|particle|nuclear|condensed\s?matter|machine\s?learning|deep\s?learning|neural\s?network|ai\s|artificial\s?intelligence|natural\s?language|computer\s?science|cs\.|stat\.|optimization|probability|statistics|topology|algebra|geometry|differential|equation|theorem|proof|conjecture|manifold|tensor|matrix|eigenvalue|gradient|backpropagation|transformer|attention\s?mechanism|diffusion\s?model|reinforcement\s?learning|generative|adversarial)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.scienceTerms.test(query)) return { results: [], hasMore: false };

    const url = `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(query)}&start=0&max_results=4&sortBy=relevance&sortOrder=descending`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) return { results: [], hasMore: false };
      const text = await res.text();

      const entries = text.split('<entry>').slice(1);
      const results: SearchResult[] = entries.slice(0, 4).map((entry, i): SearchResult => {
        const getTag = (tag: string) => {
          const match = entry.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
          return match?.[1]?.trim() ?? '';
        };

        const title = getTag('title').replace(/\s+/g, ' ');
        const summary = getTag('summary').replace(/\s+/g, ' ').slice(0, 200);
        const id = getTag('id');
        const published = getTag('published').slice(0, 10);

        const authorMatches = entry.match(/<name>([^<]+)<\/name>/g) ?? [];
        const authors = authorMatches.slice(0, 3).map(m => m.replace(/<\/?name>/g, '')).join(', ');

        const categoryMatch = entry.match(/term="([^"]+)"/);
        const category = categoryMatch?.[1] ?? '';

        return {
          id: `arxiv-${i}`,
          title,
          url: id.replace('http:', 'https:'),
          displayUrl: `arxiv.org · ${category}`,
          description: `${authors}${published ? ' · ' + published : ''}\n${summary}...`,
          category: 'all',
          source: 'arxiv',
          sourceName: 'arXiv',
          favicon: 'https://arxiv.org/favicon.ico',
          relevanceScore: 0.63 - i * 0.03,
          isLocal: false,
          isSponsored: false,
        };
      });

      return { results, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://export.arxiv.org/api/query?search_query=test&max_results=1', { signal: AbortSignal.timeout(5000) });
      return res.ok;
    } catch { return false; }
  }
}
