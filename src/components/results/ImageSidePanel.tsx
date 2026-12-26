import { useEffect, useRef, useState, useCallback } from 'react';
import type { ImageResult } from '../../types/search';
import { SharePopup } from './SharePopup';

const XIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
);

const ArrowIcon = ({ direction, size = 18 }: { direction: 'left' | 'right'; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    {direction === 'left' ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}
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
  const scrollRef = useRef<HTMLDivElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    setImageLoaded(false);
  }, [image.imageUrl]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) { e.preventDefault(); onPrev(); }
      if (e.key === 'ArrowRight' && onNext) { e.preventDefault(); onNext(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentIndex]);

  const handleImageLoad = useCallback(() => setImageLoaded(true), []);

  const relatedImages = allImages.filter((_, i) => i !== currentIndex).slice(0, 12);

  return (
    <div data-overlay className="sticky top-20 h-[calc(100dvh-6rem)] bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border-primary)] overflow-hidden flex flex-col animate-in slide-in-from-right-5 duration-300">
      {/* Header bar */}
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[var(--border-primary)] shrink-0">
        <div className="flex items-center gap-1.5">
          {onPrev && (
            <button onClick={onPrev} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors" aria-label="Previous image">
              <ArrowIcon direction="left" size={16} />
            </button>
          )}
          {onNext && (
            <button onClick={onNext} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors" aria-label="Next image">
              <ArrowIcon direction="right" size={16} />
            </button>
          )}
          <span className="text-[11px] text-[var(--text-tertiary)] ml-0.5 tabular-nums">{currentIndex + 1} / {allImages.length}</span>
        </div>
        <div className="flex items-center gap-1">
          <SharePopup url={(image.url ?? image.imageUrl)!} title={image.title} description={image.description} />
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" aria-label="Close">
            <XIcon size={16} />
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {/* Image preview */}
        <div className="relative bg-black/20 flex items-center justify-center min-h-[220px]">
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-7 h-7 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
            </div>
          )}
          <img
            src={image.imageUrl ?? image.thumbnailUrl}
            alt={image.title}
            className={`w-full max-h-[40dvh] object-contain transition-opacity duration-200 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={handleImageLoad}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 75"><rect fill="%231e293b" width="100" height="75"/><text x="50" y="40" text-anchor="middle" fill="%2394a3b8" font-size="10">Image unavailable</text></svg>';
              setImageLoaded(true);
            }}
          />
        </div>

        {/* Details */}
        <div className="px-4 py-3 space-y-2.5">
          <h3 className="text-[13px] font-semibold text-[var(--text-primary)] leading-snug">{image.title}</h3>

          {image.description && (
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed line-clamp-2">{image.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            {image.dimensions && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[var(--bg-tertiary)] text-[var(--text-secondary)] tabular-nums">
                {image.dimensions.width} &times; {image.dimensions.height}
              </span>
            )}
            {image.creator && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[var(--bg-tertiary)] text-[var(--text-secondary)]">
                {image.creator}
              </span>
            )}
            {image.license && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-green-900/30 text-green-400">
                {image.license}
              </span>
            )}
            {image.source && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-blue-900/30 text-blue-400 capitalize">
                {image.source}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            {image.imageUrl && (
              <a
                href={image.imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium bg-[var(--color-blue-600)] text-white hover:bg-[var(--color-blue-700)] transition-colors"
              >
                Open image <ExternalLinkIcon size={10} />
              </a>
            )}
            {image.url && image.url !== image.imageUrl && (
              <a
                href={image.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
              >
                Visit page <ExternalLinkIcon size={10} />
              </a>
            )}
          </div>
        </div>

        {/* Related images */}
        {relatedImages.length > 0 && (
          <div className="px-4 py-3 border-t border-[var(--border-primary)]">
            <h4 className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-2">Related images</h4>
            <div className="grid grid-cols-4 gap-1.5">
              {relatedImages.map((img, idx) => {
                const originalIndex = allImages.indexOf(img);
                return (
                  <button
                    key={img.id}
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
