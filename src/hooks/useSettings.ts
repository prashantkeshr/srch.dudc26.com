import { useState, useCallback, useMemo } from 'react';

export interface AppSettings {
  safeSearch: 'off' | 'moderate' | 'strict';
  defaultCategory: string;
  searchHistory: boolean;
  openInNewTab: boolean;
  language: string;
  region: string;
  youtubeApiKey: string;
  personalizeRanking: boolean;
}

const STORAGE_KEY = 'dhurta-search-settings';

const defaults: AppSettings = {
  safeSearch: 'moderate',
  defaultCategory: 'all',
  searchHistory: true,
  openInNewTab: false,
  language: 'en',
  region: 'all',
  youtubeApiKey: '',
  personalizeRanking: true,
};

function load(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

function save(s: AppSettings) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {}
}

export function useSettings() {
  const [settings, setSettingsState] = useState<AppSettings>(load);

  const update = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettingsState((prev) => {
      const next = { ...prev, [key]: value };
      save(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setSettingsState(defaults);
    save(defaults);
  }, []);

  return useMemo(() => ({ settings, update, reset }), [settings, update, reset]);
}

export function getSettings(): AppSettings {
  return load();
}
