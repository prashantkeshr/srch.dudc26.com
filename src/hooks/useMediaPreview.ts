import { useEffect, useState } from 'react';
import type { ImageResult, VideoResult } from '../types/search';
import { orchestrateSearch } from '../engines/orchestration/orchestrator';
import { getSettings } from './useSettings';

interface MediaPreview {
  images: ImageResult[];
  videos: VideoResult[];
  loading: boolean;
}

/** Fetches a small image + video sample for the All tab (reuses the 30-min result cache). */
export function useMediaPreview(query: string, enabled: boolean): MediaPreview {
  const [state, setState] = useState<MediaPreview>({ images: [], videos: [], loading: false });

  useEffect(() => {
    if (!enabled || !query.trim()) { setState({ images: [], videos: [], loading: false }); return; }
    const controller = new AbortController();
    const filters = { safeSearch: getSettings().safeSearch as 'off' | 'moderate' | 'strict' };
    setState({ images: [], videos: [], loading: true });

    const run = (cat: 'images' | 'videos') =>
      orchestrateSearch(query, cat, filters, 1, controller.signal).then((r) => r.results).catch(() => []);

    const imgP = run('images').then((r) => {
      if (!controller.signal.aborted) setState((s) => ({ ...s, images: r.slice(0, 10) as ImageResult[] }));
    });
    const vidP = run('videos').then((r) => {
      if (!controller.signal.aborted) setState((s) => ({ ...s, videos: r.slice(0, 6) as VideoResult[] }));
    });
    Promise.all([imgP, vidP]).then(() => {
      if (!controller.signal.aborted) setState((s) => ({ ...s, loading: false }));
    });
    return () => controller.abort();
  }, [query, enabled]);

  return state;
}
