import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { VideoResult } from '../../types/search';

export class DailymotionProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'dailymotion',
    name: 'Dailymotion',
    enabled: true,
    baseUrl: 'https://api.dailymotion.com',
    timeout: 5000,
    categories: ['videos'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1) return { results: [], hasMore: false };

    const url = `https://api.dailymotion.com/videos?search=${encodeURIComponent(query)}&limit=6&fields=id,title,description,thumbnail_240_url,thumbnail_480_url,duration,views_total,created_time,owner.screenname,url&sort=relevance`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const videos = data.list ?? [];
      const results: VideoResult[] = videos.slice(0, 6).map((v: Record<string, unknown>, i: number): VideoResult => ({
        id: `dm-${i}`,
        title: String(v.title ?? ''),
        url: String(v.url ?? `https://www.dailymotion.com/video/${v.id}`),
        displayUrl: 'dailymotion.com',
        description: v.description ? String(v.description).slice(0, 150) : '',
        category: 'videos',
        source: 'dailymotion',
        sourceName: 'Dailymotion',
        thumbnailUrl: (v.thumbnail_480_url ?? v.thumbnail_240_url ?? '') as string,
        duration: v.duration as number | undefined,
        viewCount: v.views_total as number | undefined,
        channelName: (v['owner.screenname'] ?? '') as string,
        platform: 'dailymotion',
        publishedAt: v.created_time ? new Date((v.created_time as number) * 1000).toISOString() : undefined,
        relevanceScore: 0.60 - i * 0.03,
        qualityScore: Math.min(1, ((v.views_total as number) ?? 0) / 500000),
        isLocal: false,
        isSponsored: false,
      }));

      return { results, totalResults: data.total ?? results.length, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://api.dailymotion.com/videos?search=test&limit=1', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
