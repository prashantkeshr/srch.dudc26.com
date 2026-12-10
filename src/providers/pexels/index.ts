import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { ImageResult, VideoResult } from '../../types/search';

const PEXELS_API_KEY = 'FGhvFOEcP8VMMS0KLGQBwOcAHhqOV4j1OwNqbIAIlnMQxrDv3qlYwQVQ';

export class PexelsProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'pexels',
    name: 'Pexels',
    enabled: false,
    baseUrl: 'https://api.pexels.com',
    timeout: 8000,
    categories: ['images', 'videos'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, category, page, signal } = params;

    if (category === 'videos') {
      return this.searchVideos(query, page, signal);
    }
    return this.searchImages(query, page, signal);
  }

  private async searchImages(query: string, page: number, signal?: AbortSignal): Promise<ProviderSearchResponse> {
    const url = new URL('https://api.pexels.com/v1/search');
    url.searchParams.set('query', query);
    url.searchParams.set('page', String(page));
    url.searchParams.set('per_page', '20');

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 8000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url.toString(), {
        headers: { Authorization: PEXELS_API_KEY },
        signal: combinedSignal,
      });
      if (!res.ok) throw new Error(`Pexels returned ${res.status}`);
      const data = await res.json();

      const results: ImageResult[] = (data.photos ?? []).map((p: Record<string, unknown>, i: number): ImageResult => {
        const src = p.src as Record<string, string> | undefined;
        return {
          id: `pxl-img-${page}-${i}`,
          title: String(p.alt ?? `Photo by ${p.photographer ?? 'Unknown'}`),
          url: String(p.url ?? ''),
          displayUrl: 'pexels.com',
          description: `Photo by ${p.photographer ?? 'Unknown'} on Pexels`,
          category: 'images',
          source: 'pexels',
          sourceName: 'Pexels',
          imageUrl: src?.large2x ?? src?.large ?? src?.original ?? '',
          thumbnailUrl: src?.medium ?? src?.small ?? '',
          creator: p.photographer ? String(p.photographer) : undefined,
          license: 'Pexels License',
          width: p.width ? Number(p.width) : undefined,
          height: p.height ? Number(p.height) : undefined,
          dimensions: p.width && p.height ? { width: Number(p.width), height: Number(p.height) } : undefined,
          isLocal: false,
          isSponsored: false,
          relevanceScore: 0.80 - i * 0.02,
        };
      });

      return {
        results,
        totalResults: data.total_results ?? results.length,
        hasMore: !!data.next_page,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  private async searchVideos(query: string, page: number, signal?: AbortSignal): Promise<ProviderSearchResponse> {
    const url = new URL('https://api.pexels.com/videos/search');
    url.searchParams.set('query', query);
    url.searchParams.set('page', String(page));
    url.searchParams.set('per_page', '20');

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 8000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url.toString(), {
        headers: { Authorization: PEXELS_API_KEY },
        signal: combinedSignal,
      });
      if (!res.ok) throw new Error(`Pexels video returned ${res.status}`);
      const data = await res.json();

      const results: VideoResult[] = (data.videos ?? []).map((v: Record<string, unknown>, i: number): VideoResult => {
        const files = v.video_files as Array<Record<string, unknown>> | undefined;
        const best = files?.find(f => f.quality === 'hd') ?? files?.[0];
        const pictures = v.video_pictures as Array<Record<string, string>> | undefined;
        return {
          id: `pxl-vid-${page}-${i}`,
          title: `Video by ${v.user ? (v.user as Record<string, unknown>).name ?? 'Unknown' : 'Unknown'}`,
          url: String(v.url ?? ''),
          displayUrl: 'pexels.com',
          description: `Video on Pexels — ${v.duration ? `${v.duration}s` : ''}`,
          category: 'videos',
          source: 'pexels',
          sourceName: 'Pexels',
          thumbnailUrl: pictures?.[0]?.picture ?? '',
          imageUrl: best ? String(best.link ?? '') : undefined,
          duration: v.duration ? Number(v.duration) : undefined,
          platform: 'Pexels',
          channelName: v.user ? String((v.user as Record<string, unknown>).name ?? '') : undefined,
          isLocal: false,
          isSponsored: false,
          relevanceScore: 0.76 - i * 0.02,
        };
      });

      return {
        results,
        totalResults: data.total_results ?? results.length,
        hasMore: !!data.next_page,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://api.pexels.com/v1/search?query=test&per_page=1', {
        headers: { Authorization: PEXELS_API_KEY },
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
