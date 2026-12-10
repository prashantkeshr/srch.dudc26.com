import { useState } from 'react';
import type { SearchResult } from '../../types/search';
import { ExternalLinkIcon } from '../common/Icons';
import { BookmarkButton } from './BookmarkButton';
import { getSettings } from '../../hooks/useSettings';
import { highlightTerms } from '../../utils/highlight';

interface WebResultProps {
  result: SearchResult;
  query?: string;
  focused?: boolean;
}

export function WebResult({ result, query, focused }: WebResultProps) {
  const linkTarget = getSettings().openInNewTab ? '_blank' : '_self';
  const [faviconError, setFaviconError] = useState(false);
  const domain = (() => {
    try { return new URL(result.url ?? '').hostname.replace(/^www\./, ''); } catch { return ''; }
  })();

  const favicon = result.favicon ?? (result.url ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32` : undefined);

  const faviconFallback = (
    <span className="w-5 h-5 rounded-md bg-gradient-to-br from-[var(--color-blue-600)] to-[var(--color-cyan-500)] flex items-center justify-center shrink-0">
      <span className="text-white text-[9px] font-bold leading-none">{domain.charAt(0).toUpperCase()}</span>
    </span>
  );

  return (
    <article className={`group py-4 first:pt-0 ${focused ? 'pl-3 border-l-2 border-[var(--color-blue-600)] bg-[var(--bg-secondary)] -ml-3 rounded-r-lg' : ''}`}>
      <div className="flex items-center gap-2 mb-1.5">
        {favicon && !faviconError ? (
          <img
            src={favicon}
            alt=""
            width={18}
            height={18}
            className="rounded-md"
            onError={() => setFaviconError(true)}
          />
        ) : faviconFallback}
        <span className="text-xs text-[var(--text-tertiary)] truncate flex-1">{domain}</span>
        <BookmarkButton result={result} className="opacity-0 group-hover:opacity-100" />
      </div>

      <a
        href={result.url}
        target={linkTarget}
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-[var(--color-blue-600)] hover:underline"
      >
        <h3 className="text-[15px] font-semibold leading-snug line-clamp-1 font-display">
          {query ? highlightTerms(result.title, query) : result.title}
        </h3>
        <ExternalLinkIcon size={12} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
      </a>

      {result.description && (
        <p className="mt-1 text-[13px] text-[var(--text-secondary)] leading-relaxed line-clamp-2">
          {query ? highlightTerms(result.description, query) : result.description}
        </p>
      )}

      {result.publishedAt && (
        <time className="mt-1.5 block text-[11px] text-[var(--text-tertiary)]">
          {new Date(result.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
        </time>
      )}
    </article>
  );
}
