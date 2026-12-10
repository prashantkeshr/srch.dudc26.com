import { useState, useCallback, useMemo, useEffect } from 'react';

export interface Shortcut {
  id: string;
  name: string;
  url: string;
  icon?: string;
}

export interface HomeSettings {
  selectedEngine: string;
  showClock: boolean;
  showGreeting: boolean;
  showShortcuts: boolean;
  showSearchHistory: boolean;
  shortcuts: Shortcut[];
  drawerShortcuts: Shortcut[];
  appGridShortcuts: Shortcut[];
  appGridAlign: 'left' | 'center' | 'right';
  showAppGrid: boolean;
  appGridPerPage: number;
  backgroundType: 'solid' | 'gradient';
  backgroundGradient: string;
  clockFormat: '12h' | '24h';
  shortcutsStyle: 'grid' | 'compact';
  maxShortcuts: number;
}

const STORAGE_KEY = 'dhurta-home-settings';

const DHURTA_ICON = '/dhurta-icon.png';

function appFavicon(url: string, size = 64): string {
  try {
    const { hostname } = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${hostname}&sz=${size}`;
  } catch {
    return DHURTA_ICON;
  }
}

const DHURTA_TOOLS: Shortcut[] = [
  { id: 'dt-suite', name: 'Dhurta Suite', url: 'https://suite.dhurta.org', icon: appFavicon('https://suite.dhurta.org') },
  { id: 'dt-sync', name: 'Dhurta Sync', url: 'https://sync.dhurta.org', icon: appFavicon('https://sync.dhurta.org') },
  { id: 'dt-senses', name: 'Senses', url: 'https://senses.dhurta.org', icon: appFavicon('https://senses.dhurta.org') },
  { id: 'dt-telepathy', name: 'Telepathy', url: 'https://telepathy.dhurta.com', icon: appFavicon('https://telepathy.dhurta.com') },
  { id: 'dt-voltara', name: 'Voltara', url: 'https://voltara.dhurta.com', icon: appFavicon('https://voltara.dhurta.com') },
  { id: 'dt-career', name: 'Career Studio', url: 'https://careerstudio.dhurta.org', icon: appFavicon('https://careerstudio.dhurta.org') },
  { id: 'dt-movi', name: 'MOVI', url: 'https://movi.guru', icon: appFavicon('https://movi.guru') },
  { id: 'dt-kernal', name: 'Kernal', url: 'https://kernal.dhurta.org', icon: appFavicon('https://kernal.dhurta.org') },
  { id: 'dt-veda', name: 'Veda', url: 'https://veda.dhurta.org', icon: appFavicon('https://veda.dhurta.org') },
  { id: 'dt-prayogika', name: 'Prayogika', url: 'https://practiclelab.dhurta.org', icon: appFavicon('https://practiclelab.dhurta.org') },
  { id: 'dt-personality', name: 'Personality', url: 'https://personality.dhurta.org', icon: appFavicon('https://personality.dhurta.org') },
  { id: 'dt-creation', name: 'Creation', url: 'https://dhurta.org', icon: appFavicon('https://dhurta.org') },
];

export const MEDIA_SITES: Shortcut[] = [
  { id: 'ms-senses', name: 'Senses', url: 'https://senses.dhurta.org', icon: DHURTA_ICON },
  { id: 'ms-pixabay', name: 'Pixabay', url: 'https://pixabay.com' },
  { id: 'ms-pexels', name: 'Pexels', url: 'https://pexels.com' },
  { id: 'ms-unsplash', name: 'Unsplash', url: 'https://unsplash.com' },
  { id: 'ms-giphy', name: 'GIPHY', url: 'https://giphy.com' },
  { id: 'ms-flickr', name: 'Flickr', url: 'https://flickr.com' },
  { id: 'ms-vimeo', name: 'Vimeo', url: 'https://vimeo.com' },
  { id: 'ms-soundcloud', name: 'SoundCloud', url: 'https://soundcloud.com' },
];

const DEFAULT_APP_GRID: Shortcut[] = [
  { id: 'ag-suite', name: 'Suite', url: 'https://suite.dhurta.org', icon: appFavicon('https://suite.dhurta.org') },
  { id: 'ag-sync', name: 'Sync', url: 'https://sync.dhurta.org', icon: appFavicon('https://sync.dhurta.org') },
  { id: 'ag-senses', name: 'Senses', url: 'https://senses.dhurta.org', icon: appFavicon('https://senses.dhurta.org') },
  { id: 'ag-movi', name: 'MOVI', url: 'https://movi.guru', icon: appFavicon('https://movi.guru') },
  { id: 'ag-voltara', name: 'Voltara', url: 'https://voltara.dhurta.com', icon: appFavicon('https://voltara.dhurta.com') },
  { id: 'ag-career', name: 'Career', url: 'https://careerstudio.dhurta.org', icon: appFavicon('https://careerstudio.dhurta.org') },
  { id: 'ag-kernal', name: 'Kernal', url: 'https://kernal.dhurta.org', icon: appFavicon('https://kernal.dhurta.org') },
  { id: 'ag-personality', name: 'Personality', url: 'https://personality.dhurta.org', icon: appFavicon('https://personality.dhurta.org') },
  { id: 'ag-telepathy', name: 'Telepathy', url: 'https://telepathy.dhurta.com', icon: appFavicon('https://telepathy.dhurta.com') },
  { id: 'ag-veda', name: 'Veda', url: 'https://veda.dhurta.org', icon: appFavicon('https://veda.dhurta.org') },
  { id: 'ag-prayogika', name: 'Prayogika', url: 'https://practiclelab.dhurta.org', icon: appFavicon('https://practiclelab.dhurta.org') },
  { id: 'ag-creation', name: 'Creation', url: 'https://dhurta.org', icon: appFavicon('https://dhurta.org') },
];

const defaults: HomeSettings = {
  selectedEngine: 'duckduckgo',
  showClock: true,
  showGreeting: true,
  showShortcuts: true,
  showSearchHistory: true,
  shortcuts: [],
  drawerShortcuts: [],
  appGridShortcuts: DEFAULT_APP_GRID,
  appGridAlign: 'center',
  showAppGrid: true,
  appGridPerPage: 8,
  backgroundType: 'solid',
  backgroundGradient: 'dark',
  clockFormat: '24h',
  shortcutsStyle: 'grid',
  maxShortcuts: 8,
};

function load(): HomeSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

function save(s: HomeSettings) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {}
}

export function getFaviconUrl(url: string, size = 64): string {
  try {
    const { hostname } = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${hostname}&sz=${size}`;
  } catch {
    return '';
  }
}

