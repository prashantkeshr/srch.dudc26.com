import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { useSettings } from '../hooks/useSettings';
import { usePageMeta } from '../hooks/usePageMeta';
import { useHomeSettings } from '../hooks/useHomeSettings';
import { SEARCH_ENGINES } from '../data/searchEngines';
import { SunIcon, MoonIcon } from '../components/common/Icons';
import { clearCache } from '../cache/searchCache';
import { clearHistory } from '../cache/searchHistory';
import { clearBackgroundCache } from '../cache/backgroundCache';
import { SENSES_TOPICS } from '../hooks/useSensesBackground';
import { loadAISettings, saveAISettings, detectAvailableProviders, getOllamaAI } from '../ai';
import type { AIProviderStatus } from '../ai';

export function SettingsPage() {
  usePageMeta({
    title: 'Settings — Dhurta Search',
    description: 'Customize your Dhurta Search experience. Privacy settings, theme, search engine preferences, AI mode configuration.',
    canonical: 'https://search.dhurta.com/settings',
    ogTitle: 'Settings — Dhurta Search',
  });
  const { theme, setTheme } = useTheme();
  const { settings, update } = useSettings();
  const [cacheCleared, setCacheCleared] = useState(false);
  const [historyCleared, setHistoryCleared] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [aiSettings, setAiSettingsState] = useState(loadAISettings);
  const [browserAIStatus, setBrowserAIStatus] = useState<AIProviderStatus | null>(null);
  const [ollamaAIStatus, setOllamaAIStatus] = useState<AIProviderStatus | null>(null);
  const [ollamaModels, setOllamaModels] = useState<string[]>([]);
  const { settings: homeSettings, update: updateHome, reset: resetHome } = useHomeSettings();

  useEffect(() => {
    detectAvailableProviders().then(({ browser, ollama }) => {
      setBrowserAIStatus(browser);
      setOllamaAIStatus(ollama);
      if (ollama.available) getOllamaAI().listModels().then(setOllamaModels);
    });
  }, []);

  const updateAI = (key: string, value: string | boolean) => {
    setAiSettingsState(prev => {
      const next = { ...prev, [key]: value };
      saveAISettings(next);
      return next;
    });
  };

  const handleClearCache = async () => {
    await clearCache();
    setCacheCleared(true);
    setTimeout(() => setCacheCleared(false), 2000);
  };

  const handleClearHistory = async () => {
    await clearHistory();
    setHistoryCleared(true);
    setTimeout(() => setHistoryCleared(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <header className="sticky top-0 z-40 bg-[var(--bg-primary)] border-b border-[var(--border-primary)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M19 12H5m7-7-7 7 7 7" />
            </svg>
            <span className="text-sm font-medium">Back</span>
          </Link>
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">Settings</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">Appearance</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)]">
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Theme</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Choose your preferred appearance</p>
              </div>
              <div className="flex gap-1 p-1 rounded-lg bg-[var(--bg-secondary)]">
                {(['light', 'system', 'dark'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`
                      flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all
                      ${theme === t
                        ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                      }
                    `}
                  >
                    {t === 'light' && <SunIcon size={14} />}
                    {t === 'dark' && <MoonIcon size={14} />}
                    <span className="capitalize">{t}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">Background — Senses</h2>
          <p className="text-xs text-[var(--text-tertiary)] mb-3">Beautiful landscape photos from Senses (senses.dhurta.org), cached offline for instant loading.</p>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)]">
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Senses Background</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Show photo backgrounds from Senses</p>
              </div>
              <button
                onClick={() => {
                  const next = !homeSettings.sensesEnabled;
                  updateHome('sensesEnabled', next);
                  updateHome('backgroundType', next ? 'senses' : 'solid');
                }}
                className={`w-11 h-6 rounded-full transition-colors relative ${homeSettings.sensesEnabled ? 'bg-[var(--color-blue-600)]' : 'bg-[var(--bg-tertiary)]'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${homeSettings.sensesEnabled ? 'translate-x-5' : ''}`} />
              </button>
            </div>

            {homeSettings.sensesEnabled && (
              <>
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">Topic</p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">What kind of backgrounds to show</p>
                  </div>
                  <select
                    value={homeSettings.sensesTopic}
                    onChange={(e) => updateHome('sensesTopic', e.target.value)}
                    className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)] capitalize"
                  >
                    {SENSES_TOPICS.map(t => (
                      <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                    ))}
                  </select>
                </div>

                <div className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">Media Type</p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Photos, videos, or both</p>
                  </div>
                  <select
                    value={homeSettings.sensesMediaType ?? 'both'}
                    onChange={(e) => updateHome('sensesMediaType', e.target.value as 'photo' | 'video' | 'both')}
                    className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
                  >
                    <option value="both">Photos & Videos</option>
                    <option value="photo">Photos only</option>
                    <option value="video">Videos only</option>
                  </select>
                </div>

                {(homeSettings.sensesMediaType ?? 'both') !== 'photo' && (
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-[var(--text-primary)]">Video Speed</p>
                      <span className="text-xs text-[var(--text-tertiary)] font-mono">{(homeSettings.sensesVideoSpeed ?? 0.6).toFixed(1)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.3"
                      max="1.0"
                      step="0.1"
                      value={homeSettings.sensesVideoSpeed ?? 0.6}
                      onChange={(e) => updateHome('sensesVideoSpeed', Number(e.target.value))}
                      className="w-full accent-[var(--color-blue-600)]"
                    />
                    <p className="text-[10px] text-[var(--text-tertiary)] mt-1">Slow-motion cinematic feel — lower is slower</p>
                  </div>
                )}

                <div className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">Change Background</p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">How often to show a new background</p>
                  </div>
                  <select
                    value={homeSettings.sensesRefresh}
                    onChange={(e) => updateHome('sensesRefresh', e.target.value as 'every' | 'hourly' | 'daily')}
                    className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
                  >
                    <option value="every">Every page load</option>
                    <option value="hourly">Hourly</option>
                    <option value="daily">Daily</option>
                  </select>
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-[var(--text-primary)]">Dim</p>
                    <span className="text-xs text-[var(--text-tertiary)] font-mono">{homeSettings.sensesDim}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="80"
                    value={homeSettings.sensesDim}
                    onChange={(e) => updateHome('sensesDim', Number(e.target.value))}
                    className="w-full accent-[var(--color-blue-600)]"
                  />
                  <p className="text-[10px] text-[var(--text-tertiary)] mt-1">Darken the background for better readability</p>
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-[var(--text-primary)]">Blur</p>
                    <span className="text-xs text-[var(--text-tertiary)] font-mono">{homeSettings.sensesBlur}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="16"
                    value={homeSettings.sensesBlur}
                    onChange={(e) => updateHome('sensesBlur', Number(e.target.value))}
                    className="w-full accent-[var(--color-blue-600)]"
                  />
                </div>

                <div className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">Clear Background Cache</p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Force fresh photos on next load</p>
                  </div>
                  <button
                    onClick={() => clearBackgroundCache()}
                    className="px-4 py-1.5 rounded-lg text-sm font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">Homepage</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)]">
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Default Search Engine</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Engine used for the secondary search bar</p>
              </div>
              <select
                value={homeSettings.selectedEngine}
                onChange={(e) => updateHome('selectedEngine', e.target.value)}
                className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
              >
                {SEARCH_ENGINES.map(eng => (
                  <option key={eng.id} value={eng.id}>{eng.name}</option>
                ))}
              </select>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Show Clock</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Display time and greeting on homepage</p>
              </div>
              <button
                onClick={() => updateHome('showClock', !homeSettings.showClock)}
                className={`w-11 h-6 rounded-full transition-colors relative ${homeSettings.showClock ? 'bg-[var(--color-blue-600)]' : 'bg-[var(--bg-tertiary)]'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${homeSettings.showClock ? 'translate-x-5' : ''}`} />
              </button>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Clock Format</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">12-hour or 24-hour display</p>
              </div>
              <div className="flex gap-1 p-1 rounded-lg bg-[var(--bg-secondary)]">
                {(['12h', '24h'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => updateHome('clockFormat', f)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      homeSettings.clockFormat === f
                        ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Show Greeting</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Time-based greeting (Good morning, etc.)</p>
              </div>
              <button
                onClick={() => updateHome('showGreeting', !homeSettings.showGreeting)}
                className={`w-11 h-6 rounded-full transition-colors relative ${homeSettings.showGreeting ? 'bg-[var(--color-blue-600)]' : 'bg-[var(--bg-tertiary)]'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${homeSettings.showGreeting ? 'translate-x-5' : ''}`} />
              </button>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Show Shortcuts</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Quick-access shortcut grid below search</p>
              </div>
              <button
                onClick={() => updateHome('showShortcuts', !homeSettings.showShortcuts)}
                className={`w-11 h-6 rounded-full transition-colors relative ${homeSettings.showShortcuts ? 'bg-[var(--color-blue-600)]' : 'bg-[var(--bg-tertiary)]'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${homeSettings.showShortcuts ? 'translate-x-5' : ''}`} />
              </button>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Shortcuts Style</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Grid cards or compact list</p>
              </div>
              <div className="flex gap-1 p-1 rounded-lg bg-[var(--bg-secondary)]">
                {(['grid', 'compact'] as const).map(s => (
                  <button
                    key={s}
                    onClick={() => updateHome('shortcutsStyle', s)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all capitalize ${
                      homeSettings.shortcutsStyle === s
                        ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Show Recent Searches</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Display search history on homepage</p>
              </div>
              <button
                onClick={() => updateHome('showSearchHistory', !homeSettings.showSearchHistory)}
                className={`w-11 h-6 rounded-full transition-colors relative ${homeSettings.showSearchHistory ? 'bg-[var(--color-blue-600)]' : 'bg-[var(--bg-tertiary)]'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${homeSettings.showSearchHistory ? 'translate-x-5' : ''}`} />
              </button>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Reset Homepage</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Restore all homepage settings to defaults</p>
              </div>
              <button
                onClick={resetHome}
                className="px-4 py-1.5 rounded-lg text-sm font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">Search</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)]">
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Safe Search</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Filter explicit content from results</p>
              </div>
              <select
                value={settings.safeSearch}
                onChange={(e) => update('safeSearch', e.target.value as 'off' | 'moderate' | 'strict')}
                className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
              >
                <option value="off">Off</option>
                <option value="moderate">Moderate</option>
                <option value="strict">Strict</option>
              </select>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Default Category</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Starting search category</p>
              </div>
              <select
                value={settings.defaultCategory}
                onChange={(e) => update('defaultCategory', e.target.value)}
                className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
              >
                <option value="all">All</option>
                <option value="images">Images</option>
                <option value="videos">Videos</option>
                <option value="news">News</option>
              </select>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Open links in new tab</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Open search results in a new browser tab</p>
              </div>
              <button
                onClick={() => update('openInNewTab', !settings.openInNewTab)}
                className={`w-11 h-6 rounded-full transition-colors relative ${settings.openInNewTab ? 'bg-[var(--color-blue-600)]' : 'bg-[var(--bg-tertiary)]'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${settings.openInNewTab ? 'translate-x-5' : ''}`} />
              </button>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">Language & Region</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)]">
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Language</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Preferred language for search results</p>
              </div>
              <select
                value={settings.language}
                onChange={(e) => update('language', e.target.value)}
                className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
              >
                <option value="en">English</option>
                <option value="es">Espa&#241;ol</option>
                <option value="fr">Fran&#231;ais</option>
                <option value="de">Deutsch</option>
                <option value="hi">&#2361;&#2367;&#2344;&#2381;&#2342;&#2368;</option>
                <option value="ja">&#26085;&#26412;&#35486;</option>
                <option value="zh">&#20013;&#25991;</option>
                <option value="ko">&#54620;&#44397;&#50612;</option>
                <option value="pt">Portugu&#234;s</option>
                <option value="ru">&#1056;&#1091;&#1089;&#1089;&#1082;&#1080;&#1081;</option>
                <option value="ar">&#1575;&#1604;&#1593;&#1585;&#1576;&#1610;&#1577;</option>
              </select>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Region</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Localize results to a region</p>
              </div>
              <select
                value={settings.region}
                onChange={(e) => update('region', e.target.value)}
                className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
              >
                <option value="all">All Regions</option>
                <option value="us">United States</option>
                <option value="gb">United Kingdom</option>
                <option value="in">India</option>
                <option value="de">Germany</option>
                <option value="fr">France</option>
                <option value="jp">Japan</option>
                <option value="br">Brazil</option>
                <option value="au">Australia</option>
                <option value="ca">Canada</option>
              </select>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">History & Cache</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)]">
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Save search history</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Show recent searches on the home page</p>
              </div>
              <button
                onClick={() => update('searchHistory', !settings.searchHistory)}
                className={`w-11 h-6 rounded-full transition-colors relative ${settings.searchHistory ? 'bg-[var(--color-blue-600)]' : 'bg-[var(--bg-tertiary)]'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${settings.searchHistory ? 'translate-x-5' : ''}`} />
              </button>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Clear search history</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Remove all saved searches from your device</p>
              </div>
              <button
                onClick={handleClearHistory}
                className="px-4 py-1.5 rounded-lg text-sm font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors"
              >
                {historyCleared ? 'Cleared!' : 'Clear'}
              </button>
            </div>

            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Clear search cache</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Remove cached search results (30-min TTL)</p>
              </div>
              <button
                onClick={handleClearCache}
                className="px-4 py-1.5 rounded-lg text-sm font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors"
              >
                {cacheCleared ? 'Cleared!' : 'Clear'}
              </button>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">Privacy</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0 mt-0.5">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-green-600">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Your privacy is protected</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                  Dhurta Search runs entirely in your browser. No search queries are stored on any server.
                  No tracking cookies. No personal data collection. Your search history stays on your device.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">Keyboard Shortcuts</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)]">
            {[
              { keys: '/', desc: 'Focus search bar' },
              { keys: 'j / k', desc: 'Next / previous result' },
              { keys: 'Enter', desc: 'Open selected result' },
              { keys: 't', desc: 'Toggle dark / light theme' },
              { keys: 'Esc', desc: 'Go back / close dropdown' },
              { keys: '↑ ↓', desc: 'Navigate suggestions' },
            ].map(({ keys, desc }) => (
              <div key={keys} className="p-4 flex items-center justify-between">
                <span className="text-sm text-[var(--text-secondary)]">{desc}</span>
                <kbd className="px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)]">
                  {keys}
                </kbd>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">AI Mode</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)]">
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">AI Provider</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Choose how AI summaries are generated</p>
              </div>
              <select
                value={aiSettings.provider}
                onChange={(e) => updateAI('provider', e.target.value)}
                className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
              >
                <option value="none">Disabled</option>
                <option value="browser">Browser Built-in AI{browserAIStatus?.ready ? ' (Ready)' : browserAIStatus?.available ? '' : ' (N/A)'}</option>
                <option value="ollama">Ollama{ollamaAIStatus?.ready ? ' (Connected)' : ''}</option>
              </select>
            </div>

            {aiSettings.provider === 'browser' && (
              <div className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium text-[var(--text-primary)]">Browser AI Status</p>
                  {browserAIStatus?.ready && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-medium">Ready</span>}
                </div>
                <p className="text-xs text-[var(--text-tertiary)]">
                  {browserAIStatus?.modelName ? `Model: ${browserAIStatus.modelName}` : browserAIStatus?.error || 'Checking...'}
                </p>
              </div>
            )}

            {aiSettings.provider === 'ollama' && (
              <>
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">Ollama URL</p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">Address of your Ollama server</p>
                  </div>
                  <input
                    type="text"
                    value={aiSettings.ollamaUrl}
                    onChange={(e) => updateAI('ollamaUrl', e.target.value)}
                    className="w-56 px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)] font-mono"
                  />
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">Ollama Model</p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                      {ollamaAIStatus?.ready ? 'Select from available models' : 'Type model name or connect Ollama first'}
                    </p>
                  </div>
                  {ollamaModels.length > 0 ? (
                    <select
                      value={aiSettings.ollamaModel}
                      onChange={(e) => updateAI('ollamaModel', e.target.value)}
                      className="px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)]"
                    >
                      {ollamaModels.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={aiSettings.ollamaModel}
                      onChange={(e) => updateAI('ollamaModel', e.target.value)}
                      placeholder="qwen3:1.7b"
                      className="w-40 px-3 py-1.5 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)] font-mono"
                    />
                  )}
                </div>
                {ollamaAIStatus && !ollamaAIStatus.available && (
                  <div className="p-4">
                    <p className="text-xs text-amber-600 dark:text-amber-400">{ollamaAIStatus.error}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">API Keys</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] divide-y divide-[var(--border-primary)]">
            <div className="p-4">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-red-600">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/>
                    <polygon points="9.545 15.568 15.818 12 9.545 8.432" fill="white"/>
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">YouTube Data API v3</p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    Optional. Without a key, video search uses Invidious (free, no key needed). Add your own YouTube API key for richer video metadata.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={settings.youtubeApiKey}
                    onChange={(e) => update('youtubeApiKey', e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full px-3 py-2 pr-10 rounded-lg text-sm bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)] font-mono placeholder:font-sans"
                  />
                  <button
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
                    title={showApiKey ? 'Hide key' : 'Show key'}
                  >
                    {showApiKey ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    )}
                  </button>
                </div>
                {settings.youtubeApiKey && (
                  <button
                    onClick={() => update('youtubeApiKey', '')}
                    className="px-3 py-2 rounded-lg text-xs font-medium border border-red-200 dark:border-red-800 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="text-[10px] text-[var(--text-tertiary)] mt-2">
                Your key is stored only in your browser's localStorage — never sent anywhere except Google's API.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">Search Providers</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4">
            <p className="text-xs text-[var(--text-tertiary)] mb-3">Results are fetched from these sources in parallel — no API keys needed (except optional YouTube), all processing happens on your device.</p>
            <div className="flex flex-wrap gap-2">
              {[
                { name: 'Wikipedia', color: 'var(--color-blue-600)' },
                { name: 'DuckDuckGo', color: 'var(--color-cyan-600)' },
                { name: 'SearXNG', color: '#22c55e' },
                { name: 'Openverse', color: '#f59e0b' },
                { name: 'Pixabay', color: '#00ab6c' },
                { name: 'Pexels', color: '#05a081' },
                { name: 'Senses', color: 'var(--color-blue-500)' },
                { name: 'Internet Archive', color: '#ef4444' },
                { name: 'Stack Overflow', color: '#f97316' },
                { name: 'Hacker News', color: '#ff6600' },
                { name: 'Wikidata', color: '#339966' },
                { name: 'Wikinews', color: '#339966' },
                { name: 'Piped', color: '#a855f7' },
                { name: 'YouTube', color: '#ff0000' },
              ].map(({ name, color }) => (
                <span key={name} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  {name}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">About</h2>
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-tertiary)]">Version</span>
              <span className="text-[var(--text-primary)] font-medium">2.0.0</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-tertiary)]">Built by</span>
              <a href="https://dhurta.org" target="_blank" rel="noopener noreferrer" className="text-[var(--color-blue-600)] hover:underline font-medium">Dhurta.Org</a>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-tertiary)]">License</span>
              <span className="text-[var(--text-primary)] font-medium">Open Source</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
