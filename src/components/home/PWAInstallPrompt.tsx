import { useState, useEffect, useRef } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PWAInstallPrompt() {
  const [show, setShow] = useState(false);
  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const dismissed = localStorage.getItem('dhurta-pwa-dismissed');
    if (dismissed) {
      const dismissedAt = parseInt(dismissed, 10);
      if (Date.now() - dismissedAt < 7 * 24 * 60 * 60 * 1000) return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      deferredPrompt.current = e as BeforeInstallPromptEvent;
      setShow(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!show) return null;

  const install = async () => {
    if (!deferredPrompt.current) return;
    await deferredPrompt.current.prompt();
    const { outcome } = await deferredPrompt.current.userChoice;
    if (outcome === 'accepted') {
      setShow(false);
    }
    deferredPrompt.current = null;
  };

  const dismiss = () => {
    setShow(false);
    localStorage.setItem('dhurta-pwa-dismissed', String(Date.now()));
  };

  return (
    <div className="fixed bottom-20 sm:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-50 animate-slide-up">
      <div className="glass-app-section rounded-2xl p-4 shadow-2xl border border-white/10">
        <div className="flex items-start gap-3">
          <img src="/dhurta-icon.png" alt="Dhurta" className="w-10 h-10 rounded-xl" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[var(--text-primary)]">Install Dhurta Search</p>
            <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
              Add to home screen for faster access, offline search history, and a native app experience.
            </p>
          </div>
        </div>
        <div className="flex gap-2 mt-3">
          <button
            onClick={install}
            className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold bg-[var(--color-blue-600)] text-white hover:bg-[var(--color-blue-700)] transition-colors"
          >
            Install
          </button>
          <button
            onClick={dismiss}
            className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
