import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class DevToProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'devto',
    name: 'DEV Community',
    enabled: true,
    baseUrl: 'https://dev.to',
    timeout: 5000,
    categories: ['all'],
  };

  private devTerms = /\b(programming|developer|code|coding|javascript|typescript|python|react|vue|angular|node|css|html|web\s?dev|frontend|backend|fullstack|api|database|deploy|docker|kubernetes|git|linux|tutorial|beginner|advanced|framework|library|npm|package|debug|algorithm|data\s?structure|software|engineer|devops|cloud|aws|azure|gcp)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.devTerms.test(query)) return { results: [], hasMore: false };

    const url = `https://dev.to/api/articles?per_page=5&page=1&tag=${encodeURIComponent(query.split(/\s+/)[0].toLowerCase())}`;
    const searchUrl = `https://dev.to/search/feed_content?per_page=5&page=0&search_fields=${encodeURIComponent(query)}&class_name=Article`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

      let articles: Array<Record<string, unknown>> = [];

      try {
        const res = await fetch(searchUrl, { signal: combinedSignal });
        if (res.ok) {
          const data = await res.json();
          articles = data.result ?? [];
        }
      } catch {
        const res = await fetch(url, { signal: combinedSignal });
        if (res.ok) articles = await res.json();
      }

      const results: SearchResult[] = articles.slice(0, 5).map((a: Record<string, unknown>, i: number): SearchResult => {
        const title = String(a.title ?? '');
        const path = a.path ?? a.slug ?? '';
        const user = (a.user as Record<string, unknown>)?.name ?? a.user_id ?? '';
        const reactions = a.public_reactions_count ?? a.positive_reactions_count ?? 0;
        const comments = a.comments_count ?? 0;
        const tags = (a.tag_list as string[] | undefined)?.slice(0, 3).join(', ') ?? '';
        const readTime = a.reading_time_minutes ? `${a.reading_time_minutes} min read` : '';

        return {
          id: `devto-${i}`,
          title,
          url: path ? `https://dev.to${path}` : `https://dev.to`,
          displayUrl: `dev.to${path}`,
          description: `${user ? 'by ' + user + ' · ' : ''}${reactions ? reactions + ' reactions · ' : ''}${comments ? comments + ' comments · ' : ''}${readTime}${tags ? ' · #' + tags : ''}`,
          category: 'all',
          source: 'devto',
          sourceName: 'DEV Community',
          favicon: 'https://dev.to/favicon.ico',
          relevanceScore: 0.58 - i * 0.03,
          qualityScore: Math.min(1, (reactions as number) / 200),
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
      const res = await fetch('https://dev.to/api/articles?per_page=1', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
