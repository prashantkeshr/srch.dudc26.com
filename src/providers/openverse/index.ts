import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { ImageResult } from '../../types/search';

export class OpenverseProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'openverse',
    name: 'Openverse',
    enabled: true,
    baseUrl: 'https://api.openverse.org',
    timeout: 8000,
    categories: ['images'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal, filters } = params;
    const url = new URL('https://api.openverse.org/v1/images/');
    url.searchParams.set('q', query);
    url.searchParams.set('page', String(page));
    url.searchParams.set('page_size', '20');

    if (filters.license) url.searchParams.set('license', filters.license);
    if (filters.size) {
      const sizeMap: Record<string, string> = { small: 'small', medium: 'medium', large: 'large' };
      if (sizeMap[filters.size]) url.searchParams.set('size', sizeMap[filters.size]);
    }
    if (filters.orientation) {
      const aspectMap: Record<string, string> = { landscape: 'wide', portrait: 'tall', square: 'square' };
      if (aspectMap[filters.orientation]) url.searchParams.set('aspect_ratio', aspectMap[filters.orientation]);
    }

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 8000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url.toString(), { signal: combinedSignal });
      if (!res.ok) throw new Error(`Openverse returned ${res.status}`);
      const data = await res.json();

      const results: ImageResult[] = (data.results ?? []).map((r: Record<string, unknown>, i: number): ImageResult => ({
        id: `ov-${page}-${i}`,
        title: String(r.title ?? ''),
        url: String(r.foreign_landing_url ?? r.url ?? ''),
        displayUrl: String(r.source ?? 'openverse.org'),
        description: String(r.description ?? r.title ?? ''),
        category: 'images',
        source: 'openverse',
        sourceName: String(r.source ?? 'Openverse'),
        imageUrl: String(r.url ?? ''),
        thumbnailUrl: String(r.thumbnail ?? r.url ?? ''),
        creator: r.creator ? String(r.creator) : undefined,
        license: r.license ? String(r.license) : undefined,
        licenseUrl: r.license_url ? String(r.license_url) : undefined,
        width: r.width ? Number(r.width) : undefined,
        height: r.height ? Number(r.height) : undefined,
        dimensions: r.width && r.height ? { width: Number(r.width), height: Number(r.height) } : undefined,
        attribution: r.attribution ? String(r.attribution) : undefined,
        isLocal: false,
        isSponsored: false,
        relevanceScore: 0.85 - i * 0.02,
      }));

      return {
        results,
        totalResults: data.result_count ?? results.length,
        hasMore: !!data.page_count && page < data.page_count,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://api.openverse.org/v1/images/?q=test&page_size=1', {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
