import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { MobileNav } from './components/navigation/MobileNav';
import { PWAInstallPrompt } from './components/home/PWAInstallPrompt';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

// Heavy pages load on demand so the homepage stays small and fast.
const ResultsPage = lazy(() => import('./pages/ResultsPage').then((m) => ({ default: m.ResultsPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const BookmarksPage = lazy(() => import('./pages/BookmarksPage').then((m) => ({ default: m.BookmarksPage })));
const GoPage = lazy(() => import('./pages/GoPage').then((m) => ({ default: m.GoPage })));

function PageFallback() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--bg-primary)]" role="status" aria-label="Loading">
      <div className="w-7 h-7 border-2 border-[var(--color-blue-600)] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] sm:pb-0">
          <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<ResultsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/bookmarks" element={<BookmarksPage />} />
            <Route path="/go" element={<GoPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </Suspense>
          <MobileNav />
          <PWAInstallPrompt />
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
