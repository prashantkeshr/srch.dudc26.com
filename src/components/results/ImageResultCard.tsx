import type { ImageResult } from '../../types/search';
import { SharePopup } from './SharePopup';

interface ImageResultCardProps {
  result: ImageResult;
  onClick: () => void;
  selected?: boolean;
}

export function ImageResultCard({ result, onClick, selected }: ImageResultCardProps) {
  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
      className={`group block w-full text-left rounded-xl overflow-hidden bg-[var(--bg-secondary)] hover:shadow-lg transition-all duration-200 cursor-pointer ${selected ? 'ring-2 ring-[var(--color-blue-500)] shadow-lg shadow-blue-500/20' : ''}`}
    >
      <div className="relative aspect-[3/2] bg-[var(--bg-tertiary)] overflow-hidden">
        <img
          src={result.thumbnailUrl ?? result.imageUrl}
          alt={result.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 75"><rect fill="%23e2e8f0" width="100" height="75"/><text x="50" y="40" text-anchor="middle" fill="%2394a3b8" font-size="12">No image</text></svg>';
          }}
        />
        {result.dimensions && (
          <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-black/70 text-white tabular-nums">
            {result.dimensions.width}&times;{result.dimensions.height}
          </span>
        )}
        {result.source && (
          <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded text-[10px] font-medium bg-black/60 text-white/90 capitalize">
            {result.source}
          </span>
        )}
        {selected && (
          <div className="absolute bottom-1.5 left-1.5">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--color-blue-500)" className="drop-shadow-md">
              <circle cx="12" cy="12" r="10" />
              <path d="m9 12 2 2 4-4" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>
      <div className="px-2.5 py-2 flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-[var(--text-primary)] line-clamp-1 leading-snug">{result.title}</p>
          {result.creator && (
            <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)] truncate">{result.creator}</p>
          )}
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <SharePopup url={result.url ?? result.imageUrl ?? ''} title={result.title} description={result.description} />
        </div>
      </div>
    </div>
  );
}
