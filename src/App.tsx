import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { MobileNav } from './components/navigation/MobileNav';
import { PWAInstallPrompt } from './components/home/PWAInstallPrompt';
import { HomePage } from './pages/HomePage';
import { ResultsPage } from './pages/ResultsPage';
import { SettingsPage } from './pages/SettingsPage';
import { BookmarksPage } from './pages/BookmarksPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { GoPage } from './pages/GoPage';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] sm:pb-0">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<ResultsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/bookmarks" element={<BookmarksPage />} />
            <Route path="/go" element={<GoPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <MobileNav />
          <PWAInstallPrompt />
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
