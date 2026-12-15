import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class MusicBrainzProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'musicbrainz',
    name: 'MusicBrainz',
    enabled: true,
    baseUrl: 'https://musicbrainz.org',
    timeout: 5000,
    categories: ['all'],
  };

  private musicTerms = /\b(song|music|album|artist|band|singer|rapper|musician|track|playlist|genre|concert|tour|lyric|melody|rhythm|beats|dj|producer|record|vinyl|single|ep|lp|symphony|orchestra|opera|jazz|rock|pop|hiphop|hip.?hop|classical|country|blues|folk|metal|punk|indie|electronic|edm|reggae|soul|funk|r&b|rnb|k.?pop|j.?pop|bollywood|latin|afrobeat)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.musicTerms.test(query)) return { results: [], hasMore: false };

    const url = `https://musicbrainz.org/ws/2/artist/?query=${encodeURIComponent(query)}&limit=3&fmt=json`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, {
        signal: combinedSignal,
        headers: { 'Accept': 'application/json' },
      });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const artists = data.artists ?? [];
      const results: SearchResult[] = artists.slice(0, 3).map((a: Record<string, unknown>, i: number): SearchResult => {
        const name = String(a.name ?? '');
        const type = a.type ? String(a.type) : '';
        const country = a.country ? String(a.country) : '';
        const area = (a.area as Record<string, unknown>)?.name ?? '';
        const lifeSpan = a['life-span'] as Record<string, unknown> | undefined;
        const begin = lifeSpan?.begin ?? '';
        const tags = (a.tags as Array<{ name: string }> | undefined)?.slice(0, 3).map(t => t.name).join(', ') ?? '';
        const score = a.score ? Number(a.score) : 0;

        return {
          id: `mb-${i}`,
          title: name,
          url: `https://musicbrainz.org/artist/${a.id}`,
          displayUrl: `musicbrainz.org/artist/${a.id}`,
          description: `${type}${country ? ' · ' + country : ''}${area ? ' (' + area + ')' : ''}${begin ? ' · Active since ' + begin : ''}${tags ? ' · ' + tags : ''}`,
          category: 'all',
          source: 'musicbrainz',
          sourceName: 'MusicBrainz',
          favicon: 'https://musicbrainz.org/favicon.ico',
          relevanceScore: 0.55 - i * 0.03,
          qualityScore: score / 100,
          isLocal: false,
          isSponsored: false,
        };
      });

      return { results, totalResults: data.count ?? results.length, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://musicbrainz.org/ws/2/artist/?query=test&limit=1&fmt=json', { signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch { return false; }
  }
}
