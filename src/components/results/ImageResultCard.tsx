import type { ImageResult } from '../../types/search';

interface ImageResultCardProps {
  result: ImageResult;
  onClick: () => void;
}

export function ImageResultCard({ result, onClick }: ImageResultCardProps) {
  return (
    <button
      onClick={onClick}
      className="group block w-full text-left rounded-2xl overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-primary)] hover:border-[var(--color-blue-500)] hover:shadow-[var(--shadow-md)] transition-all duration-200 cursor-pointer"
    >
      <div className="relative aspect-[4/3] bg-[var(--bg-tertiary)] overflow-hidden">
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
          <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-black/60 text-white backdrop-blur-sm">
            {result.dimensions.width}&times;{result.dimensions.height}
          </span>
        )}
        {result.source && (
          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-black/50 text-white/90 backdrop-blur-sm capitalize">
            {result.source}
          </span>
        )}
      </div>
      <div className="px-3 py-2">
        <p className="text-[11px] font-semibold text-[var(--text-primary)] line-clamp-2 leading-snug">{result.title}</p>
        {result.creator && (
          <p className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">by {result.creator}</p>
        )}
        {result.license && (
          <span className="mt-1 inline-block px-1.5 py-0.5 rounded-md text-[9px] font-medium bg-[var(--bg-tertiary)] text-[var(--text-tertiary)]">
            {result.license}
          </span>
        )}
      </div>
    </button>
  );
}
