import type { VideoResult } from '../../types/search';
import { BookmarkButton } from './BookmarkButton';

interface VideoResultCardProps {
  result: VideoResult;
}

export function VideoResultCard({ result }: VideoResultCardProps) {
  const meta = result.metadata as Record<string, unknown> | undefined;
  const channelName = result.channelName || (meta?.channelName as string) || result.author || '';
  const viewCount = result.viewCount ?? (meta?.viewCount as number | undefined);
  const platform = result.platform || (meta?.platform as string) || '';
  const isShort = result.isShortForm ?? (meta?.isShortForm as boolean | undefined);

  const formatDuration = (seconds?: number) => {
    if (!seconds) return null;
    if (seconds >= 3600) {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const formatViewCount = (count: number) => {
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M views`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K views`;
    return `${count.toLocaleString()} views`;
  };

  return (
    <a
      href={result.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex gap-4 py-4 first:pt-0"
    >
      <div className="relative shrink-0 w-56 aspect-video rounded-2xl overflow-hidden bg-[var(--bg-tertiary)]">
        {result.thumbnailUrl ? (
          <img src={result.thumbnailUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[var(--text-tertiary)]">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
          </div>
        )}
        {result.duration != null && (
          <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-black/80 text-white tabular-nums">
            {formatDuration(result.duration)}
          </span>
        )}
        {isShort && (
          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-red-600 text-white">
            SHORT
          </span>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><polygon points="6 3 20 12 6 21 6 3" /></svg>
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-0 py-0.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--color-blue-600)] line-clamp-2 leading-snug transition-colors font-display">
            {result.title}
          </h3>
          <BookmarkButton result={result} className="opacity-0 group-hover:opacity-100 shrink-0" />
        </div>
        {channelName && (
          <p className="mt-1.5 text-xs text-[var(--text-tertiary)] flex items-center gap-1.5">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="shrink-0 opacity-60"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
            {channelName}
          </p>
        )}
        {result.description && (
          <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] line-clamp-2">{result.description}</p>
        )}
        <div className="mt-2 flex items-center gap-3 text-[11px] text-[var(--text-tertiary)]">
          {viewCount != null && viewCount > 0 && <span>{formatViewCount(viewCount)}</span>}
          {result.publishedAt && (
            <span>{new Date(result.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
          )}
          {platform && (
            <span className="inline-flex items-center gap-1 capitalize">
              {platform === 'youtube' && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="text-red-600"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/><polygon points="9.545 15.568 15.818 12 9.545 8.432" fill="white"/></svg>
              )}
              {platform}
            </span>
          )}
        </div>
      </div>
    </a>
  );
}
