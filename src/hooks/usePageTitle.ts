import { useEffect } from 'react';

const BASE_TITLE = 'Dhurta Search';
const TAGLINE = 'Your Search. Your Device. Your Control.';

export function usePageTitle(query?: string, category?: string) {
  useEffect(() => {
    if (query) {
      const catLabel = category && category !== 'all' ? ` — ${category.charAt(0).toUpperCase() + category.slice(1)}` : '';
      document.title = `${query}${catLabel} — ${BASE_TITLE}`;
    } else {
      document.title = `${BASE_TITLE} — ${TAGLINE}`;
    }

    return () => { document.title = `${BASE_TITLE} — ${TAGLINE}`; };
  }, [query, category]);
}
