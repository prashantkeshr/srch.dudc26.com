import { useEffect, useCallback } from 'react';
import type { ImageResult } from '../../types/search';
import { XIcon, ExternalLinkIcon } from '../common/Icons';
import { SharePopup } from './SharePopup';

interface ImageLightboxProps {
  image: ImageResult;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export function ImageLightbox({ image, onClose, onPrev, onNext }: ImageLightboxProps) {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowLeft' && onPrev) onPrev();
    if (e.key === 'ArrowRight' && onNext) onNext();
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    if (isMobile) document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (isMobile) document.body.style.overflow = '';
    };
  }, [handleKeyDown]);

  return (
    <div
      data-overlay
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-w-[90vw] max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute -top-12 right-0 flex items-center gap-2">
          {image.imageUrl && (
            <a
              href={image.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white/80 hover:text-white bg-white/10 hover:bg-white/20 transition-colors"
            >
              Open image <ExternalLinkIcon size={10} />
            </a>
          )}
          {image.url && image.url !== image.imageUrl && (
            <a
              href={image.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white/80 hover:text-white bg-white/10 hover:bg-white/20 transition-colors"
            >
              Visit page <ExternalLinkIcon size={10} />
            </a>
          )}
          {(image.imageUrl ?? image.url) && (
            <SharePopup
              url={(image.url ?? image.imageUrl)!}
              title={image.title}
              description={image.description}
            />
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <XIcon size={20} />
          </button>
        </div>

        <img
          src={image.imageUrl ?? image.thumbnailUrl}
          alt={image.title}
          className="max-w-full max-h-[75dvh] object-contain rounded-xl"
        />

        <div className="mt-3 px-1">
          <p className="text-sm font-medium text-white line-clamp-2">{image.title}</p>
          <div className="mt-1 flex items-center gap-3 text-xs text-white/60">
            {image.creator && <span>by {image.creator}</span>}
            {image.dimensions && <span>{image.dimensions.width} × {image.dimensions.height}</span>}
            {image.license && (
              <span className="px-1.5 py-0.5 rounded bg-white/10 text-white/70">{image.license}</span>
            )}
          </div>
        </div>

        {onPrev && (
          <button
            onClick={onPrev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-14 p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}
        {onNext && (
          <button
            onClick={onNext}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-14 p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
