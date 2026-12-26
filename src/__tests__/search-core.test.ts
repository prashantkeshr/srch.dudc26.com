import { describe, it, expect } from 'vitest';
import { buildKey } from '../cache/searchCache';
import { deduplicateResults, interleaveBySource, normalizeUrl, rankResults } from '../engines/orchestration/orchestrator';
import type { SearchResult } from '../types/search';

const r = (over: Partial<SearchResult>): SearchResult => ({
  id: over.id ?? 'x',
  title: 'Title',
  category: 'all',
  source: 'a',
  sourceName: 'A',
  isLocal: false,
  isSponsored: false,
  ...over,
});

describe('cache key', () => {
  it('is stable for the same inputs and ignores query case/whitespace', () => {
    expect(buildKey(' Cats ', 'all', 1, { safeSearch: 'moderate' })).toBe(buildKey('cats', 'all', 1, { safeSearch: 'moderate' }));
  });
  it('differs when filters differ', () => {
    expect(buildKey('cats', 'images', 1, { safeSearch: 'strict' })).not.toBe(buildKey('cats', 'images', 1, { safeSearch: 'off' }));
    expect(buildKey('cats', 'images', 1, { size: 'large' })).not.toBe(buildKey('cats', 'images', 1, {}));
  });
  it('ignores empty filter values and key order', () => {
    expect(buildKey('q', 'all', 1, { safeSearch: 'off', size: undefined })).toBe(buildKey('q', 'all', 1, { safeSearch: 'off' }));
    expect(buildKey('q', 'all', 1, { size: 'small', safeSearch: 'off' })).toBe(buildKey('q', 'all', 1, { safeSearch: 'off', size: 'small' }));
  });
  it('differs by page and category', () => {
    expect(buildKey('q', 'all', 1)).not.toBe(buildKey('q', 'all', 2));
    expect(buildKey('q', 'all', 1)).not.toBe(buildKey('q', 'news', 1));
  });
});

describe('normalizeUrl', () => {
  it('treats http/https, www and trailing slash as the same page', () => {
    expect(normalizeUrl('https://www.example.com/a/')).toBe(normalizeUrl('http://example.com/a'));
  });
  it('drops tracking parameters but keeps meaningful ones', () => {
    expect(normalizeUrl('https://example.com/a?utm_source=x&fbclid=1')).toBe(normalizeUrl('https://example.com/a'));
    expect(normalizeUrl('https://youtube.com/watch?v=one')).not.toBe(normalizeUrl('https://youtube.com/watch?v=two'));
  });
});

describe('deduplicateResults', () => {
  it('keeps the best-scored copy and records how many sources agreed', () => {
    const out = deduplicateResults([
      r({ id: '1', url: 'https://example.com/a', source: 'brave', relevanceScore: 0.4 }),
      r({ id: '2', url: 'https://www.example.com/a/', source: 'duckduckgo', relevanceScore: 0.9 }),
      r({ id: '3', url: 'https://example.com/b', source: 'brave' }),
    ]);
    expect(out).toHaveLength(2);
    const a = out.find((x) => x.url?.includes('/a'))!;
    expect(a.id).toBe('2');
    expect((a.metadata as { agreement?: number }).agreement).toBe(2);
  });
  it('does not merge different videos on the same host', () => {
    const out = deduplicateResults([
      r({ id: '1', url: 'https://youtube.com/watch?v=one' }),
      r({ id: '2', url: 'https://youtube.com/watch?v=two' }),
    ]);
    expect(out).toHaveLength(2);
  });
});

describe('rankResults', () => {
  it('puts an exact title match above an unrelated result', () => {
    const out = rankResults(
      [r({ id: 'x', title: 'Something else', relevanceScore: 0.6 }), r({ id: 'y', title: 'solar system', relevanceScore: 0.5 })],
      'solar system'
    );
    expect(out[0].id).toBe('y');
  });
  it('boosts results that several sources agree on', () => {
    const base = { title: 'same', relevanceScore: 0.5 };
    const out = rankResults(
      [r({ ...base, id: 'solo' }), r({ ...base, id: 'agreed', metadata: { agreement: 3 } })],
      'zzz'
    );
    expect(out[0].id).toBe('agreed');
  });
  it('never scores above 1', () => {
    const out = rankResults([r({ title: 'q', relevanceScore: 1, qualityScore: 1, source: 'wikimedia' })], 'q');
    expect(out[0].relevanceScore).toBeLessThanOrEqual(1);
  });
});

describe('interleaveBySource', () => {
  it('round-robins across sources and keeps each source in order', () => {
    const out = interleaveBySource([
      r({ id: 'a1', source: 'a' }), r({ id: 'a2', source: 'a' }), r({ id: 'a3', source: 'a' }),
      r({ id: 'b1', source: 'b' }), r({ id: 'c1', source: 'c' }),
    ]);
    expect(out.map((x) => x.id)).toEqual(['a1', 'b1', 'c1', 'a2', 'a3']);
  });
});
