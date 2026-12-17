import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { ImageResult } from '../../types/search';
import { getJson } from '../base/http';

export class MetMuseumProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'met',
    name: 'The Met Collection',
    enabled: true,
    baseUrl: 'https://collectionapi.metmuseum.org',
    timeout: 7000,
    categories: ['images'],
  };

  async search({ query, page, signal }: ProviderSearchParams): Promise<ProviderSearchResponse> {
    if (page > 1) return { results: [], hasMore: false };
    const base = 'https://collectionapi.metmuseum.org/public/collection/v1';
    const searchBase = 'https://collectionapi.metmuseum.org/public/collection/v1.1';
    const found = await getJson(`${searchBase}/search?hasImages=true&isPublicDomain=true&limit=10&q=${encodeURIComponent(query)}`, signal, this.config.timeout);
    const ids: number[] = (found?.objectIDs ?? []).slice(0, 10);
    if (ids.length === 0) return { results: [], hasMore: false };

    const objects = await Promise.all(ids.map((id) => getJson(`${base}/objects/${id}`, signal, this.config.timeout)));
    const results: ImageResult[] = objects.flatMap((o: any, i): ImageResult[] => {
      if (!o?.primaryImageSmall) return [];
      return [{
        id: `met-${o.objectID}`,
        title: String(o.title || 'Untitled'),
        url: String(o.objectURL),
        displayUrl: 'metmuseum.org',
        description: [o.objectDate, o.medium].filter(Boolean).join(' · '),
        category: 'images',
        source: 'met',
        sourceName: 'The Met',
        imageUrl: String(o.primaryImage || o.primaryImageSmall),
        thumbnailUrl: String(o.primaryImageSmall),
        creator: o.artistDisplayName || undefined,
        license: 'CC0 / Public domain',
        relevanceScore: 0.72 - i * 0.015,
        qualityScore: 0.6,
        isLocal: false,
        isSponsored: false,
      }];
    });
    return { results, hasMore: false };
  }

  async healthCheck(): Promise<boolean> {
    return (await getJson('https://collectionapi.metmuseum.org/public/collection/v1/departments', undefined, 4000)) !== null;
  }
}
