import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

const PIPED_INSTANCES = [
  'https://pipedapi.kavin.rocks',
  'https://pipedapi.adminforge.de',
  'https://api.piped.projectsegfau.lt',
  'https://pipedapi.in.projectsegfau.lt',
  'https://pipedapi.darkness.services',
  'https://pipedapi.osphost.fi',
  'https://pipedapi.ngn.tf',
  'https://piped-api.lunar.icu',
];

let workingInstance: string | null = null;
let lastCheck = 0;
const CHECK_INTERVAL = 5 * 60 * 1000;

async function findWorkingInstance(signal?: AbortSignal): Promise<string | null> {
  if (workingInstance && Date.now() - lastCheck < CHECK_INTERVAL) {
    return workingInstance;
  }

  const raceSignal = signal ?? AbortSignal.timeout(4000);
  const winner = await Promise.any(
    PIPED_INSTANCES.map(async (instance) => {
      const res = await fetch(`${instance}/search?q=test&filter=videos`, {
        signal: raceSignal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('not ok');
      const data = await res.json();
      if (!data.items && !Array.isArray(data)) throw new Error('invalid');
      return instance;
    })
  ).catch(() => null);

  if (winner) {
    workingInstance = winner;
    lastCheck = Date.now();
  }
  return winner;
}

export class InvidiousProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'invidious',
    name: 'Piped',
    enabled: true,
    timeout: 5000,
    categories: ['videos', 'short_videos'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal, category } = params;
    if (page > 2) return { results: [], hasMore: false };

    const instance = await findWorkingInstance(signal);
    if (!instance) return { results: [], hasMore: false };

    const filter = category === 'short_videos' ? 'shorts' : 'videos';
    const url = `${instance}/search?q=${encodeURIComponent(query)}&filter=${filter}`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, {
        signal: combinedSignal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        workingInstance = null;
        throw new Error(`Piped returned ${res.status}`);
      }
      const data = await res.json();
      const items = (data.items ?? data) as Array<Record<string, unknown>>;
      if (!Array.isArray(items)) return { results: [], hasMore: false };

      const results: SearchResult[] = items
        .filter((item) => item.type === 'stream' || item.url)
        .slice(0, 20)
        .map((v, i): SearchResult => {
          const urlPath = String(v.url ?? '');
          const videoId = urlPath.replace('/watch?v=', '');
          const durationSeconds = Number(v.duration ?? 0);
          const isShort = durationSeconds > 0 && durationSeconds <= 60;
          const thumbnail = String(v.thumbnail ?? v.thumbnailUrl ?? '');

          return {
            id: `piped-${page}-${i}`,
            title: String(v.title ?? ''),
            url: `https://www.youtube.com/watch?v=${videoId}`,
            displayUrl: `youtube.com/watch?v=${videoId}`,
            description: String(v.shortDescription ?? v.description ?? '').substring(0, 200),
            category,
            source: 'invidious',
            sourceName: 'YouTube',
            thumbnailUrl: thumbnail || `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
            duration: durationSeconds > 0 ? durationSeconds : undefined,
            author: String(v.uploaderName ?? v.uploader ?? ''),
            publishedAt: v.uploaded ? new Date(Number(v.uploaded)).toISOString() : undefined,
            relevanceScore: 0.88 - i * 0.02,
            isLocal: false,
            isSponsored: false,
            metadata: {
              platform: 'youtube',
              channelName: String(v.uploaderName ?? v.uploader ?? ''),
              viewCount: Number(v.views ?? 0),
              isShortForm: isShort,
              videoId,
            },
          };
        });

      return {
        results,
        totalResults: results.length,
        hasMore: !!data.nextpage,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      workingInstance = null;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    const instance = await findWorkingInstance();
    return instance !== null;
  }
}
