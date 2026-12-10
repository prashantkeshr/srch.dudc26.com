import type { NewsResult } from '../../types/search';
import { BookmarkButton } from './BookmarkButton';

interface NewsResultCardProps {
  result: NewsResult;
}

export function NewsResultCard({ result }: NewsResultCardProps) {
  const timeAgo = (dateStr?: string) => {
    if (!dateStr) return null;
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <a
      href={result.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex gap-4 py-4 first:pt-0"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          {result.sourceName && (
            <span className="text-[11px] font-semibold text-[var(--color-blue-600)] bg-[var(--color-blue-50)] px-2 py-0.5 rounded-md">{result.sourceName}</span>
          )}
          {result.publishedAt && (
            <span className="text-[11px] text-[var(--text-tertiary)]">{timeAgo(result.publishedAt)}</span>
          )}
          <BookmarkButton result={result} className="opacity-0 group-hover:opacity-100 ml-auto" />
        </div>
        <h3 className="text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--color-blue-600)] line-clamp-2 leading-snug transition-colors font-display">
          {result.title}
        </h3>
        {result.description && (
          <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] line-clamp-2">{result.description}</p>
        )}
      </div>

      {result.thumbnailUrl && (
        <div className="shrink-0 w-28 h-20 rounded-2xl overflow-hidden bg-[var(--bg-tertiary)]">
          <img src={result.thumbnailUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
        </div>
      )}
    </a>
  );
}
