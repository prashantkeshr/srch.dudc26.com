import { useState, useEffect, useCallback, useLayoutEffect, useRef } from 'react';

const TOUR_KEY = 'dhurta-tour-completed';

interface TourStep {
  title: string;
  description: string;
  icon: string;
  target?: string;
  position?: 'center' | 'top' | 'bottom';
}

const STEPS: TourStep[] = [
  {
    title: 'Welcome to Dhurta Search',
    description: 'Your privacy-first, AI-powered universal search engine. Everything runs on your device — no tracking, no cookies, no data collection.',
    icon: '🔱',
    position: 'center',
  },
  {
    title: 'Powerful Search',
    description: 'Search the web, images, videos, news, and more — all from one place. Results come from multiple open-source providers simultaneously.',
    icon: '🔍',
    target: '[data-tour="search-bar"]',
    position: 'bottom',
  },
  {
    title: 'Multiple Categories',
    description: 'Switch between All, Images, Videos, News, Shopping, and AI Mode. Each category pulls from specialized providers for the best results.',
    icon: '📂',
    target: '[data-tour="category-pills"]',
    position: 'bottom',
  },
  {
    title: 'AI Mode',
    description: 'Get AI-powered summaries of your search results. Runs locally using your browser\'s built-in AI or Ollama — your queries never leave your device.',
    icon: '✨',
    target: '[data-tour="category-pills"]',
    position: 'bottom',
  },
  {
    title: 'Beautiful Backgrounds',
    description: 'Enjoy stunning landscape photos and videos from Senses. Customize the topic, blur, dim, and refresh rate in Settings.',
    icon: '🖼️',
    position: 'center',
  },
  {
    title: 'Customize Everything',
    description: 'Make it yours — change themes, clock format, shortcuts, search engines, and more. All preferences stay on your device.',
    icon: '⚙️',
    target: '[data-tour="settings-btn"]',
    position: 'bottom',
  },
  {
    title: 'Works Offline',
    description: 'Install Dhurta Search as a PWA for instant access. Cached results and backgrounds work even without internet.',
    icon: '📱',
    position: 'center',
  },
  {
    title: 'You\'re All Set!',
    description: 'Start searching with complete privacy. Your search, your device, your control.',
    icon: '🚀',
    position: 'center',
  },
];

