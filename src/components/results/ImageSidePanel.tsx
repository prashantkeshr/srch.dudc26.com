import { useEffect, useRef } from 'react';
import type { ImageResult } from '../../types/search';
import { SharePopup } from './SharePopup';

const XIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
);

const ChevronIcon = ({ direction, size = 20 }: { direction: 'up' | 'down'; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    {direction === 'up' ? <path d="m18 15-6-6-6 6" /> : <path d="m6 9 6 6 6-6" />}
  </svg>
);

const ExternalLinkIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" x2="21" y1="14" y2="3" />
  </svg>
);

interface ImageSidePanelProps {
  image: ImageResult;
  allImages: ImageResult[];
  currentIndex: number;
  onClose: () => void;
  onSelect: (index: number) => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export function ImageSidePanel({ image, allImages, currentIndex, onClose, onSelect, onPrev, onNext }: ImageSidePanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowUp' && onPrev) { e.preventDefault(); onPrev(); }
      if (e.key === 'ArrowDown' && onNext) { e.preventDefault(); onNext(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [currentIndex]);

  const relatedImages = allImages.filter((_, i) => i !== currentIndex).slice(0, 8);

  return (
    <div className="fixed top-0 right-0 h-full w-[420px] max-w-[90vw] bg-[var(--bg-primary)] border-l border-[var(--border-primary)] z-50 flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-primary)] shrink-0">
        <div className="flex items-center gap-2">
          {onPrev && (
            <button onClick={onPrev} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors" aria-label="Previous image">
              <ChevronIcon direction="up" size={18} />
            </button>
          )}
          {onNext && (
            <button onClick={onNext} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors" aria-label="Next image">
              <ChevronIcon direction="down" size={18} />
            </button>
          )}
          <span className="text-xs text-[var(--text-tertiary)] ml-1 tabular-nums">{currentIndex + 1} of {allImages.length}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <SharePopup url={(image.url ?? image.imageUrl)!} title={image.title} description={image.description} />
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors" aria-label="Close">
            <XIcon size={18} />
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div ref={panelRef} className="flex-1 overflow-y-auto">
        {/* Main image */}
        <div className="relative bg-[var(--bg-secondary)]">
          <img
            src={image.imageUrl ?? image.thumbnailUrl}
            alt={image.title}
            className="w-full max-h-[50vh] object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 75"><rect fill="%23e2e8f0" width="100" height="75"/><text x="50" y="40" text-anchor="middle" fill="%2394a3b8" font-size="12">Image unavailable</text></svg>';
            }}
          />
        </div>

        {/* Image info */}
        <div className="px-4 py-3 border-b border-[var(--border-primary)]">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] line-clamp-2 leading-snug">{image.title}</h3>
          {image.description && (
            <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed">{image.description}</p>
          )}
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {image.dimensions && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-[var(--bg-tertiary)] text-[var(--text-secondary)] tabular-nums">
                {image.dimensions.width} &times; {image.dimensions.height}
              </span>
            )}
            {image.creator && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-[var(--bg-tertiary)] text-[var(--text-secondary)]">
                {image.creator}
              </span>
            )}
            {image.license && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-green-900/30 text-green-400">
                {image.license}
              </span>
            )}
            {image.source && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-blue-900/30 text-blue-400 capitalize">
                {image.source}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2">
            {image.imageUrl && (
              <a
                href={image.imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--color-blue-600)] text-white hover:bg-[var(--color-blue-700)] transition-colors"
              >
                Open image <ExternalLinkIcon size={10} />
              </a>
            )}
            {image.url && image.url !== image.imageUrl && (
              <a
                href={image.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]/80 transition-colors"
              >
                Visit page <ExternalLinkIcon size={10} />
              </a>
            )}
          </div>
        </div>

        {/* Related images */}
        {relatedImages.length > 0 && (
          <div className="px-4 py-3">
            <h4 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2.5">Related images</h4>
            <div className="grid grid-cols-4 gap-1.5">
              {relatedImages.map((img, idx) => {
                const originalIndex = allImages.indexOf(img);
                return (
                  <button
                    key={img.id}
                    ref={originalIndex === currentIndex ? selectedRef : undefined}
                    onClick={() => onSelect(originalIndex)}
                    className="group relative aspect-square rounded-lg overflow-hidden bg-[var(--bg-tertiary)] hover:ring-2 hover:ring-[var(--color-blue-500)] transition-all"
                  >
                    <img
                      src={img.thumbnailUrl ?? img.imageUrl}
                      alt={img.title}
                      loading={idx < 4 ? 'eager' : 'lazy'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