export function getDhurtaTools(): Shortcut[] {
  return DHURTA_TOOLS;
}

export function getMediaSites(): Shortcut[] {
  return MEDIA_SITES;
}

let listeners: (() => void)[] = [];
let currentSettings = load();

function notify() {
  listeners.forEach(fn => fn());
}

export function useHomeSettings() {
  const [settings, setSettings] = useState<HomeSettings>(currentSettings);

  useEffect(() => {
    const handler = () => setSettings({ ...currentSettings });
    listeners.push(handler);
    return () => { listeners = listeners.filter(l => l !== handler); };
  }, []);

  const update = useCallback(<K extends keyof HomeSettings>(key: K, value: HomeSettings[K]) => {
    currentSettings = { ...currentSettings, [key]: value };
    save(currentSettings);
    setSettings({ ...currentSettings });
    notify();
  }, []);

  const addShortcut = useCallback((shortcut: Shortcut, target: 'shortcuts' | 'drawerShortcuts' | 'appGridShortcuts' = 'shortcuts') => {
    const list = [...currentSettings[target], shortcut];
    currentSettings = { ...currentSettings, [target]: list };
    save(currentSettings);
    setSettings({ ...currentSettings });
    notify();
  }, []);

  const removeShortcut = useCallback((id: string, target: 'shortcuts' | 'drawerShortcuts' | 'appGridShortcuts' = 'shortcuts') => {
    const list = currentSettings[target].filter(s => s.id !== id);
    currentSettings = { ...currentSettings, [target]: list };
    save(currentSettings);
    setSettings({ ...currentSettings });
    notify();
  }, []);

  const updateShortcut = useCallback((id: string, data: Partial<Shortcut>, target: 'shortcuts' | 'drawerShortcuts' | 'appGridShortcuts' = 'shortcuts') => {
    const list = currentSettings[target].map(s => s.id === id ? { ...s, ...data } : s);
    currentSettings = { ...currentSettings, [target]: list };
    save(currentSettings);
    setSettings({ ...currentSettings });
    notify();
  }, []);

  const reset = useCallback(() => {
    currentSettings = { ...defaults };
    save(currentSettings);
    setSettings({ ...currentSettings });
    notify();
  }, []);

  return useMemo(() => ({
    settings, update, addShortcut, removeShortcut, updateShortcut, reset,
  }), [settings, update, addShortcut, removeShortcut, updateShortcut, reset]);
}
