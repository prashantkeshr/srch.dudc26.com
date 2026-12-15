import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { ImageResult, VideoResult } from '../../types/search';

const BASE = 'https://senses.dhurta.org/data/pb';

interface SensesImageItem {
  id: string;
  slug: string;
  type: string;
  title: string;
  thumbnail: string;
  thumbnailWidth: number;
  thumbnailHeight: number;
  orientation: string;
  tags: string[];
  views: number;
  previewUrl: string;
  fullUrl: string;
}

interface SensesVideoItem {
  id: string;
  slug: string;
  type: string;
  videoType: string;
  title: string;
  thumbnail: string;
  duration: number;
  durationFmt: string;
  width: number;
  height: number;
  tags: string[];
  views: number;
  streamUrl: string;
}

interface SensesTagResponse<T> {
  tag?: string;
  slug?: string;
  total?: number;
  items: T[];
}

export class SensesProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'senses',
    name: 'Senses',
    enabled: true,
    baseUrl: 'https://senses.dhurta.org',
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

  private buildTagSlug(query: string): string {
    return query.toLowerCase().trim().replace(/\s+/g, '-');
  }

  private buildSensesUrl(item: { slug: string; tags?: string[]; fullUrl?: string; previewUrl?: string; streamUrl?: string }, type: 'photo' | 'video'): string {
    if (type === 'video') {
      if (item.streamUrl) return item.streamUrl;
      return `https://senses.dhurta.org/sight/video/${item.slug}/`;
    }
    if (item.fullUrl) return item.fullUrl;
    if (item.previewUrl) return item.previewUrl;
    return `https://senses.dhurta.org/sight/photo/${item.slug}/`;
  }

  private async fetchTag<T>(path: string, signal: AbortSignal): Promise<SensesTagResponse<T> | null> {
    const res = await fetch(`${BASE}${path}`, { signal });
    if (res.ok) return res.json();
    if (res.status === 404) return null;
    throw new Error(`Senses returned ${res.status}`);
  }

  private async searchImages(query: string, page: number, signal?: AbortSignal): Promise<ProviderSearchResponse> {
    const slug = this.buildTagSlug(query);

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 8000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

      let items: SensesImageItem[] = [];
      let totalResults = 0;

      let data = await this.fetchTag<SensesImageItem>(`/tags/${slug}.json`, combinedSignal);
      if (data) {
        items = data.items ?? [];
        totalResults = data.total ?? items.length;
      } else {
        const firstWord = query.split(/\s+/)[0]?.toLowerCase();
        if (firstWord && firstWord !== slug) {
          data = await this.fetchTag<SensesImageItem>(`/tags/${firstWord}.json`, combinedSignal);
          if (data) {
            items = data.items ?? [];
            totalResults = data.total ?? items.length;
          }
        }
        if (items.length === 0 && page <= 50) {
          const chunkRes = await fetch(`${BASE}/chunks/${Math.max(0, page - 1)}.json`, { signal: combinedSignal });
          if (chunkRes.ok) {
            const chunkItems: SensesImageItem[] = await chunkRes.json();
            items = chunkItems.slice(0, 20);
            totalResults = 10000;
          }
        }
      }

      const results: ImageResult[] = items.map((item, i): ImageResult => ({
        id: `senses-img-${page}-${i}`,
        title: item.title || item.tags?.slice(0, 3).join(', ') || 'Senses Media',
        url: this.buildSensesUrl(item, 'photo'),
        displayUrl: 'senses.dhurta.org',
        description: `${item.tags?.join(', ') || ''} — Curated on Dhurta Senses`,
        category: 'images',
        source: 'senses',
        sourceName: 'Dhurta Senses',
        imageUrl: item.fullUrl || item.previewUrl || '',
        thumbnailUrl: item.previewUrl || item.thumbnail || '',
        license: 'Pixabay License',
        width: item.thumbnailWidth,
        height: item.thumbnailHeight,
        dimensions: item.thumbnailWidth && item.thumbnailHeight
          ? { width: item.thumbnailWidth, height: item.thumbnailHeight }
          : undefined,
        isLocal: false,
        isSponsored: false,
        relevanceScore: 0.88 - i * 0.005,
      }));

      return { results, totalResults, hasMore: totalResults > items.length };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  private async searchVideos(query: string, page: number, signal?: AbortSignal): Promise<ProviderSearchResponse> {
    const slug = this.buildTagSlug(query);

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 8000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

      let items: SensesVideoItem[] = [];
      let totalResults = 0;

      let data = await this.fetchTag<SensesVideoItem>(`/videos/tags/${slug}.json`, combinedSignal);
      if (data) {
        items = data.items ?? [];
        totalResults = items.length;
      } else {
        const firstWord = query.split(/\s+/)[0]?.toLowerCase();
        if (firstWord && firstWord !== slug) {
          data = await this.fetchTag<SensesVideoItem>(`/videos/tags/${firstWord}.json`, combinedSignal);
          if (data) {
            items = data.items ?? [];
            totalResults = items.length;
          }
        }
        if (items.length === 0 && page <= 50) {
          const chunkRes = await fetch(`${BASE}/videos/chunks/${Math.max(0, page - 1)}.json`, { signal: combinedSignal });
          if (chunkRes.ok) {
            const chunkItems: SensesVideoItem[] = await chunkRes.json();
            items = chunkItems.slice(0, 20);
            totalResults = 1500;
          }
        }
      }

      const results: VideoResult[] = items.map((item, i): VideoResult => ({
        id: `senses-vid-${page}-${i}`,
        title: item.title || item.tags?.slice(0, 3).join(', ') || 'Senses Video',
        url: this.buildSensesUrl(item, 'video'),
        displayUrl: 'senses.dhurta.org',
        description: `${item.tags?.join(', ') || ''} — Curated on Dhurta Senses`,
        category: 'videos',
        source: 'senses',
        sourceName: 'Dhurta Senses',
        thumbnailUrl: item.thumbnail || '',
        duration: item.duration,
        platform: 'Senses',
        viewCount: item.views,
        isLocal: false,
        isSponsored: false,
        relevanceScore: 0.85 - i * 0.005,
      }));

      return { results, totalResults, hasMore: totalResults > items.length };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch(`${BASE}/meta.json`, { signal: AbortSignal.timeout(5000) });
      return res.ok;
    } catch {
      return false;
    }
  }
}
