import { useEffect, useCallback } from 'react';

interface ShortcutActions {
  onFocusSearch?: () => void;
  onNextResult?: () => void;
  onPrevResult?: () => void;
  onOpenResult?: () => void;
  onGoHome?: () => void;
  onToggleTheme?: () => void;
}

export function useKeyboardShortcuts(actions: ShortcutActions) {
  const handler = useCallback((e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (e.key === '/' && !isInput && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      actions.onFocusSearch?.();
      return;
    }

    if (e.key === 'Escape') {
      if (isInput) {
        (e.target as HTMLElement).blur();
      } else if (!document.querySelector('[data-overlay], [role="dialog"], [aria-modal="true"]')) {
        // Only leave the page when nothing (lightbox, side panel, share popup, tour) is open to close first.
        actions.onGoHome?.();
      }
      return;
    }

    if (isInput) return;

    if (e.key === 'j' || e.key === 'J') {
      e.preventDefault();
      actions.onNextResult?.();
    } else if (e.key === 'k' || e.key === 'K') {
      e.preventDefault();
      actions.onPrevResult?.();
    } else if (e.key === 'Enter') {
      actions.onOpenResult?.();
    } else if (e.key === 't' || e.key === 'T') {
      actions.onToggleTheme?.();
    }
  }, [actions]);

  useEffect(() => {
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [handler]);
}
