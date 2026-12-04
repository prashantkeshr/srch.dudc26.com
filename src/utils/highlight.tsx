import { type ReactNode } from 'react';

export function highlightTerms(text: string, query: string): ReactNode {
  if (!text || !query) return text;

  const terms = query
    .replace(/"[^"]+"/g, '')
    .replace(/\b(site|filetype|before|after):\S+/g, '')
    .replace(/-\S+/g, '')
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const phrases = [...query.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const all = [...phrases, ...terms].filter(Boolean);

  if (all.length === 0) return text;

  const escaped = all.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-[var(--color-yellow-100)] text-[var(--text-primary)] rounded-sm px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}
