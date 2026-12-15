import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { VideoResult } from '../../types/search';

const PEERTUBE_INSTANCES = [
  'https://search.joinpeertube.org',
  'https://sepiasearch.org',
];

export class PeerTubeProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'peertube',
    name: 'PeerTube',
    enabled: true,
    baseUrl: PEERTUBE_INSTANCES[0],
    timeout: 6000,
    categories: ['videos'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1) return { results: [], hasMore: false };

    for (const instance of PEERTUBE_INSTANCES) {
      try {
        const url = `${instance}/api/v1/search/videos?search=${encodeURIComponent(query)}&count=6&sort=-match&nsfw=false`;
        const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
        const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
        const res = await fetch(url, { signal: combinedSignal });
        if (!res.ok) continue;
        const data = await res.json();

        const videos = data.data ?? [];
        const results: VideoResult[] = videos.slice(0, 6).map((v: Record<string, unknown>, i: number): VideoResult => {
          const channel = v.channel as Record<string, unknown> | undefined;
          const account = v.account as Record<string, unknown> | undefined;
          const thumbPath = (v.thumbnailPath ?? v.previewPath ?? '') as string;
          const host = (v.account as Record<string, unknown> | undefined)?.host ?? '';

          return {
            id: `pt-${i}`,
            title: String(v.name ?? ''),
            url: String(v.url ?? ''),
            displayUrl: host ? `${host}` : 'peertube',
            description: v.description ? String(v.description).slice(0, 150) : '',
            category: 'videos',
            source: 'peertube',
            sourceName: 'PeerTube',
            thumbnailUrl: thumbPath.startsWith('http') ? thumbPath : (host ? `https://${host}${thumbPath}` : ''),
            duration: v.duration as number | undefined,
            viewCount: v.views as number | undefined,
            channelName: (channel?.displayName ?? account?.displayName ?? '') as string,
            platform: 'peertube',
            publishedAt: v.publishedAt ? String(v.publishedAt) : undefined,
            relevanceScore: 0.52 - i * 0.03,
            isLocal: false,
            isSponsored: false,
          };
        });

        return { results, totalResults: data.total ?? results.length, hasMore: false };
      } catch (err) {
        if ((err as Error).name === 'AbortError') throw err;
        continue;
      }
    }

    return { results: [], hasMore: false };
  }

  async healthCheck(): Promise<boolean> {
    for (const instance of PEERTUBE_INSTANCES) {
      try {
        const res = await fetch(`${instance}/api/v1/search/videos?search=test&count=1`, { signal: AbortSignal.timeout(4000) });
        if (res.ok) return true;
      } catch { continue; }
    }
    return false;
  }
}
