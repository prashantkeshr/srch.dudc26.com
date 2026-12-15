import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { VideoResult } from '../../types/search';

export class VimeoProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'vimeo',
    name: 'Vimeo',
    enabled: true,
    baseUrl: 'https://vimeo.com',
    timeout: 5000,
    categories: ['videos'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1) return { results: [], hasMore: false };

    const url = `https://vimeo.com/search/page:1/sort:relevant/format:json?q=${encodeURIComponent(query)}&type=video`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, {
        signal: combinedSignal,
        headers: { 'Accept': 'application/json' },
      });
      if (!res.ok) return { results: [], hasMore: false };
      const text = await res.text();

      let data: Record<string, unknown>;
      try { data = JSON.parse(text); } catch { return { results: [], hasMore: false }; }

      const clips = (data.data as Array<Record<string, unknown>>) ?? [];
      const results: VideoResult[] = clips.slice(0, 5).map((clip, i): VideoResult => {
        const title = String(clip.title ?? clip.name ?? '');
        const clipUrl = clip.url ? String(clip.url) : `https://vimeo.com/${clip.clip_id ?? clip.id ?? ''}`;
        const thumb = clip.thumbnail ? String(clip.thumbnail) : '';
        const user = (clip.owner as Record<string, unknown>)?.name ?? clip.user_name ?? '';

        return {
          id: `vimeo-${i}`,
          title,
          url: clipUrl,
          displayUrl: 'vimeo.com',
          description: clip.description ? String(clip.description).slice(0, 150) : '',
          category: 'videos',
          source: 'vimeo',
          sourceName: 'Vimeo',
          thumbnailUrl: thumb,
          duration: clip.duration as number | undefined,
          channelName: String(user),
          platform: 'vimeo',
          relevanceScore: 0.56 - i * 0.03,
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
      const res = await fetch('https://vimeo.com/search/page:1/sort:relevant/format:json?q=test&type=video', {
        signal: AbortSignal.timeout(4000),
        headers: { 'Accept': 'application/json' },
      });
      return res.ok;
    } catch { return false; }
  }
}
