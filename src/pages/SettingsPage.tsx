import { Link } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { SunIcon, MoonIcon } from '../components/common/Icons';

export function SettingsPage() {
  const { theme, setTheme, isDark } = useTheme();

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <header className="sticky top-0 z-40 bg-[var(--bg-primary)] border-b border-[var(--border-primary)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M19 12H5m7-7-7 7 7 7" />
            </svg>
            <span className="text-sm font-medium">Back</span>
          </Link>
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">Settings</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">Appearance</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)]">
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Theme</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Choose your preferred appearance</p>
              </div>
              <div className="flex gap-1 p-1 rounded-lg bg-[var(--bg-secondary)]">
                {(['light', 'system', 'dark'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`
                      flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all
                      ${theme === t
                        ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                      }
                    `}
                  >
                    {t === 'light' && <SunIcon size={14} />}
                    {t === 'dark' && <MoonIcon size={14} />}
                    <span className="capitalize">{t}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">Search</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)]">
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Safe Search</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Filter explicit content from results</p>
              </div>
              <select
                defaultValue="moderate"
                className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
              >
                <option value="off">Off</option>
                <option value="moderate">Moderate</option>
                <option value="strict">Strict</option>
              </select>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Default Category</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Starting search category</p>
              </div>
              <select
                defaultValue="all"
                className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
              >
                <option value="all">All</option>
                <option value="images">Images</option>
                <option value="videos">Videos</option>
                <option value="news">News</option>
              </select>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">Privacy</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0 mt-0.5">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-green-600">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Your privacy is protected</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                  Dhurta Search runs entirely in your browser. No search queries are stored on any server.
                  No tracking cookies. No personal data collection. Your search history stays on your device.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">About</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-tertiary)]">Version</span>
              <span className="text-[var(--text-primary)] font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-tertiary)]">Built by</span>
              <a href="https://dhurta.org" target="_blank" rel="noopener noreferrer" className="text-[var(--color-blue-600)] hover:underline font-medium">Dhurta.Org</a>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-tertiary)]">License</span>
              <span className="text-[var(--text-primary)] font-medium">Open Source</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
