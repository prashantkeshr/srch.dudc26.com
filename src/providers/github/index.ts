import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class GitHubProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'github',
    name: 'GitHub',
    enabled: true,
    baseUrl: 'https://api.github.com',
    timeout: 6000,
    categories: ['all'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 2) return { results: [], hasMore: false };

    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=5&page=${page}`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, {
        signal: combinedSignal,
        headers: { Accept: 'application/vnd.github.v3+json' },
      });
      if (!res.ok) throw new Error(`GitHub returned ${res.status}`);
      const data = await res.json();

      const items = data.items ?? [];
      const results: SearchResult[] = items.map((repo: Record<string, unknown>, i: number): SearchResult => {
        const stars = Number(repo.stargazers_count ?? 0);
        const lang = repo.language ? String(repo.language) : '';
        const starsStr = stars >= 1000 ? `${(stars / 1000).toFixed(1)}k` : String(stars);
        const meta = [starsStr + ' stars', lang].filter(Boolean).join(' · ');

        return {
          id: `gh-${page}-${i}`,
          title: String(repo.full_name ?? ''),
          url: String(repo.html_url ?? ''),
          displayUrl: String(repo.html_url ?? ''),
          description: `${meta} — ${String(repo.description ?? '')}`,
          category: 'all',
          source: 'github',
          sourceName: 'GitHub',
          favicon: 'https://github.com/favicon.ico',
          publishedAt: repo.updated_at ? String(repo.updated_at) : undefined,
          relevanceScore: 0.6 - i * 0.03,
          isLocal: false,
          isSponsored: false,
        };
      });

      return {
        results,
        totalResults: Math.min(data.total_count ?? results.length, 1000),
        hasMore: items.length >= 5 && page < 2,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://api.github.com/zen', { signal: AbortSignal.timeout(5000) });
      return res.ok;
    } catch {
      return false;
    }
  }
}
