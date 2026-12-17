import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class NominatimProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'nominatim',
    name: 'OpenStreetMap',
    enabled: true,
    baseUrl: 'https://nominatim.openstreetmap.org',
    timeout: 5000,
    categories: ['all', 'maps'],
  };

  private placeTerms = /\b(location|place|map|address|city|town|country|state|village|district|street|road|avenue|boulevard|coordinates|latitude|longitude|near|nearby|where\s+is|directions|route|distance|region|province|county|zip\s?code|postal|landmark|monument|park|museum|airport|station|harbor|port|island|mountain|river|lake|ocean|sea|continent|capital)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal, category } = params;
    const isMaps = category === 'maps';
    if (page > 1 || (!isMaps && !this.placeTerms.test(query))) return { results: [], hasMore: false };

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=${isMaps ? 8 : 4}&addressdetails=1`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, {
        signal: combinedSignal,
        headers: { 'Accept': 'application/json' },
      });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const results: SearchResult[] = (data as Array<Record<string, unknown>>).slice(0, isMaps ? 8 : 4).map((place, i): SearchResult => {
        const name = String(place.display_name ?? '');
        const type = String(place.type ?? '').replace(/_/g, ' ');
        const lat = place.lat ? Number(place.lat).toFixed(4) : '';
        const lon = place.lon ? Number(place.lon).toFixed(4) : '';
        const osmUrl = `https://www.openstreetmap.org/${place.osm_type === 'relation' ? 'relation' : place.osm_type === 'way' ? 'way' : 'node'}/${place.osm_id}`;

        return {
          id: `osm-${i}`,
          title: name.split(',')[0],
          url: osmUrl,
          displayUrl: `openstreetmap.org · ${type}`,
          description: `${name}${lat && lon ? ` · ${lat}°N, ${lon}°E` : ''}`,
          category: isMaps ? 'maps' : 'all',
          source: 'nominatim',
          sourceName: 'OpenStreetMap',
          favicon: 'https://www.openstreetmap.org/favicon.ico',
          metadata: { lat: Number(place.lat), lon: Number(place.lon), kind: type },
          relevanceScore: (isMaps ? 0.75 : 0.55) - i * 0.03,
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
      const res = await fetch('https://nominatim.openstreetmap.org/search?format=json&q=test&limit=1', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
