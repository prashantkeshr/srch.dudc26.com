import { useState, useRef, useEffect, useCallback } from 'react';
import type { SensesImage } from '../../cache/backgroundCache';

interface Props {
  image: SensesImage | null;
  loaded: boolean;
  dim: number;
  blur: number;
  credit: { name: string; url: string } | null;
  onNext: () => void;
  videoSpeed?: number;
}

export function SensesBackground({ image, loaded, dim, blur, credit, onNext, videoSpeed = 0.6 }: Props) {
  const [transitioning, setTransitioning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const isVideo = image?.type === 'video';

  const handleVideoRef = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el) {
      el.playbackRate = videoSpeed;
      el.play().catch(() => {});
    }
  }, [videoSpeed]);

  useEffect(() => {
    const el = videoRef.current;
    if (el && isVideo) {
      el.playbackRate = videoSpeed;
      el.play().catch(() => {});
    }
  }, [videoSpeed, isVideo, image?.url]);

  if (!image || !loaded) return null;

  const handleNext = () => {
    setTransitioning(true);
    setTimeout(() => {
      onNext();
      setTimeout(() => setTransitioning(false), 100);
    }, 400);
  };

  return (
    <>
      {/* Background media */}
      <div
        className="fixed inset-0 z-0 overflow-hidden"
        style={{ filter: blur > 0 ? `blur(${blur}px)` : undefined }}
      >
        {isVideo ? (
          <video
            ref={handleVideoRef}
            key={image.url}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${transitioning ? 'opacity-0' : 'opacity-100'}`}
            src={image.url}
            autoPlay
            loop
            muted
            playsInline
            onCanPlay={(e) => {
              const el = e.currentTarget;
              el.playbackRate = videoSpeed;
              el.play().catch(() => {});
            }}
            onError={onNext}
          />
        ) : (
          <div
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-700 senses-ken-burns ${transitioning ? 'opacity-0' : 'opacity-100'}`}
            style={{ backgroundImage: `url(${image.url})` }}
          />
        )}
      </div>

      {/* Dim overlay */}
      {dim > 0 && (
        <div
          className="fixed inset-0 z-[1] pointer-events-none"
          style={{ backgroundColor: `rgba(0, 0, 0, ${dim / 100})` }}
        />
      )}

      {/* Extra dim behind center content for readability */}
      {dim > 0 && (
        <div
          className="fixed inset-0 z-[1] pointer-events-none flex items-center justify-center"
        >
          <div
            className="w-full max-w-3xl h-[80dvh] rounded-3xl"
            style={{
              background: `radial-gradient(ellipse at center, rgba(0,0,0,${Math.min(dim / 100 + 0.15, 0.7)}) 0%, transparent 70%)`,
            }}
          />
        </div>
      )}

      {/* Credit chip — bottom left */}
      {credit && (
        <div className="fixed bottom-[calc(4rem+0.75rem+env(safe-area-inset-bottom))] sm:bottom-4 left-3 sm:left-4 z-40 flex items-center gap-2">
          <a
            href={credit.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-medium text-white/80 hover:text-white bg-black/30 backdrop-blur-md border border-white/10 transition-all hover:bg-black/40"
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" /><path d="M12 8v8m-4-4h8" />
            </svg>
            {credit.name} on Senses
          </a>
          <button
            onClick={handleNext}
            className="w-7 h-7 rounded-full bg-black/30 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-black/40 transition-all"
            title="Next background"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M1 4v6h6M23 20v-6h-6" /><path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}
