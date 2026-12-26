import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';

export function GoPage() {
  usePageMeta({ title: 'Redirecting — Dhurta Search', robots: 'noindex, nofollow' });
  const [params] = useSearchParams();
  const rawUrl = params.get('url') ?? '';
  // Only plain web links may be followed. Anything else (javascript:, data:, etc.) is rejected.
  const url = (() => {
    try {
      const u = new URL(rawUrl);
      return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : '';
    } catch { return ''; }
  })();
  const title = params.get('title') ?? 'External Page';
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (!url) return;
    const timer = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(timer);
          window.location.href = url;
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [url]);

  if (!url) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[var(--bg-primary)]">
        <div className="text-center space-y-4 px-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[var(--color-blue-600)] to-[var(--color-cyan-500)] flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">Invalid Link</h1>
          <p className="text-sm text-[var(--text-secondary)]">This redirect link is missing a valid web address (http or https).</p>
          <Link to="/" className="inline-block mt-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] text-white text-sm font-medium hover:opacity-90 transition-opacity">
            Go to Dhurta Search
          </Link>
        </div>
      </div>
    );
  }

  let hostname = '';
  try { hostname = new URL(url).hostname; } catch { hostname = url; }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--bg-primary)]">
      <div className="max-w-md w-full mx-6 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] overflow-hidden shadow-[var(--shadow-lg)]">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)]">
          <div className="flex items-center gap-3">
            <img src="/dhurta-icon.png" alt="Dhurta" className="w-10 h-10 object-contain" />
            <div>
              <p className="text-white font-brand text-sm tracking-wide">Dhurta Search</p>
              <p className="text-white/70 text-xs">Shared via search.dhurta.com</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-5 space-y-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-1">Shared Result</p>
            <h2 className="text-base font-semibold text-[var(--text-primary)] leading-snug">{title}</h2>
          </div>

          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-primary)]">
            <img
              src={`https://www.google.com/s2/favicons?sz=32&domain=${hostname}`}
              alt=""
              width={16}
              height={16}
              className="rounded"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
            <p className="text-xs text-[var(--text-secondary)] truncate flex-1">{hostname}</p>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2" strokeLinecap="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" x2="21" y1="14" y2="3" />
            </svg>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={url}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] text-white text-sm font-medium text-center hover:opacity-90 transition-opacity"
              rel="noopener noreferrer"
            >
              Continue to site {countdown > 0 && `(${countdown})`}
            </a>
            <Link
              to={`/search?q=${encodeURIComponent(title)}`}
              className="px-4 py-2.5 rounded-xl border border-[var(--border-primary)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              Search
            </Link>
          </div>

          <p className="text-[10px] text-[var(--text-tertiary)] text-center">
            You are being redirected to an external site. Dhurta Search does not control the content of external sites.
          </p>
        </div>
      </div>
    </div>
  );
}
