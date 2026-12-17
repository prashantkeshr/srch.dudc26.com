import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';
import { getJson } from '../base/http';

const OSM_TYPE: Record<string, string> = { N: 'node', W: 'way', R: 'relation' };

export class PhotonProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'photon',
    name: 'Photon (OpenStreetMap)',
    enabled: true,
    baseUrl: 'https://photon.komoot.io',
    timeout: 6000,
    categories: ['maps'],
  };

  async search({ query, page, signal }: ProviderSearchParams): Promise<ProviderSearchResponse> {
    if (page > 1) return { results: [], hasMore: false };
    const data = await getJson(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=8`, signal, this.config.timeout);
    const results: SearchResult[] = (data?.features ?? []).flatMap((f: Record<string, any>, i: number): SearchResult[] => {
      const p = f.properties ?? {};
      const [lon, lat] = f.geometry?.coordinates ?? [];
      const type = OSM_TYPE[p.osm_type];
      if (!p.name || lat == null || !type) return [];
      const address = [[p.street, p.housenumber].filter(Boolean).join(' '), p.city ?? p.district, p.state, p.country].filter(Boolean).join(', ');
      return [{
        id: `photon-${p.osm_type}${p.osm_id}`,
        title: String(p.name),
        url: `https://www.openstreetmap.org/${type}/${p.osm_id}`,
        displayUrl: `openstreetmap.org · ${String(p.osm_value ?? '').replace(/_/g, ' ')}`,
        description: address,
        category: 'maps',
        source: 'photon',
        sourceName: 'OpenStreetMap',
        favicon: 'https://www.openstreetmap.org/favicon.ico',
        metadata: { lat, lon, kind: String(p.osm_value ?? '').replace(/_/g, ' ') },
        relevanceScore: 0.72 - i * 0.03,
        isLocal: false,
        isSponsored: false,
      }];
    });
    return { results, hasMore: false };
  }

  async healthCheck(): Promise<boolean> {
    return (await getJson('https://photon.komoot.io/api/?q=paris&limit=1', undefined, 4000)) !== null;
  }
}
