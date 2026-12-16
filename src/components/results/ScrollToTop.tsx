import { useState, useEffect, useCallback } from 'react';
import { ArrowUpIcon, ShareIcon, CheckIcon } from '../common/Icons';

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollUp = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const share = useCallback(async () => {
    const shareUrl = `https://search.dhurta.com${window.location.pathname}${window.location.search}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url: shareUrl });
        return;
      } catch { /* user cancelled or not supported */ }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-6 right-6 flex flex-col gap-2 z-50"
      role="group"
      aria-label="Page actions"
    >
      <button
        onClick={share}
        className="w-11 h-11 rounded-full bg-[var(--bg-primary)] border border-[var(--border-primary)] shadow-[var(--shadow-lg)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--color-blue-600)] hover:border-[var(--color-blue-500)] transition-all"
        aria-label={copied ? 'Link copied' : 'Share this search'}
        title={copied ? 'Copied!' : 'Share'}
      >
        {copied ? <CheckIcon size={18} /> : <ShareIcon size={18} />}
      </button>
      <button
        onClick={scrollUp}
        className="w-11 h-11 rounded-full bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] shadow-[var(--shadow-lg)] flex items-center justify-center text-white hover:opacity-90 transition-opacity"
        aria-label="Scroll to top"
        title="Back to top"
      >
        <ArrowUpIcon size={18} />
      </button>
    </div>
  );
}
