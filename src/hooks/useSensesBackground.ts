import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getCachedBackgrounds,
  setCachedBackgrounds,
  saveCurrentBackground,
  loadCurrentBackground,
  getCurrentBgTimestamp,
  type SensesImage,
} from '../cache/backgroundCache';

export const SENSES_TOPICS = [
  'featured', 'nature', 'mountains', 'ocean', 'forest', 'sky',
  'sunset', 'lakes', 'waterfalls', 'beach', 'snow', 'rain',
  'flowers', 'city', 'night', 'space', 'autumn', 'abstract',
] as const;

export type SensesTopic = typeof SENSES_TOPICS[number];
export type SensesRefresh = 'every' | 'hourly' | 'daily';

export type SensesMediaType = 'photo' | 'video' | 'both';

interface SensesConfig {
  enabled: boolean;
  topic: SensesTopic;
  refresh: SensesRefresh;
  dim: number;
  blur: number;
  mediaType: SensesMediaType;
  videoSpeed: number;
}

function shouldRefresh(refresh: SensesRefresh, lastTs: number): boolean {
  if (!lastTs) return true;
  const elapsed = Date.now() - lastTs;
  if (refresh === 'every') return true;
  if (refresh === 'hourly') return elapsed > 60 * 60 * 1000;
  if (refresh === 'daily') return elapsed > 24 * 60 * 60 * 1000;
  return true;
}

const CURATED_PHOTOS: Record<string, SensesImage[]> = {
  featured: [
    { id: 'c1', url: 'https://cdn.pixabay.com/photo/2017/02/01/22/02/mountain-landscape-2031539_1280.jpg', thumbUrl: '', creator: 'jplenio', creatorUrl: 'https://senses.dhurta.org', tags: 'mountain, landscape', width: 1920, height: 1080, type: 'photo' },
    { id: 'c2', url: 'https://cdn.pixabay.com/photo/2016/05/05/02/37/sunset-1373171_1280.jpg', thumbUrl: '', creator: 'Jonny_Lew', creatorUrl: 'https://senses.dhurta.org', tags: 'sunset, ocean', width: 1920, height: 1080, type: 'photo' },
    { id: 'c3', url: 'https://cdn.pixabay.com/photo/2013/10/02/23/03/mountains-190055_1280.jpg', thumbUrl: '', creator: 'JanDirk', creatorUrl: 'https://senses.dhurta.org', tags: 'mountains, alps', width: 1920, height: 1080, type: 'photo' },
    { id: 'c4', url: 'https://cdn.pixabay.com/photo/2015/12/01/20/28/road-1072823_1280.jpg', thumbUrl: '', creator: 'Valiphotos', creatorUrl: 'https://senses.dhurta.org', tags: 'road, forest', width: 1920, height: 1080, type: 'photo' },
    { id: 'c5', url: 'https://cdn.pixabay.com/photo/2014/02/27/16/10/flowers-276014_1280.jpg', thumbUrl: '', creator: 'Schwoaze', creatorUrl: 'https://senses.dhurta.org', tags: 'flowers, spring', width: 1920, height: 1080, type: 'photo' },
    { id: 'c6', url: 'https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg', thumbUrl: '', creator: 'Bessi', creatorUrl: 'https://senses.dhurta.org', tags: 'tree, sunset', width: 1920, height: 1080, type: 'photo' },
    { id: 'c7', url: 'https://cdn.pixabay.com/photo/2016/02/13/12/26/aurora-1197753_1280.jpg', thumbUrl: '', creator: 'noel_bauza', creatorUrl: 'https://senses.dhurta.org', tags: 'aurora, night', width: 1920, height: 1080, type: 'photo' },
    { id: 'c8', url: 'https://cdn.pixabay.com/photo/2017/12/29/18/47/mountains-3048299_1280.jpg', thumbUrl: '', creator: 'Pexels', creatorUrl: 'https://senses.dhurta.org', tags: 'mountains, lake', width: 1920, height: 1080, type: 'photo' },
  ],
  nature: [
    { id: 'n1', url: 'https://cdn.pixabay.com/photo/2015/12/01/20/28/road-1072823_1280.jpg', thumbUrl: '', creator: 'Valiphotos', creatorUrl: 'https://senses.dhurta.org', tags: 'road, nature', width: 1920, height: 1080, type: 'photo' },
    { id: 'n2', url: 'https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg', thumbUrl: '', creator: 'Bessi', creatorUrl: 'https://senses.dhurta.org', tags: 'tree, field', width: 1920, height: 1080, type: 'photo' },
    { id: 'n3', url: 'https://cdn.pixabay.com/photo/2014/02/27/16/10/flowers-276014_1280.jpg', thumbUrl: '', creator: 'Schwoaze', creatorUrl: 'https://senses.dhurta.org', tags: 'flowers', width: 1920, height: 1080, type: 'photo' },
  ],
  ocean: [
    { id: 'o1', url: 'https://cdn.pixabay.com/photo/2016/05/05/02/37/sunset-1373171_1280.jpg', thumbUrl: '', creator: 'Jonny_Lew', creatorUrl: 'https://senses.dhurta.org', tags: 'ocean, sunset', width: 1920, height: 1080, type: 'photo' },
    { id: 'o2', url: 'https://cdn.pixabay.com/photo/2017/01/20/00/30/maldives-1993704_1280.jpg', thumbUrl: '', creator: 'FonthipWard', creatorUrl: 'https://senses.dhurta.org', tags: 'maldives, beach', width: 1920, height: 1080, type: 'photo' },
  ],
  mountains: [
    { id: 'm1', url: 'https://cdn.pixabay.com/photo/2017/02/01/22/02/mountain-landscape-2031539_1280.jpg', thumbUrl: '', creator: 'jplenio', creatorUrl: 'https://senses.dhurta.org', tags: 'mountains', width: 1920, height: 1080, type: 'photo' },
    { id: 'm2', url: 'https://cdn.pixabay.com/photo/2013/10/02/23/03/mountains-190055_1280.jpg', thumbUrl: '', creator: 'JanDirk', creatorUrl: 'https://senses.dhurta.org', tags: 'alps', width: 1920, height: 1080, type: 'photo' },
    { id: 'm3', url: 'https://cdn.pixabay.com/photo/2017/12/29/18/47/mountains-3048299_1280.jpg', thumbUrl: '', creator: 'Pexels', creatorUrl: 'https://senses.dhurta.org', tags: 'mountains, lake', width: 1920, height: 1080, type: 'photo' },
  ],
};

