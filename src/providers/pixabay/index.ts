import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { ImageResult, VideoResult } from '../../types/search';

const PIXABAY_API_KEY = '47600107-be9d14e08b80e55f4bfe88a0b';

export class PixabayProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'pixabay',
    name: 'Pixabay',
    enabled: false,
    baseUrl: 'https://pixabay.com/api/',
    timeout: 8000,
    categories: ['images', 'videos'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, category, page, signal, filters } = params;

    if (category === 'videos') {
      return this.searchVideos(query, page, signal, filters);
    }
    return this.searchImages(query, page, signal, filters);
  }

  private async searchImages(query: string, page: number, signal?: AbortSignal, filters?: Record<string, unknown>): Promise<ProviderSearchResponse> {
    const url = new URL('https://pixabay.com/api/');
    url.searchParams.set('key', PIXABAY_API_KEY);
    url.searchParams.set('q', query);
    url.searchParams.set('page', String(page));
    url.searchParams.set('per_page', '20');
    url.searchParams.set('image_type', 'all');
    url.searchParams.set('safesearch', 'true');

    if (filters) {
      if (filters.orientation) {
        const orientMap: Record<string, string> = { landscape: 'horizontal', portrait: 'vertical' };
        if (orientMap[filters.orientation as string]) url.searchParams.set('orientation', orientMap[filters.orientation as string]);
      }
      if (filters.color) url.searchParams.set('colors', filters.color as string);
    }

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 8000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url.toString(), { signal: combinedSignal });
      if (!res.ok) throw new Error(`Pixabay returned ${res.status}`);
      const data = await res.json();

      const results: ImageResult[] = (data.hits ?? []).map((h: Record<string, unknown>, i: number): ImageResult => ({
        id: `pxb-img-${page}-${i}`,
        title: String(h.tags ?? '').split(',').slice(0, 3).join(', '),
        url: String(h.pageURL ?? ''),
        displayUrl: 'pixabay.com',
        description: `Photo by ${h.user ?? 'Unknown'} on Pixabay — ${h.tags ?? ''}`,
        category: 'images',
        source: 'pixabay',
        sourceName: 'Pixabay',
        imageUrl: String(h.largeImageURL ?? h.webformatURL ?? ''),
        thumbnailUrl: String(h.previewURL ?? h.webformatURL ?? ''),
        creator: h.user ? String(h.user) : undefined,
        license: 'Pixabay License',
        width: h.imageWidth ? Number(h.imageWidth) : undefined,
        height: h.imageHeight ? Number(h.imageHeight) : undefined,
        dimensions: h.imageWidth && h.imageHeight ? { width: Number(h.imageWidth), height: Number(h.imageHeight) } : undefined,
        isLocal: false,
        isSponsored: false,
        relevanceScore: 0.82 - i * 0.02,
      }));

      return {
        results,
        totalResults: data.totalHits ?? results.length,
        hasMore: (data.totalHits ?? 0) > page * 20,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  private async searchVideos(query: string, page: number, signal?: AbortSignal, _filters?: Record<string, unknown>): Promise<ProviderSearchResponse> {
    const url = new URL('https://pixabay.com/api/videos/');
    url.searchParams.set('key', PIXABAY_API_KEY);
    url.searchParams.set('q', query);
    url.searchParams.set('page', String(page));
    url.searchParams.set('per_page', '20');
    url.searchParams.set('safesearch', 'true');

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 8000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url.toString(), { signal: combinedSignal });
      if (!res.ok) throw new Error(`Pixabay video returned ${res.status}`);
      const data = await res.json();

      const results: VideoResult[] = (data.hits ?? []).map((h: Record<string, unknown>, i: number): VideoResult => {
        const videos = h.videos as Record<string, Record<string, unknown>> | undefined;
        const medium = videos?.medium;
        return {
          id: `pxb-vid-${page}-${i}`,
          title: String(h.tags ?? '').split(',').slice(0, 3).join(', '),
          url: String(h.pageURL ?? ''),
          displayUrl: 'pixabay.com',
          description: `Video by ${h.user ?? 'Unknown'} on Pixabay — ${h.tags ?? ''}`,
          category: 'videos',
          source: 'pixabay',
          sourceName: 'Pixabay',
          thumbnailUrl: medium ? String(medium.thumbnail ?? '') : undefined,
          duration: h.duration ? Number(h.duration) : undefined,
          platform: 'Pixabay',
          channelName: h.user ? String(h.user) : undefined,
          viewCount: h.views ? Number(h.views) : undefined,
          isLocal: false,
          isSponsored: false,
          relevanceScore: 0.78 - i * 0.02,
        };
      });

      return {
        results,
        totalResults: data.totalHits ?? results.length,
        hasMore: (data.totalHits ?? 0) > page * 20,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch(`https://pixabay.com/api/?key=${PIXABAY_API_KEY}&q=test&per_page=3`, {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
