import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { VideoResult } from '../../types/search';

export class LBRYProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'lbry',
    name: 'Odysee/LBRY',
    enabled: true,
    baseUrl: 'https://lighthouse.odysee.tv',
    timeout: 5000,
    categories: ['videos'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1) return { results: [], hasMore: false };

    const url = `https://lighthouse.odysee.tv/search?s=${encodeURIComponent(query)}&size=5&mediaType=video&nsfw=false`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) return { results: [], hasMore: false };
      const data: Array<Record<string, unknown>> = await res.json();

      const results: VideoResult[] = data.slice(0, 5).map((item, i): VideoResult => {
        const name = String(item.name ?? '');
        const claimId = String(item.claimId ?? '');
        const channel = String(item.channel_claim_name ?? item.channel ?? '');
        const title = String(item.title ?? name);
        const thumb = item.thumbnail_url ? String(item.thumbnail_url) : '';
        const duration = item.duration as number | undefined;
        const releaseTime = item.release_time ? new Date((item.release_time as number) * 1000).toISOString() : undefined;

        return {
          id: `lbry-${i}`,
          title,
          url: `https://odysee.com/${channel ? '@' + channel + '/' : ''}${name}:${claimId.slice(0, 1)}`,
          displayUrl: 'odysee.com',
          description: item.description ? String(item.description).slice(0, 150) : '',
          category: 'videos',
          source: 'lbry',
          sourceName: 'Odysee',
          thumbnailUrl: thumb,
          duration,
          channelName: channel.replace(/^@/, ''),
          platform: 'odysee',
          publishedAt: releaseTime,
          relevanceScore: 0.50 - i * 0.03,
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
      const res = await fetch('https://lighthouse.odysee.tv/search?s=test&size=1', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