const CURATED_VIDEOS: Record<string, SensesImage[]> = {
  featured: [
    { id: 'v1', url: 'https://assets.mixkit.co/videos/4633/4633-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'highway, mountains', width: 1280, height: 720, type: 'video' },
    { id: 'v2', url: 'https://assets.mixkit.co/videos/2213/2213-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'waterfall, forest', width: 1280, height: 720, type: 'video' },
    { id: 'v3', url: 'https://assets.mixkit.co/videos/4075/4075-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'countryside, meadow', width: 1280, height: 720, type: 'video' },
    { id: 'v4', url: 'https://assets.mixkit.co/videos/51585/51585-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'creek, forest', width: 1280, height: 720, type: 'video' },
    { id: 'v5', url: 'https://assets.mixkit.co/videos/4881/4881-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'sunflowers, field', width: 1280, height: 720, type: 'video' },
    { id: 'v6', url: 'https://assets.mixkit.co/videos/5016/5016-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'waves, beach', width: 1280, height: 720, type: 'video' },
    { id: 'v7', url: 'https://assets.mixkit.co/videos/26108/26108-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'clouds, blue sky', width: 1280, height: 720, type: 'video' },
    { id: 'v8', url: 'https://assets.mixkit.co/videos/3573/3573-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'aerial, landscape', width: 1280, height: 720, type: 'video' },
  ],
  nature: [
    { id: 'vn1', url: 'https://assets.mixkit.co/videos/2213/2213-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'waterfall, forest', width: 1280, height: 720, type: 'video' },
    { id: 'vn2', url: 'https://assets.mixkit.co/videos/4075/4075-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'meadow', width: 1280, height: 720, type: 'video' },
    { id: 'vn3', url: 'https://assets.mixkit.co/videos/51585/51585-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'creek', width: 1280, height: 720, type: 'video' },
    { id: 'vn4', url: 'https://assets.mixkit.co/videos/1266/1266-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'nature, trees', width: 1280, height: 720, type: 'video' },
  ],
  ocean: [
    { id: 'vo1', url: 'https://assets.mixkit.co/videos/5016/5016-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'waves, beach', width: 1280, height: 720, type: 'video' },
  ],
  mountains: [
    { id: 'vm1', url: 'https://assets.mixkit.co/videos/4633/4633-720.mp4', thumbUrl: '', creator: 'Mixkit', creatorUrl: 'https://senses.dhurta.org', tags: 'highway, mountains', width: 1280, height: 720, type: 'video' },
  ],
};

function getCuratedMedia(topic: string, mediaType: SensesMediaType): SensesImage[] {
  const photos = CURATED_PHOTOS[topic] ?? CURATED_PHOTOS.featured ?? [];
  const videos = CURATED_VIDEOS[topic] ?? CURATED_VIDEOS.featured ?? [];

  if (mediaType === 'photo') return photos;
  if (mediaType === 'video') return videos.length > 0 ? videos : photos;
  const combined = [...photos, ...videos];
  for (let i = combined.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }
  return combined;
}

async function fetchFromPixabay(topic: string, mediaType: SensesMediaType): Promise<SensesImage[]> {
  const query = topic === 'featured' ? 'landscape wallpaper' : topic;
  const page = Math.floor(Math.random() * 5) + 1;
  const apiKey = '47600107-be9d14e08b80e55f4bfe88a0b';

  const results: SensesImage[] = [];

  if (mediaType !== 'video') {
    try {
      const url = new URL('https://pixabay.com/api/');
      url.searchParams.set('key', apiKey);
      url.searchParams.set('q', query);
      url.searchParams.set('page', String(page));
      url.searchParams.set('per_page', '20');
      url.searchParams.set('image_type', 'photo');
      url.searchParams.set('orientation', 'horizontal');
      url.searchParams.set('safesearch', 'true');
      url.searchParams.set('order', 'popular');

      const res = await fetch(url.toString(), { signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const data = await res.json();
        for (const h of (data.hits ?? [])) {
          if (Number(h.imageWidth ?? 0) > Number(h.imageHeight ?? 0)) {
            results.push({
              id: String(h.id ?? ''),
              url: String(h.largeImageURL ?? h.fullHDURL ?? h.webformatURL ?? ''),
              thumbUrl: String(h.webformatURL ?? h.previewURL ?? ''),
              creator: String(h.user ?? 'Unknown'),
              creatorUrl: `https://pixabay.com/users/${h.user ?? ''}-${h.user_id ?? ''}/`,
              tags: String(h.tags ?? ''),
              width: Number(h.imageWidth ?? 0),
              height: Number(h.imageHeight ?? 0),
              type: 'photo',
            });
          }
        }
      }
    } catch {}
  }

  if (mediaType !== 'photo') {
    try {
      const url = new URL('https://pixabay.com/api/videos/');
      url.searchParams.set('key', apiKey);
      url.searchParams.set('q', query);
      url.searchParams.set('page', String(page));
      url.searchParams.set('per_page', '10');
      url.searchParams.set('safesearch', 'true');
      url.searchParams.set('order', 'popular');

      const res = await fetch(url.toString(), { signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const data = await res.json();
        for (const h of (data.hits ?? [])) {
          const large = h.videos?.large ?? h.videos?.medium;
          if (large?.url) {
            results.push({
              id: `vid-${h.id}`,
              url: String(large.url),
              thumbUrl: String(h.picture_id ? `https://i.vimeocdn.com/video/${h.picture_id}_640x360.jpg` : ''),
              creator: String(h.user ?? 'Unknown'),
              creatorUrl: `https://pixabay.com/users/${h.user ?? ''}-${h.user_id ?? ''}/`,
              tags: String(h.tags ?? ''),
              width: Number(large.width ?? 1920),
              height: Number(large.height ?? 1080),
              type: 'video',
            });
          }
        }
      }
    } catch {}
  }

  if (results.length > 0) return results;
  return getCuratedMedia(topic, mediaType);
}

function preloadMedia(item: SensesImage): Promise<void> {
  if (item.type === 'video') {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'auto';
      video.oncanplay = () => resolve();
      video.onerror = () => resolve();
      video.src = item.url;
      setTimeout(resolve, 10000);
    });
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = item.url;
  });
}

export function useSensesBackground(config: SensesConfig) {
  const [current, setCurrent] = useState<SensesImage | null>(() => loadCurrentBackground());
  const [loaded, setLoaded] = useState(false);
  const [credit, setCredit] = useState<{ name: string; url: string } | null>(null);
  const imagesRef = useRef<SensesImage[]>([]);
  const indexRef = useRef(0);

  const pickNext = useCallback(() => {
    const list = imagesRef.current;
    if (list.length === 0) return;
    indexRef.current = (indexRef.current + 1) % list.length;
    const next = list[indexRef.current];
    preloadMedia(next).then(() => {
      setCurrent(next);
      setCredit({ name: next.creator, url: next.creatorUrl });
      saveCurrentBackground(next);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!config.enabled) {
      setCurrent(null);
      setCredit(null);
      setLoaded(false);
      return;
    }

    let cancelled = false;

    async function init() {
      const needsRefresh = shouldRefresh(config.refresh, getCurrentBgTimestamp());
      let images = await getCachedBackgrounds(config.topic);

      if (!images || images.length === 0 || needsRefresh) {
        try {
          images = await fetchFromPixabay(config.topic, config.mediaType);
          if (images.length > 0) {
            await setCachedBackgrounds(config.topic, images);
          }
        } catch {
          images = await getCachedBackgrounds(config.topic);
        }
      }

      if (cancelled || !images || images.length === 0) return;

      imagesRef.current = images;
      const startIdx = Math.floor(Math.random() * images.length);
      indexRef.current = startIdx;
      const img = images[startIdx];

      await preloadMedia(img);
      if (cancelled) return;

      setCurrent(img);
      setCredit({ name: img.creator, url: img.creatorUrl });
      saveCurrentBackground(img);
      setLoaded(true);
    }

    init();
    return () => { cancelled = true; };
  }, [config.enabled, config.topic, config.refresh, config.mediaType]);

  return { current, loaded, credit, pickNext, videoSpeed: config.videoSpeed };
}
