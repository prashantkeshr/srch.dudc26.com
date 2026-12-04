import type { VideoResult } from '../../types/search';

interface VideoResultCardProps {
  result: VideoResult;
}

export function VideoResultCard({ result }: VideoResultCardProps) {
  const formatDuration = (seconds?: number) => {
    if (!seconds) return null;
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <a
      href={result.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex gap-4 py-4 first:pt-0"
    >
      <div className="relative shrink-0 w-56 aspect-video rounded-xl overflow-hidden bg-[var(--bg-tertiary)]">
        {result.thumbnailUrl ? (
          <img src={result.thumbnailUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[var(--text-tertiary)]">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
          </div>
        )}
        {result.duration != null && (
          <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-black/80 text-white">
            {formatDuration(result.duration)}
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0 py-0.5">
        <h3 className="text-base font-medium text-[var(--text-primary)] group-hover:text-[var(--color-blue-600)] line-clamp-2 leading-snug transition-colors">
          {result.title}
        </h3>
        {result.channelName && (
          <p className="mt-1 text-xs text-[var(--text-tertiary)]">{result.channelName}</p>
        )}
        {result.description && (
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] line-clamp-2">{result.description}</p>
        )}
        <div className="mt-2 flex items-center gap-3 text-xs text-[var(--text-tertiary)]">
          {result.viewCount != null && <span>{result.viewCount.toLocaleString()} views</span>}
          {result.publishedAt && (
            <span>{new Date(result.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
          )}
          {result.platform && <span className="capitalize">{result.platform}</span>}
        </div>
      </div>
    </a>
  );
}
