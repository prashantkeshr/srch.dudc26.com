import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';
import { getJson } from '../base/http';

const TAGS: Array<[RegExp, string, string]> = [
  [/restaurants?|food|eateries|dining/i, 'amenity', 'restaurant'],
  [/caf[eé]s?|coffee/i, 'amenity', 'cafe'],
  [/hospitals?/i, 'amenity', 'hospital'],
  [/pharmac(y|ies)|chemists?/i, 'amenity', 'pharmacy'],
  [/atms?/i, 'amenity', 'atm'],
  [/banks?/i, 'amenity', 'bank'],
  [/hotels?|lodging/i, 'tourism', 'hotel'],
  [/schools?/i, 'amenity', 'school'],
  [/colleges?|universit(y|ies)/i, 'amenity', 'university'],
  [/petrol|gas\s?stations?|fuel|filling\s?stations?/i, 'amenity', 'fuel'],
  [/parking/i, 'amenity', 'parking'],
  [/supermarkets?|grocery|groceries/i, 'shop', 'supermarket'],
  [/bakery|bakeries/i, 'shop', 'bakery'],
  [/parks?|gardens?/i, 'leisure', 'park'],
  [/museums?/i, 'tourism', 'museum'],
  [/police/i, 'amenity', 'police'],
  [/bars?|pubs?/i, 'amenity', 'bar'],
  [/gyms?|fitness/i, 'leisure', 'fitness_centre'],
  [/cinemas?|movie\s?theat(er|re)s?/i, 'amenity', 'cinema'],
  [/libraries|library/i, 'amenity', 'library'],
  [/temples?|churches|church|mosques?|gurdwaras?/i, 'amenity', 'place_of_worship'],
  [/clinics?|doctors?/i, 'amenity', 'clinic'],
  [/dentists?/i, 'amenity', 'dentist'],
  [/post\s?offices?/i, 'amenity', 'post_office'],
];

const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

const NEAR = /^(.+?)\s+(?:in|near|around|at|nearby)\s+(.+)$/i;

export class OverpassProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'overpass',
    name: 'OpenStreetMap places',
    enabled: true,
    baseUrl: 'https://overpass-api.de',
    timeout: 12000,
    categories: ['maps'],
  };

  async search({ query, page, signal }: ProviderSearchParams): Promise<ProviderSearchResponse> {
    if (page > 1) return { results: [], hasMore: false };
    const m = query.trim().match(NEAR);
    if (!m) return { results: [], hasMore: false };
    const tag = TAGS.find(([re]) => re.test(m[1]));
    if (!tag) return { results: [], hasMore: false };
    const [, key, value] = tag;

    const geo = await getJson(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(m[2])}`, signal, 6000);
    const place = geo?.[0];
    if (!place) return { results: [], hasMore: false };

    const ql = `[out:json][timeout:10];nwr(around:3000,${place.lat},${place.lon})["${key}"="${value}"]["name"];out center 16;`;
    let data: any = null;
    for (const host of ENDPOINTS) {
      data = await getJson(`${host}?data=${encodeURIComponent(ql)}`, signal, 7000);
      if (data?.elements) break;
    }
    const kind = value.replace(/_/g, ' ');
    const results: SearchResult[] = (data?.elements ?? []).flatMap((el: Record<string, any>, i: number): SearchResult[] => {
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      const t = el.tags ?? {};
      if (lat == null || !t.name) return [];
      const address = [[t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' '), t['addr:city']].filter(Boolean).join(', ');
      return [{
        id: `overpass-${el.type}${el.id}`,
        title: String(t.name),
        url: `https://www.openstreetmap.org/${el.type}/${el.id}`,
        displayUrl: `openstreetmap.org · ${kind}`,
        description: [address || `Near ${place.display_name?.split(',')[0] ?? m[2]}`, t.opening_hours ? `Hours: ${t.opening_hours}` : '', t.phone].filter(Boolean).join(' · '),
        category: 'maps',
        source: 'overpass',
        sourceName: 'OpenStreetMap',
        favicon: 'https://www.openstreetmap.org/favicon.ico',
        metadata: { lat, lon, kind, website: t.website },
        relevanceScore: 0.85 - i * 0.01,
        isLocal: false,
        isSponsored: false,
      }];
    });
    return { results, hasMore: false };
  }

  async healthCheck(): Promise<boolean> {
    return (await getJson('https://overpass-api.de/api/status', undefined, 4000)) !== null;
  }
}
