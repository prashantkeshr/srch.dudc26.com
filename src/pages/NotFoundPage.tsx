import { Link } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePageMeta } from '../hooks/usePageMeta';

export function NotFoundPage() {
  usePageTitle();
  usePageMeta({
    title: 'Page Not Found — Dhurta Search',
    robots: 'noindex, nofollow',
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[var(--color-blue-600)] to-[var(--color-cyan-500)] flex items-center justify-center shadow-[var(--shadow-lg)]">
          <span className="text-white font-bold text-3xl">?</span>
        </div>

        <h1 className="text-6xl font-bold mb-2">
          <span className="bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] bg-clip-text text-transparent">
            404
          </span>
        </h1>

        <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">Page not found</h2>

        <p className="text-sm text-[var(--text-secondary)] mb-8 leading-relaxed">
          The page you&rsquo;re looking for doesn&rsquo;t exist or has been moved.
          Try searching for what you need.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="px-6 py-2.5 rounded-full text-sm font-medium text-white bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] hover:opacity-90 transition-opacity"
          >
            Go to Home
          </Link>
          <Link
            to="/settings"
            className="px-6 py-2.5 rounded-full text-sm font-medium text-[var(--text-secondary)] border border-[var(--border-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
          >
            Settings
          </Link>
        </div>

        <p className="mt-10 text-xs text-[var(--text-tertiary)]">
          Dhurta Search &middot; Privacy-first search
        </p>
      </div>
    </div>
  );
}
