import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class SemanticScholarProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'semanticscholar',
    name: 'Semantic Scholar',
    enabled: true,
    baseUrl: 'https://api.semanticscholar.org',
    timeout: 5000,
    categories: ['all'],
  };

  private academicTerms = /\b(research|paper|study|journal|academic|scholar|thesis|dissertation|citation|peer.?review|arxiv|pubmed|doi|abstract|hypothesis|methodology|findings|experiment|analysis|literature|review|meta.?analysis|systematic|clinical|trial)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.academicTerms.test(query)) return { results: [], hasMore: false };

    const url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&limit=5&fields=title,authors,year,abstract,citationCount,url,venue`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const papers = data.data ?? [];
      const results: SearchResult[] = papers.map((p: Record<string, unknown>, i: number): SearchResult => {
        const title = String(p.title ?? '');
        const authors = (p.authors as Array<{ name: string }> | undefined)?.slice(0, 3).map(a => a.name).join(', ') ?? '';
        const year = p.year ? ` (${p.year})` : '';
        const venue = p.venue ? ` — ${p.venue}` : '';
        const citations = p.citationCount ? `${p.citationCount} citations` : '';
        const abstract = p.abstract ? String(p.abstract).slice(0, 200) : '';

        return {
          id: `ss-${i}`,
          title,
          url: String(p.url ?? `https://www.semanticscholar.org/`),
          displayUrl: 'semanticscholar.org',
          description: `${authors}${year}${venue}${citations ? ' · ' + citations : ''}${abstract ? '\n' + abstract + '...' : ''}`,
          category: 'all',
          source: 'semanticscholar',
          sourceName: 'Semantic Scholar',
          favicon: 'https://www.semanticscholar.org/img/semantic_scholar_research_tool_round.png',
          relevanceScore: 0.65 - i * 0.03,
          qualityScore: Math.min(1, (p.citationCount as number ?? 0) / 500),
          isLocal: false,
          isSponsored: false,
        };
      });

      return { results, totalResults: data.total ?? results.length, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://api.semanticscholar.org/graph/v1/paper/search?query=test&limit=1', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
