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
  const panelRef = useRef<HTMLDivElement>(null);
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
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [currentIndex]);

  const relatedImages = allImages.filter((_, i) => i !== currentIndex).slice(0, 12);

  const handleImageLoad = useCallback(() => setImageLoaded(true), []);

  return (
    <div
      ref={panelRef}
      className="hidden md:block col-span-full bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border-primary)] overflow-hidden"
      style={{ gridColumn: '1 / -1' }}
    >
      <div className="flex flex-col lg:flex-row min-h-[320px] max-h-[70vh]">
        {/* Left — Image preview */}
        <div className="relative flex-1 flex items-center justify-center bg-black/20 min-h-[260px] lg:min-w-[400px]">
          {/* Nav arrows */}
          {onPrev && (
            <button
              onClick={onPrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white/80 hover:text-white transition-colors backdrop-blur-sm"
              aria-label="Previous image"
            >
              <ArrowIcon direction="left" />
            </button>
          )}
          {onNext && (
            <button
              onClick={onNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white/80 hover:text-white transition-colors backdrop-blur-sm"
              aria-label="Next image"
            >
              <ArrowIcon direction="right" />
            </button>
          )}

          {/* Loading shimmer */}
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
            </div>
          )}

          <img
            src={image.imageUrl ?? image.thumbnailUrl}
            alt={image.title}
            className={`max-w-full max-h-[70vh] object-contain transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={handleImageLoad}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 75"><rect fill="%231e293b" width="100" height="75"/><text x="50" y="40" text-anchor="middle" fill="%2394a3b8" font-size="10">Image unavailable</text></svg>';
              setImageLoaded(true);
            }}
          />
        </div>

        {/* Right — Details + related */}
        <div className="lg:w-[340px] xl:w-[380px] shrink-0 flex flex-col border-t lg:border-t-0 lg:border-l border-[var(--border-primary)] overflow-y-auto">
          {/* Close + nav header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-primary)] shrink-0">
            <span className="text-xs text-[var(--text-tertiary)] tabular-nums">{currentIndex + 1} of {allImages.length}</span>
            <div className="flex items-center gap-1">
              <SharePopup url={(image.url ?? image.imageUrl)!} title={image.title} description={image.description} />
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" aria-label="Close panel">
                <XIcon size={18} />
              </button>
            </div>
          </div>

          {/* Image details */}
          <div className="px-4 py-3 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug">{image.title}</h3>

            {image.description && (
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3">{image.description}</p>
            )}

            {/* Metadata badges */}
            <div className="flex flex-wrap items-center gap-1.5">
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

            {/* Action buttons */}
            <div className="flex items-center gap-2 pt-1">
              {image.imageUrl && (
                <a
                  href={image.imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[var(--color-blue-600)] text-white hover:bg-[var(--color-blue-700)] transition-colors"
                >
                  Open image <ExternalLinkIcon size={10} />
                </a>
              )}
              {image.url && image.url !== image.imageUrl && (
                <a
                  href={image.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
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
    </div>
  );
}
