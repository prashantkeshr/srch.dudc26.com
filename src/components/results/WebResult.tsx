import { useState } from 'react';
import type { SearchResult } from '../../types/search';
import { BookmarkButton } from './BookmarkButton';
import { SharePopup } from './SharePopup';
import { getSettings } from '../../hooks/useSettings';
import { highlightTerms } from '../../utils/highlight';
import { recordClick } from '../../engines/ranking/signals';

interface WebResultProps {
  result: SearchResult;
  query?: string;
  focused?: boolean;
}

export function WebResult({ result, query, focused }: WebResultProps) {
  const linkTarget = getSettings().openInNewTab ? '_blank' : '_self';
  const [faviconError, setFaviconError] = useState(false);

  const url = (() => {
    try { return new URL(result.url ?? ''); } catch { return null; }
  })();
  const domain = url?.hostname.replace(/^www\./, '') ?? '';
  const pathSegments = url?.pathname.split('/').filter(Boolean).slice(0, 2) ?? [];
  const breadcrumb = pathSegments.length > 0 ? ` › ${pathSegments.join(' › ')}` : '';

  // Only icons a provider already served from its own API host; never a third-party favicon service.
  const favicon = result.favicon && !result.favicon.includes('google.com/s2/favicons') ? result.favicon : undefined;

  const faviconFallback = (
    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[var(--color-blue-600)] to-[var(--color-cyan-500)] flex items-center justify-center shrink-0">
      <span className="text-white text-[11px] font-semibold leading-none">{domain.charAt(0).toUpperCase()}</span>
    </span>
  );

  return (
    <article aria-current={focused ? 'true' : undefined} className={`group pb-7 ${focused ? 'pl-4 border-l-[3px] border-[var(--color-blue-600)] bg-[var(--bg-secondary)]/50 -ml-4 rounded-r-xl' : ''}`}>
      {/* Site info row */}
      <div className="flex items-center gap-3 mb-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {favicon && !faviconError ? (
            <div className="w-7 h-7 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src={favicon}
                alt=""
                width={18}
                height={18}
                className="rounded-sm"
                loading="lazy"
                decoding="async"
                onError={() => setFaviconError(true)}
              />
            </div>
          ) : faviconFallback}
          <div className="min-w-0">
            <span className="text-sm text-[var(--text-primary)] font-medium line-clamp-1">{domain}</span>
            <span className="text-xs text-[var(--text-tertiary)] line-clamp-1 block">{result.displayUrl || `https://${domain}${breadcrumb}`}</span>
          </div>
        </div>
        <div className="flex items-center gap-0.5 reveal-on-hover shrink-0">
          {result.url && <SharePopup url={result.url} title={result.title} description={result.description} />}
          <BookmarkButton result={result} />
        </div>
      </div>

      {/* Title */}
      <a
        href={result.url}
        target={linkTarget}
        rel="noopener noreferrer"
        className="block"
        onClick={() => recordClick(result.url)}
        onAuxClick={() => recordClick(result.url)}
      >
        <h3 className="text-xl font-normal leading-snug text-[var(--link-color)] hover:underline decoration-1 underline-offset-2 line-clamp-2">
          {query ? highlightTerms(result.title, query) : result.title}
        </h3>
      </a>

      {/* Description */}
      {result.description && (
        <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-[1.58] line-clamp-3">
          {result.publishedAt && (
            <time className="text-[var(--text-tertiary)] mr-1.5">
              {new Date(result.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })} —
            </time>
          )}
          {query ? highlightTerms(result.description, query) : result.description}
        </p>
      )}
    </article>
  );
}
