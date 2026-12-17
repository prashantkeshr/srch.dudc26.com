import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { ImageResult } from '../../types/search';
import { getJson } from '../base/http';

export class EuropeanaProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'europeana',
    name: 'Europeana',
    enabled: true,
    baseUrl: 'https://api.europeana.eu',
    timeout: 7000,
    categories: ['images'],
  };

  async search({ query, page, pageSize, signal }: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const rows = Math.min(Math.max(pageSize, 4), 10);
    const url = `https://api.europeana.eu/record/v2/search.json?wskey=api2demo&query=${encodeURIComponent(query)}&qf=TYPE:IMAGE&media=true&thumbnail=true&reusability=open&rows=${rows}&start=${(page - 1) * rows + 1}`;
    const data = await getJson(url, signal, this.config.timeout);
    const results: ImageResult[] = (data?.items ?? []).flatMap((it: Record<string, any>, i: number): ImageResult[] => {
      const thumb: string | undefined = it.edmPreview?.[0];
      if (!thumb || !it.guid) return [];
      return [{
        id: `europeana-${String(it.id).replace(/\//g, '-')}`,
        title: String(it.title?.[0] ?? 'Untitled'),
        url: String(it.guid),
        displayUrl: 'europeana.eu',
        description: [it.dataProvider?.[0], it.year?.[0]].filter(Boolean).join(' · '),
        category: 'images',
        source: 'europeana',
        sourceName: 'Europeana',
        imageUrl: thumb,
        thumbnailUrl: thumb,
        creator: it.dcCreator?.[0],
        license: it.rights?.[0] ? 'Open licence' : undefined,
        licenseUrl: it.rights?.[0],
        relevanceScore: 0.64 - i * 0.015,
        qualityScore: 0.5,
        isLocal: false,
        isSponsored: false,
      }];
    });
    return { results, totalResults: data?.totalResults, hasMore: (data?.totalResults ?? 0) > page * rows };
  }

  async healthCheck(): Promise<boolean> {
    return (await getJson('https://api.europeana.eu/record/v2/search.json?wskey=api2demo&query=test&rows=1', undefined, 4000)) !== null;
  }
}
