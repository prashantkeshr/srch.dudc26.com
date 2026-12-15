import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class AskUbuntuProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'askubuntu',
    name: 'Ask Ubuntu & SuperUser',
    enabled: true,
    baseUrl: 'https://api.stackexchange.com',
    timeout: 5000,
    categories: ['all'],
  };

  private techTerms = /\b(ubuntu|linux|windows|mac|macos|install|uninstall|driver|boot|grub|terminal|command line|bash|shell|apt|snap|flatpak|wifi|bluetooth|network|printer|dual boot|partition|filesystem|mount|permission|sudo|root|ssh|firewall|port|server|apache|nginx|docker|virtual|vm|cpu|ram|disk|ssd|hdd|gpu|monitor|display|resolution|sound|audio|keyboard|mouse|touchpad|battery|power|update|upgrade|error|fix|solve|troubleshoot|crash|freeze|slow|lag|memory|storage|backup|restore|recovery|format|delete|remove|config|setup|settings|registry|bios|uefi|firmware|hardware|software|app|program|package|repository|desktop|laptop|computer|pc|device)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.techTerms.test(query)) return { results: [], hasMore: false };

    const sites = this.getSites(query);
    const url = `https://api.stackexchange.com/2.3/search/excerpts?order=desc&sort=relevance&q=${encodeURIComponent(query)}&site=${sites[0]}&pagesize=4&page=1&filter=default`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 5000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) return { results: [], hasMore: false };
      const data = await res.json();

      const items = data.items ?? [];
      const siteInfo = this.getSiteInfo(sites[0]);

      const results: SearchResult[] = items.map((item: Record<string, unknown>, i: number): SearchResult => {
        const questionId = item.question_id ?? item.answer_id;
        const itemUrl = `${siteInfo.baseUrl}/questions/${questionId}`;
        const title = String(item.title ?? '')
          .replace(/&#(\d+);/g, (_, c) => String.fromCharCode(Number(c)))
          .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
        const excerpt = String(item.excerpt ?? '').replace(/<[^>]*>/g, '').substring(0, 180);

        return {
          id: `au-${i}`,
          title,
          url: itemUrl,
          displayUrl: itemUrl,
          description: excerpt,
          category: 'all',
          source: 'askubuntu',
          sourceName: siteInfo.name,
          favicon: siteInfo.favicon,
          publishedAt: item.creation_date ? new Date(Number(item.creation_date) * 1000).toISOString() : undefined,
          relevanceScore: 0.6 - i * 0.03,
          isLocal: false,
          isSponsored: false,
        };
      });

      return { results, totalResults: results.length, hasMore: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  private getSites(query: string): string[] {
    const q = query.toLowerCase();
    if (/ubuntu|apt|snap|grub|gnome|kde/i.test(q)) return ['askubuntu'];
    if (/server|devops|sysadmin|nginx|apache|docker/i.test(q)) return ['serverfault'];
    return ['superuser'];
  }

  private getSiteInfo(site: string) {
    const map: Record<string, { name: string; baseUrl: string; favicon: string }> = {
      askubuntu: { name: 'Ask Ubuntu', baseUrl: 'https://askubuntu.com', favicon: 'https://cdn.sstatic.net/Sites/askubuntu/Img/favicon.ico' },
      superuser: { name: 'Super User', baseUrl: 'https://superuser.com', favicon: 'https://cdn.sstatic.net/Sites/superuser/Img/favicon.ico' },
      serverfault: { name: 'Server Fault', baseUrl: 'https://serverfault.com', favicon: 'https://cdn.sstatic.net/Sites/serverfault/Img/favicon.ico' },
    };
    return map[site] ?? map.superuser;
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://api.stackexchange.com/2.3/info?site=superuser', {
        signal: AbortSignal.timeout(4000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
