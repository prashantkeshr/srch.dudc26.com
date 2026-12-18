// Ranking signals. Everything here is computed on-device: no data leaves the browser.

const STORAGE_KEY = 'dhurta-click-signals';
const SETTINGS_KEY = 'dhurta-search-settings';
const MAX_DOMAINS = 300;

/** Editorial trust per provider (additive score). Curated, reference-grade sources rank higher. */
export const SOURCE_TRUST: Record<string, number> = {
  wikimedia: 0.1, wikisearch: 0.08, wikidata: 0.06, wikibooks: 0.05, wikivoyage: 0.05,
  wikiquote: 0.04, wiktionary: 0.04, wikinews: 0.06, mediawikicommons: 0.06,
  stackexchange: 0.08, askubuntu: 0.06, github: 0.07, devdocs: 0.08, devto: 0.04,
  arxiv: 0.07, crossref: 0.07, semanticscholar: 0.07, openalex: 0.07, pubmed: 0.08,
  openlibrary: 0.05, gutenberg: 0.05, musicbrainz: 0.05,
  nasa: 0.08, met: 0.07, europeana: 0.05, openverse: 0.04,
  hackernews: 0.05, lobsters: 0.05, reddit: 0.03,
  brave: 0.04, duckduckgo: 0.04, searxng: 0.03, marginalia: 0.03, gdelt: 0.02,
};

type Clicks = Record<string, { n: number; t: number }>;

export function personalizationEnabled(): boolean {
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}');
    return s.personalizeRanking !== false;
  } catch { return true; }
}

function load(): Clicks {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Clicks; } catch { return {}; }
}

function hostOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

export function recordClick(url?: string): void {
  if (!url || !personalizationEnabled()) return;
  const host = hostOf(url);
  if (!host) return;
  const data = load();
  const cur = data[host] ?? { n: 0, t: 0 };
  data[host] = { n: cur.n + 1, t: Date.now() };
  const entries = Object.entries(data);
  if (entries.length > MAX_DOMAINS) {
    entries.sort((a, b) => b[1].t - a[1].t);
    for (const [k] of entries.slice(MAX_DOMAINS)) delete data[k];
  }
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* storage full */ }
}

/** Up to +0.12 for domains the user opened before; fades over ~60 days. Cached per ranking pass by the caller. */
export function clickBoost(clicks: Clicks, url?: string): number {
  const host = url ? hostOf(url) : '';
  const c = host ? clicks[host] : undefined;
  if (!c) return 0;
  const ageDays = (Date.now() - c.t) / 86_400_000;
  const recency = Math.max(0.3, 1 - ageDays / 60);
  return Math.min(0.12, Math.log2(1 + c.n) * 0.04) * recency;
}

export function loadClicks(): Clicks {
  return personalizationEnabled() ? load() : {};
}

export function clearClickSignals(): void {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
}
