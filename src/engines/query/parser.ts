import type { SearchQuery } from '../../types/search';

export function parseQuery(raw: string): SearchQuery {
  const query: SearchQuery = { raw, terms: [], exactPhrases: [], excludedTerms: [] };
  let remaining = raw.trim();

  const exactRegex = /"([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = exactRegex.exec(remaining)) !== null) {
    query.exactPhrases.push(match[1]);
  }
  remaining = remaining.replace(exactRegex, '').trim();

  const excludeRegex = /-(\S+)/g;
  while ((match = excludeRegex.exec(remaining)) !== null) {
    query.excludedTerms.push(match[1]);
  }
  remaining = remaining.replace(excludeRegex, '').trim();

  const siteMatch = remaining.match(/site:(\S+)/);
  if (siteMatch) {
    query.site = siteMatch[1];
    remaining = remaining.replace(siteMatch[0], '').trim();
  }

  const fileMatch = remaining.match(/filetype:(\S+)/);
  if (fileMatch) {
    query.fileType = fileMatch[1];
    remaining = remaining.replace(fileMatch[0], '').trim();
  }

  const beforeMatch = remaining.match(/before:(\S+)/);
  if (beforeMatch) {
    query.before = beforeMatch[1];
    remaining = remaining.replace(beforeMatch[0], '').trim();
  }

  const afterMatch = remaining.match(/after:(\S+)/);
  if (afterMatch) {
    query.after = afterMatch[1];
    remaining = remaining.replace(afterMatch[0], '').trim();
  }

  query.terms = remaining.split(/\s+/).filter(Boolean);
  return query;
}

export function buildProviderQuery(parsed: SearchQuery): string {
  let q = parsed.terms.join(' ');
  for (const phrase of parsed.exactPhrases) q += ` "${phrase}"`;
  for (const ex of parsed.excludedTerms) q += ` -${ex}`;
  if (parsed.site) q += ` site:${parsed.site}`;
  if (parsed.fileType) q += ` filetype:${parsed.fileType}`;
  return q.trim();
}
