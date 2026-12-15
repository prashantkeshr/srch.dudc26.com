import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class RedditProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'reddit',
    name: 'Reddit',
    enabled: true,
    baseUrl: 'https://www.reddit.com',
    timeout: 6000,
    categories: ['all', 'news'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal, category } = params;
    if (page > 2) return { results: [], hasMore: false };

    const limit = category === 'news' ? 8 : 5;
    const sort = category === 'news' ? 'new' : 'relevance';
    const after = page > 1 ? `&count=${(page - 1) * limit}` : '';
    const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(query)}&sort=${sort}&limit=${limit}&raw_json=1${after}`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) throw new Error(`Reddit returned ${res.status}`);
      const data = await res.json();

      const posts = data?.data?.children ?? [];
      const results: SearchResult[] = posts.map((child: Record<string, unknown>, i: number): SearchResult => {
        const post = child.data as Record<string, unknown>;
        const ups = Number(post.ups ?? 0);
        const comments = Number(post.num_comments ?? 0);
        const subreddit = String(post.subreddit_name_prefixed ?? '');
        const upsStr = ups >= 1000 ? `${(ups / 1000).toFixed(1)}k` : String(ups);

        return {
          id: `reddit-${page}-${i}`,
          title: String(post.title ?? ''),
          url: `https://www.reddit.com${post.permalink}`,
          displayUrl: `reddit.com${post.permalink}`,
          description: `${upsStr} upvotes · ${comments} comments in ${subreddit}${post.selftext ? ' — ' + String(post.selftext).substring(0, 150) : ''}`,
          category,
          source: 'reddit',
          sourceName: subreddit || 'Reddit',
          favicon: 'https://www.reddit.com/favicon.ico',
          thumbnailUrl: post.thumbnail && String(post.thumbnail).startsWith('http') ? String(post.thumbnail) : undefined,
          publishedAt: post.created_utc ? new Date(Number(post.created_utc) * 1000).toISOString() : undefined,
          relevanceScore: category === 'news' ? 0.65 - i * 0.03 : 0.55 - i * 0.03,
          isLocal: false,
          isSponsored: false,
        };
      });

      return {
        results,
        totalResults: results.length,
        hasMore: posts.length >= limit && page < 2,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://www.reddit.com/r/all.json?limit=1&raw_json=1', {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
