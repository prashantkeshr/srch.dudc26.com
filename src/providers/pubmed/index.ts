import type { SearchProvider, ProviderSearchParams, ProviderSearchResponse, ProviderConfig } from '../base/types';
import type { SearchResult } from '../../types/search';
import { getJson } from '../base/http';

const MEDICAL = /\b(disease|cancer|diabetes|symptom|symptoms|treatment|therapy|drug|vaccine|virus|infection|syndrome|disorder|clinical|medical|medicine|health|patient|surgery|diagnosis|cardio|heart|brain|alzheimer|covid|obesity|hypertension|antibiotic|immune|genetic|nutrition|dose|side\s+effects?)\b/i;

export class PubMedProvider implements SearchProvider {
  config: ProviderConfig = {
    id: 'pubmed',
    name: 'PubMed',
    enabled: true,
    baseUrl: 'https://eutils.ncbi.nlm.nih.gov',
    timeout: 7000,
    categories: ['all'],
  };

  async search({ query, page, signal }: ProviderSearchParams): Promise<ProviderSearchResponse> {
    if (page > 1 || !MEDICAL.test(query)) return { results: [], hasMore: false };
    const base = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
    const ids = await getJson(`${base}/esearch.fcgi?db=pubmed&retmode=json&retmax=4&sort=relevance&term=${encodeURIComponent(query)}`, signal, this.config.timeout);
    const list: string[] = ids?.esearchresult?.idlist ?? [];
    if (list.length === 0) return { results: [], hasMore: false };
    const sum = await getJson(`${base}/esummary.fcgi?db=pubmed&retmode=json&id=${list.join(',')}`, signal, this.config.timeout);
    const results: SearchResult[] = list.map((id, i): SearchResult | null => {
      const d = sum?.result?.[id];
      if (!d) return null;
      const authors = (d.authors ?? []).slice(0, 3).map((a: any) => a.name).join(', ');
      return {
        id: `pubmed-${id}`,
        title: String(d.title ?? 'Untitled').replace(/\.$/, ''),
        url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
        displayUrl: `pubmed.ncbi.nlm.nih.gov/${id}`,
        description: [authors, d.source, d.pubdate].filter(Boolean).join(' · '),
        category: 'all',
        source: 'pubmed',
        sourceName: 'PubMed',
        favicon: 'https://www.google.com/s2/favicons?domain=pubmed.ncbi.nlm.nih.gov&sz=32',
        publishedAt: d.sortpubdate ? String(d.sortpubdate).slice(0, 10).replace(/\//g, '-') : undefined,
        relevanceScore: 0.6 - i * 0.02,
        qualityScore: 0.7,
        isLocal: false,
        isSponsored: false,
      };
    }).filter((r): r is SearchResult => r !== null);
    return { results, hasMore: false };
  }

  async healthCheck(): Promise<boolean> {
    return (await getJson('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/einfo.fcgi?retmode=json', undefined, 4000)) !== null;
  }
}