export function ProductTour() {
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);
  const [highlight, setHighlight] = useState<DOMRect | null>(null);
  const [animating, setAnimating] = useState(false);
  const [cardPos, setCardPos] = useState<{ left: number; top: number; width: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (localStorage.getItem(TOUR_KEY)) return;
    const timer = setTimeout(() => setActive(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const updateHighlight = useCallback(() => {
    const target = STEPS[step]?.target;
    if (!target) { setHighlight(null); return; }
    const el = document.querySelector(target);
    if (el) {
      setHighlight(el.getBoundingClientRect());
    } else {
      setHighlight(null);
    }
  }, [step]);

  useEffect(() => {
    if (!active) return;
    const target = STEPS[step]?.target;
    if (target) document.querySelector(target)?.scrollIntoView({ block: 'nearest' });
    updateHighlight();
    window.addEventListener('resize', updateHighlight);
    window.addEventListener('scroll', updateHighlight, true);
    return () => {
      window.removeEventListener('resize', updateHighlight);
      window.removeEventListener('scroll', updateHighlight, true);
    };
  }, [active, step, updateHighlight]);

  useLayoutEffect(() => {
    if (!active || !highlight || !cardRef.current) { setCardPos(null); return; }
    const margin = 12;
    const gap = 28;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(448, vw - margin * 2);
    const height = cardRef.current.offsetHeight;
    const left = Math.min(Math.max(margin, highlight.left + highlight.width / 2 - width / 2), vw - width - margin);
    const below = highlight.bottom + gap;
    const above = highlight.top - gap - height;
    let top: number;
    if (below + height <= vh - margin) top = below;
    else if (above >= margin) top = above;
    else top = Math.max(margin, vh - height - margin);
    setCardPos({ left, top, width });
  }, [active, highlight, step]);

  const goNext = () => {
    if (step >= STEPS.length - 1) { finish(); return; }
    setAnimating(true);
    setTimeout(() => { setStep(s => s + 1); setAnimating(false); }, 200);
  };

  const goPrev = () => {
    if (step <= 0) return;
    setAnimating(true);
    setTimeout(() => { setStep(s => s - 1); setAnimating(false); }, 200);
  };

  const finish = () => {
    setActive(false);
    localStorage.setItem(TOUR_KEY, 'true');
  };

  if (!active) return null;

  const currentStep = STEPS[step];
  const isFirst = step === 0;
  const isLast = step === STEPS.length - 1;
  const pad = 12;

  return (
    <div className="fixed inset-0 z-[9999]" role="dialog" aria-label="Product tour">
      {/* Overlay */}
      <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }}>
        <defs>
          <mask id="tour-mask">
            <rect width="100%" height="100%" fill="white" />
            {highlight && (
              <rect
                x={highlight.left - pad}
                y={highlight.top - pad}
                width={highlight.width + pad * 2}
                height={highlight.height + pad * 2}
                rx="16"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width="100%" height="100%"
          fill="rgba(0,0,0,0.75)"
          mask="url(#tour-mask)"
          style={{ pointerEvents: 'auto' }}
        />
      </svg>

      {/* Spotlight ring */}
      {highlight && (
        <div
          className="absolute rounded-2xl border-2 border-[var(--color-blue-500)] shadow-[0_0_0_4px_rgba(59,130,246,0.2)] pointer-events-none transition-all duration-500 ease-out"
          style={{
            left: highlight.left - pad,
            top: highlight.top - pad,
            width: highlight.width + pad * 2,
            height: highlight.height + pad * 2,
          }}
        />
      )}

      {/* Card */}
      <div
        ref={cardRef}
        className={`
          absolute z-10 max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl
          ${!highlight ? 'top-1/2 left-1/2 w-[calc(100vw-24px)] max-w-md -translate-x-1/2 -translate-y-1/2' : ''}
          transition-opacity duration-300 ease-out
          ${animating ? 'opacity-0' : 'opacity-100'}
        `}
        style={highlight ? (cardPos ?? { left: 12, top: 12, width: Math.min(448, window.innerWidth - 24), visibility: 'hidden' as const }) : undefined}
      >
        <div className="rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] shadow-2xl overflow-hidden">
          {/* Progress bar */}
          <div className="h-1 bg-[var(--bg-secondary)]">
            <div
              className="h-full bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] transition-all duration-500 ease-out"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>

          <div className="p-5 sm:p-6">
            {/* Icon */}
            <div className="text-3xl sm:text-4xl mb-3">{currentStep.icon}</div>

            {/* Content */}
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
              {currentStep.title}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5">
              {currentStep.description}
            </p>

            {/* Step indicator */}
            <div className="flex items-center gap-1.5 mb-5">
              {STEPS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setAnimating(true); setTimeout(() => { setStep(i); setAnimating(false); }, 200); }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === step
                      ? 'w-6 bg-[var(--color-blue-600)]'
                      : i < step
                        ? 'w-1.5 bg-[var(--color-blue-400)]'
                        : 'w-1.5 bg-[var(--bg-tertiary)]'
                  }`}
                  aria-label={`Go to step ${i + 1}`}
                />
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-2">
                {!isFirst && (
                  <button
                    onClick={goPrev}
                    className="px-3 sm:px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-all"
                  >
                    Back
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                {!isLast && (
                  <button
                    onClick={finish}
                    className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
                  >
                    Skip tour
                  </button>
                )}
                <button
                  onClick={goNext}
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-[var(--color-blue-600)] text-white hover:bg-[var(--color-blue-700)] transition-colors shadow-lg shadow-blue-500/20"
                >
                  {isLast ? 'Get Started' : isFirst ? 'Take a Tour' : 'Next'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function resetTour() {
  localStorage.removeItem(TOUR_KEY);
}
