import type { SearchResult } from '../../types/search';
import { ExternalLinkIcon } from '../common/Icons';
import { getSettings } from '../../hooks/useSettings';

interface WebResultProps {
  result: SearchResult;
}

export function WebResult({ result }: WebResultProps) {
  const linkTarget = getSettings().openInNewTab ? '_blank' : '_self';
  const domain = (() => {
    try { return new URL(result.url).hostname.replace(/^www\./, ''); } catch { return ''; }
  })();

  const favicon = result.favicon ?? (result.url ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32` : undefined);

  return (
    <article className="group py-4 first:pt-0">
      <div className="flex items-center gap-2 mb-1">
        {favicon && (
          <img
            src={favicon}
            alt=""
            width={16}
            height={16}
            className="rounded-sm"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        )}
        <span className="text-xs text-[var(--text-tertiary)] truncate">{domain}</span>
      </div>

      <a
        href={result.url}
        target={linkTarget}
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-[var(--color-blue-600)] hover:underline"
      >
        <h3 className="text-base font-medium leading-snug line-clamp-1">{result.title}</h3>
        <ExternalLinkIcon size={12} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
      </a>

      {result.description && (
        <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
          {result.description}
        </p>
      )}

      {result.publishedAt && (
        <time className="mt-1 block text-xs text-[var(--text-tertiary)]">
          {new Date(result.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
        </time>
      )}
    </article>
  );
}
