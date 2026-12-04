import { useState, useRef, useCallback } from 'react';

const DEBOUNCE_MS = 250;
const API_URL = 'https://en.wikipedia.org/w/api.php';

export function useAutocomplete() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const abortRef = useRef<AbortController>(undefined);

  const fetchSuggestions = useCallback((query: string) => {
    clearTimeout(timerRef.current);
    abortRef.current?.abort();

    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      return;
    }

    timerRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const url = `${API_URL}?action=opensearch&search=${encodeURIComponent(query)}&limit=6&namespace=0&format=json&origin=*`;
        const res = await fetch(url, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(3000)]),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (controller.signal.aborted) return;
        const titles: string[] = Array.isArray(data[1]) ? data[1] : [];
        setSuggestions(titles.filter((t) => t.toLowerCase() !== query.toLowerCase()));
      } catch {
        // Ignore abort and timeout errors
      }
    }, DEBOUNCE_MS);
  }, []);

  const clearSuggestions = useCallback(() => {
    clearTimeout(timerRef.current);
    abortRef.current?.abort();
    setSuggestions([]);
  }, []);

  return { suggestions, fetchSuggestions, clearSuggestions };
}
