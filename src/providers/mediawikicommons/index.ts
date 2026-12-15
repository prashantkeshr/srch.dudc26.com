import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { ImageResult } from '../../types/search';

export class WikimediaCommonsProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'wikimediacommons',
    name: 'Wikimedia Commons',
    enabled: true,
    baseUrl: 'https://commons.wikimedia.org',
    timeout: 5000,
    categories: ['images'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1) return { results: [], hasMore: false };

    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=8&gsrnamespace=6&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=400&format=json&origin=*`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const pages = data.query?.pages ?? {};
      const results: ImageResult[] = Object.values(pages)
        .filter((p: unknown) => {
          const page = p as Record<string, unknown>;
          const info = (page.imageinfo as Array<Record<string, unknown>>)?.[0];
          const mime = info?.mime as string ?? '';
          return mime.startsWith('image/');
        })
        .slice(0, 8)
        .map((p: unknown, i: number): ImageResult => {
          const page = p as Record<string, unknown>;
          const info = (page.imageinfo as Array<Record<string, unknown>>)?.[0] ?? {};
          const title = String(page.title ?? '').replace('File:', '');
          const thumbUrl = info.thumburl as string ?? info.url as string ?? '';
          const fullUrl = info.url as string ?? '';
          const width = info.width as number ?? 0;
          const height = info.height as number ?? 0;
          const ext = (info.extmetadata as Record<string, unknown>) ?? {};
          const desc = (ext.ImageDescription as Record<string, unknown>)?.value as string ?? '';
          const license = (ext.LicenseShortName as Record<string, unknown>)?.value as string ?? 'Free';

          return {
            id: `wmc-${i}`,
            title: title.replace(/\.[^.]+$/, ''),
            url: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title)}`,
            displayUrl: 'commons.wikimedia.org',
            description: desc.replace(/<[^>]*>/g, '').slice(0, 150),
            category: 'images',
            source: 'wikimediacommons',
            sourceName: 'Wikimedia Commons',
            favicon: 'https://commons.wikimedia.org/favicon.ico',
            relevanceScore: 0.60 - i * 0.02,
            isLocal: false,
            isSponsored: false,
            thumbnailUrl: thumbUrl,
            imageUrl: fullUrl,
            width,
            height,
            license,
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
      const res = await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
