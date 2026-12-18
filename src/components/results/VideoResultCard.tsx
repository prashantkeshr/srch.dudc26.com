import type { VideoResult } from '../../types/search';
import { BookmarkButton } from './BookmarkButton';
import { SharePopup } from './SharePopup';
import { recordClick } from '../../engines/ranking/signals';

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
      onClick={() => recordClick(result.url)}
      onAuxClick={() => recordClick(result.url)}
      className="group flex flex-col sm:flex-row gap-3 sm:gap-5"
    >
      <div className="relative shrink-0 w-full sm:w-[280px] aspect-video rounded-xl overflow-hidden bg-[var(--bg-secondary)]">
        {result.thumbnailUrl ? (
          <img src={result.thumbnailUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[var(--text-tertiary)]">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
          </div>
        )}
        {result.duration != null && (
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-black/80 text-white tabular-nums">
            {formatDuration(result.duration)}
          </span>
        )}
        {isShort && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-red-600 text-white tracking-wide">
            SHORT
          </span>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><polygon points="6 3 20 12 6 21 6 3" /></svg>
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-0 py-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-medium text-[var(--text-primary)] group-hover:text-[var(--link-color)] line-clamp-2 leading-snug transition-colors">
            {result.title}
          </h3>
          <div className="flex items-center gap-0.5 reveal-on-hover shrink-0 mt-0.5">
            <SharePopup url={result.url ?? ''} title={result.title} description={result.description} />
            <BookmarkButton result={result} />
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs text-[var(--text-tertiary)]">
          {viewCount != null && viewCount > 0 && <span>{formatViewCount(viewCount)}</span>}
          {viewCount != null && viewCount > 0 && result.publishedAt && <span>·</span>}
          {result.publishedAt && (
            <span>{new Date(result.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
          )}
        </div>
        {channelName && (
          <p className="mt-2 text-xs text-[var(--text-tertiary)] flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center shrink-0">
              <span className="text-[10px] font-semibold text-[var(--text-tertiary)]">{channelName.charAt(0).toUpperCase()}</span>
            </span>
            {channelName}
          </p>
        )}
        {result.description && (
          <p className="mt-2 text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed">{result.description}</p>
        )}
        {platform && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
            {platform === 'youtube' && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-red-600"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/><polygon points="9.545 15.568 15.818 12 9.545 8.432" fill="white"/></svg>
            )}
            {platform === 'dailymotion' && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-blue-500"><path d="M12.004 2.312a9.69 9.69 0 1 0 9.69 9.69 9.69 9.69 0 0 0-9.69-9.69zm3.263 13.418a3.834 3.834 0 0 1-2.76 1.14 3.136 3.136 0 0 1-3.21-3.42 3.572 3.572 0 0 1 3.63-3.63 3.263 3.263 0 0 1 2.4 1.02V8.472h2.1v8.868a9.6 9.6 0 0 1-.06 1.14h-2.04zm0-3.3a2.1 2.1 0 0 0-1.68-.84 1.86 1.86 0 0 0-1.86 2.04 1.8 1.8 0 0 0 1.8 1.98 2.16 2.16 0 0 0 1.74-.84z"/></svg>
            )}
            {platform === 'vimeo' && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-cyan-600"><path d="M23.977 6.416c-.105 2.338-1.739 5.543-4.894 9.609-3.268 4.247-6.026 6.37-8.29 6.37-1.409 0-2.578-1.294-3.553-3.881L5.322 11.4C4.603 8.816 3.834 7.522 3.01 7.522c-.179 0-.806.378-1.881 1.132L0 7.197c1.185-1.044 2.351-2.084 3.501-3.128C5.08 2.701 6.266 1.984 7.055 1.91c1.867-.18 3.016 1.1 3.447 3.838.465 2.953.789 4.789.971 5.507.539 2.45 1.131 3.674 1.776 3.674.502 0 1.256-.796 2.265-2.385 1.004-1.589 1.54-2.797 1.612-3.628.144-1.371-.395-2.061-1.614-2.061-.574 0-1.167.121-1.777.391 1.186-3.868 3.434-5.757 6.762-5.637 2.473.06 3.628 1.664 3.493 4.797l-.013.01z"/></svg>
            )}
            {platform === 'odysee' && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-pink-500"><circle cx="12" cy="12" r="10"/></svg>
            )}
            {platform === 'peertube' && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-orange-500"><polygon points="1 3 23 12 1 21 1 3"/></svg>
            )}
            <span className="capitalize">{platform}</span>
          </div>
        )}
      </div>
    </a>
  );
}
