import type { NewsResult } from '../../types/search';
import { BookmarkButton } from './BookmarkButton';
import { SharePopup } from './SharePopup';
import { recordClick } from '../../engines/ranking/signals';

interface NewsResultCardProps {
  result: NewsResult;
}

export function NewsResultCard({ result }: NewsResultCardProps) {
  const timeAgo = (dateStr?: string) => {
    if (!dateStr) return null;
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return '1 day ago';
    if (days < 7) return `${days} days ago`;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <a
      href={result.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => recordClick(result.url)}
      onAuxClick={() => recordClick(result.url)}
      className="group flex gap-5 py-5 border-b border-[var(--border-primary)] last:border-0"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          {result.sourceName && (
            <span className="text-xs font-medium text-[var(--text-secondary)]">{result.sourceName}</span>
          )}
          {result.publishedAt && (
            <>
              <span className="text-[var(--text-tertiary)]">·</span>
              <span className="text-xs text-[var(--text-tertiary)]">{timeAgo(result.publishedAt)}</span>
            </>
          )}
          <div className="flex items-center gap-0.5 reveal-on-hover ml-auto">
            <SharePopup url={result.url ?? ''} title={result.title} description={result.description} />
            <BookmarkButton result={result} />
          </div>
        </div>
        <h3 className="text-lg font-medium text-[var(--text-primary)] group-hover:text-[var(--link-color)] line-clamp-2 leading-snug transition-colors">
          {result.title}
        </h3>
        {result.description && (
          <p className="mt-2 text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed">{result.description}</p>
        )}
      </div>

      {result.thumbnailUrl && (
        <div className="shrink-0 w-32 h-24 rounded-xl overflow-hidden bg-[var(--bg-secondary)]">
          <img src={result.thumbnailUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
        </div>
      )}
    </a>
  );
}
