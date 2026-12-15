import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';

export class DevDocsProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'devdocs',
    name: 'MDN & DevDocs',
    enabled: true,
    timeout: 6000,
    categories: ['all'],
  };

  private devTerms = /\b(javascript|typescript|css|html|react|node|python|api|function|class|method|error|exception|promise|async|fetch|dom|regex|array|object|json|sql|git|docker|npm|yarn|webpack|vite|next\.?js|angular|vue|svelte|rust|go|java|kotlin|swift|flutter|django|flask|express|mongodb|postgres|mysql|redis|graphql|rest|http|tcp|udp|websocket|oauth|jwt|cors|xss|ssl|tls|linux|bash|shell|terminal|cli|sdk|code|debug|compile|deploy|test|mock|component|hook|state|props|render|middleware|router|controller|model|schema|migration|query|mutation|index|loop|map|filter|reduce|sort|parse|format|encode|decode|encrypt|hash|algorithm|data structure|linked list|tree|graph|stack|queue|heap|binary|recursion|memoize|cache|buffer|stream|pipe|fork|thread|process|mutex|semaphore|deadlock|race condition|garbage collect|memory leak|segfault|null pointer|undefined|NaN|infinity|boolean|string|number|integer|float|double|char|byte|bit|enum|interface|type|generic|template|annotation|decorator|closure|callback|event|listener|observer|pattern|singleton|factory|builder|adapter|proxy|facade|strategy|iterator|generator|yield|await|try|catch|throw|import|export|module|package|library|framework|runtime|compiler|interpreter|virtual machine|container|kubernetes|k8s|terraform|ansible|ci.?cd|pipeline|github actions|jenkins|nginx|apache|load balancer|reverse proxy|cdn|dns|tcp.?ip|ssl.?tls|firewall|vpn|ssh|ftp|smtp|imap|pop3|webhook|microservice|monolith|serverless|lambda|edge function|web worker|service worker|pwa|spa|ssr|ssg|csr|hydration|bundler|transpiler|linter|formatter|prettier|eslint|typescript|babel|postcss|tailwind|bootstrap|material ui|chakra|styled.?components|scss|sass|less|css.?in.?js)\b/i;

  async search(params: ProviderSearchParams): Promise<ProviderSearchResponse> {
    const { query, page, signal } = params;
    if (page > 1 || !this.devTerms.test(query)) return { results: [], hasMore: false };

    const url = `https://developer.mozilla.org/api/v1/search?q=${encodeURIComponent(query)}&size=5&locale=en-US`;

    try {
      const timeoutSignal = AbortSignal.timeout(this.config.timeout ?? 6000);
      const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
      const res = await fetch(url, { signal: combinedSignal });
      if (!res.ok) throw new Error(`MDN returned ${res.status}`);
      const data = await res.json();

      const docs = data.documents ?? [];
      const results: SearchResult[] = docs.map((doc: Record<string, unknown>, i: number): SearchResult => ({
        id: `mdn-${i}`,
        title: String(doc.title ?? ''),
        url: `https://developer.mozilla.org${doc.mdn_url}`,
        displayUrl: `developer.mozilla.org${doc.mdn_url}`,
        description: String(doc.summary ?? ''),
        category: 'all',
        source: 'devdocs',
        sourceName: 'MDN Web Docs',
        favicon: 'https://developer.mozilla.org/favicon-48x48.png',
        relevanceScore: 0.7 - i * 0.03,
        isLocal: false,
        isSponsored: false,
      }));

      return {
        results,
        totalResults: data.metadata?.total?.value ?? results.length,
        hasMore: false,
      };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      return { results: [], hasMore: false };
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch('https://developer.mozilla.org/api/v1/search?q=html&size=1&locale=en-US', {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
