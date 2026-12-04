import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class DuckDuckGoProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    enabled: true,
    baseUrl: 'https://api.duckduckgo.com',
    timeout: 6000,
    categories: ['all', 'news'],
  };

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, signal } = params;
    if (params.page > 1) return { results: [], hasMore: false };

    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1&no_redirect=1`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) throw new Error(`DDG returned ${res.status}`);
      const data = await res.json();

      const results: SearchResult[] = [];

      if (data.AbstractText && data.AbstractURL) {
        results.push({
          id: 'ddg-abstract',
          title: data.Heading ?? query,
          url: data.AbstractURL,
          displayUrl: data.AbstractURL,
          description: data.AbstractText,
          category: 'all',
          source: 'duckduckgo',
          sourceName: data.AbstractSource ?? 'DuckDuckGo',
          relevanceScore: 0.95,
          isLocal: false,
          isSponsored: false,
        });
      }

      if (data.RelatedTopics && Array.isArray(data.RelatedTopics)) {
        for (const topic of data.RelatedTopics) {
          if (topic.FirstURL && topic.Text) {
            results.push({
              id: `ddg-rt-${results.length}`,
              title: topic.Text.split(' - ')[0] || topic.Text.substring(0, 80),
              url: topic.FirstURL,
              displayUrl: topic.FirstURL,
              description: topic.Text,
              category: 'all',
              source: 'duckduckgo',
              sourceName: 'DuckDuckGo',
              thumbnailUrl: topic.Icon?.URL || undefined,
              relevanceScore: 0.7 - results.length * 0.03,
              isLocal: false,
              isSponsored: false,
            });
          }
          if (topic.Topics && Array.isArray(topic.Topics)) {
            for (const sub of topic.Topics) {
              if (sub.FirstURL && sub.Text) {
                results.push({
                  id: `ddg-sub-${results.length}`,
                  title: sub.Text.split(' - ')[0] || sub.Text.substring(0, 80),
                  url: sub.FirstURL,
                  displayUrl: sub.FirstURL,
                  description: sub.Text,
                  category: 'all',
                  source: 'duckduckgo',
                  sourceName: 'DuckDuckGo',
                  thumbnailUrl: sub.Icon?.URL || undefined,
                  relevanceScore: 0.6 - results.length * 0.02,
                  isLocal: false,
                  isSponsored: false,
                });
              }
            }
          }
        }
      }

      if (data.Results && Array.isArray(data.Results)) {
        for (const r of data.Results) {
          if (r.FirstURL && r.Text) {
            results.push({
              id: `ddg-res-${results.length}`,
              title: r.Text,
              url: r.FirstURL,
              displayUrl: r.FirstURL,
              description: r.Text,
              category: 'all',
              source: 'duckduckgo',
              sourceName: 'DuckDuckGo',
              relevanceScore: 0.85,
              isLocal: false,
              isSponsored: false,
            });
          }
        }
      }

      return {
        results: results.slice(0, 15),
        totalResults: results.length,
        hasMore: false,
        suggestions: [],
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://api.duckduckgo.com/?q=test&format=json&no_html=1', {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
