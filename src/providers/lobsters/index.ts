import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class LobstersProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'lobsters',
    name: 'Lobsters',
    enabled: true,
    baseUrl: 'https://lobste.rs',
    timeout: 5000,
    categories: ['all'],
  };

  private techTerms = /\b(programming|software|hardware|linux|unix|bsd|rust|go|golang|haskell|erlang|elixir|ruby|python|javascript|typescript|c\+\+|compiler|kernel|operating\s?system|distributed|systems|security|cryptography|network|protocol|database|algorithm|open\s?source|oss|foss|privacy|encryption|terminal|shell|vim|emacs|functional|performance|optimization|concurrency|parallel|embedded|firmware|fpga|assembly|lowlevel|low.?level)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.techTerms.test(query)) return { results: [], hasMore: false };

    const url = `https://lobste.rs/search.json?q=${encodeURIComponent(query)}&page=1&what=stories`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) return { results: [], hasMore: false };
      const stories: Array<Record<string, unknown>> = await res.json();

      const results: SearchResult[] = stories.slice(0, 4).map((s, i): SearchResult => {
        const title = String(s.title ?? '');
        const storyUrl = String(s.url || s.short_id_url || '');
        const score = s.score as number ?? 0;
        const comments = s.comment_count as number ?? 0;
        const user = (s.submitter_user as Record<string, unknown>)?.username ?? s.submitter_user ?? '';
        const tags = (s.tags as string[])?.join(', ') ?? '';
        const created = s.created_at ? new Date(s.created_at as string).toLocaleDateString() : '';

        return {
          id: `lob-${i}`,
          title,
          url: storyUrl || `https://lobste.rs`,
          displayUrl: storyUrl ? new URL(storyUrl).hostname : 'lobste.rs',
          description: `${score} points · ${comments} comments${user ? ' · by ' + user : ''}${created ? ' · ' + created : ''}${tags ? ' · ' + tags : ''}`,
          category: 'all',
          source: 'lobsters',
          sourceName: 'Lobsters',
          favicon: 'https://lobste.rs/favicon.ico',
          relevanceScore: 0.54 - i * 0.03,
          qualityScore: Math.min(1, score / 100),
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
      const res = await fetch('https://lobste.rs/newest.json', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
