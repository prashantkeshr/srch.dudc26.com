import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

function getYouTubeApiKey(): string | null {
  try {
    const raw = localStorage.getItem('dhurta-search-settings');
    if (!raw) return null;
    const settings = JSON.parse(raw);
    return settings.youtubeApiKey || null;
  } catch {
    return null;
  }
}

export class YouTubeProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'youtube',
    name: 'YouTube',
    enabled: true,
    timeout: 5000,
    categories: ['videos', 'short_videos'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const apiKey = getYouTubeApiKey();
    if (!apiKey) return { results: [], hasMore: false };

    const { query, page, signal, category } = params;
    if (page > 2) return { results: [], hasMore: false };

    const maxResults = 10;
    const videoDuration = category === 'short_videos' ? '&videoDuration=short' : '';
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=${maxResults}&key=${apiKey}${videoDuration}&order=relevance`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });

      if (!res.ok) {
        if (res.status === 403) return { results: [], hasMore: false };
        throw new Error(`YouTube API returned ${res.status}`);
      }

      const data = await res.json();
      const items = data.items ?? [];

      const videoIds = items.map((item: Record<string, unknown>) => {
        const id = item.id as Record<string, unknown>;
        return String(id?.videoId ?? '');
      }).filter(Boolean).join(',');

      let statsMap = new Map<string, { viewCount: number; duration: number }>();
      if (videoIds) {
        try {
          const statsRes = await fetch(
            `https://www.googleapis.com/youtube/v3/videos?part=statistics,contentDetails&id=${videoIds}&key=${apiKey}`,
            { signal: combinedSignal }
          );
          if (statsRes.ok) {
            const statsData = await statsRes.json();
            for (const v of statsData.items ?? []) {
              const duration = parseDuration(String(v.contentDetails?.duration ?? ''));
              statsMap.set(String(v.id), {
                viewCount: Number(v.statistics?.viewCount ?? 0),
                duration,
              });
            }
          }
        } catch {
          // stats are optional
        }
      }

      const results: SearchResult[] = items.map((item: Record<string, unknown>, i: number): SearchResult => {
        const id = item.id as Record<string, unknown>;
        const snippet = item.snippet as Record<string, unknown>;
        const videoId = String(id?.videoId ?? '');
        const thumbs = snippet?.thumbnails as Record<string, Record<string, unknown>> | undefined;
        const thumb = thumbs?.medium?.url ?? thumbs?.default?.url ?? '';
        const stats = statsMap.get(videoId);

        return {
          id: `yt-${page}-${i}`,
          title: String(snippet?.title ?? ''),
          url: `https://www.youtube.com/watch?v=${videoId}`,
          displayUrl: `youtube.com/watch?v=${videoId}`,
          description: String(snippet?.description ?? '').substring(0, 200),
          category,
          source: 'youtube',
          sourceName: 'YouTube',
          thumbnailUrl: String(thumb),
          author: String(snippet?.channelTitle ?? ''),
          publishedAt: snippet?.publishedAt ? String(snippet.publishedAt) : undefined,
          duration: stats?.duration,
          relevanceScore: 0.9 - i * 0.03,
          isLocal: false,
          isSponsored: false,
          metadata: {
            platform: 'youtube',
            channelName: String(snippet?.channelTitle ?? ''),
            viewCount: stats?.viewCount ?? 0,
            isShortForm: (stats?.duration ?? 0) <= 60,
            videoId,
          },
        };
      });

      return {
        results,
        totalResults: data.pageInfo?.totalResults ?? results.length,
        hasMore: !!data.nextPageToken,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    return !!getYouTubeApiKey();
  }
}

function parseDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const h = Number(match[1] ?? 0);
  const m = Number(match[2] ?? 0);
  const s = Number(match[3] ?? 0);
  return h * 3600 + m * 60 + s;
}
