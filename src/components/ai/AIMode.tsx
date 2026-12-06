import { useState, useEffect, useRef, useCallback } from 'react';
import { loadAISettings, saveAISettings, getAIProvider, getBrowserAI, getOllamaAI, detectAvailableProviders, formatResultsAsContext } from '../../ai';
import type { AIProviderType, AIProviderStatus, AISettings } from '../../ai';
import type { SearchResult } from '../../types/search';

interface AIModeProps {
  query: string;
  results: SearchResult[];
  isLoading: boolean;
}

export function AIMode({ query, results, isLoading }: AIModeProps) {
  const [aiSettings, setAiSettings] = useState<AISettings>(loadAISettings);
  const [browserStatus, setBrowserStatus] = useState<AIProviderStatus | null>(null);
  const [ollamaStatus, setOllamaStatus] = useState<AIProviderStatus | null>(null);
  const [streamText, setStreamText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [ollamaModels, setOllamaModels] = useState<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const hasRun = useRef(false);

  useEffect(() => {
    detectAvailableProviders().then(({ browser, ollama }) => {
      setBrowserStatus(browser);
      setOllamaStatus(ollama);
      if (ollama.available) {
        getOllamaAI().listModels().then(setOllamaModels);
      }
    });
  }, []);

  const updateSetting = useCallback(<K extends keyof AISettings>(key: K, val: AISettings[K]) => {
    setAiSettings(prev => {
      const next = { ...prev, [key]: val };
      saveAISettings(next);
      return next;
    });
  }, []);

  const runAI = useCallback(async () => {
    if (!query || results.length === 0) return;
    const provider = getAIProvider(aiSettings.provider);
    if (!provider) return;

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setStreamText('');
    setStreamError(null);
    setIsStreaming(true);

    try {
      const context = formatResultsAsContext(results.map(r => ({
        title: r.title,
        description: r.description,
        url: r.url,
        source: r.source,
      })));

      let full = '';
      for await (const chunk of provider.summarize(query, context, ctrl.signal)) {
        if (ctrl.signal.aborted) break;
        full += chunk;
        setStreamText(full);
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setStreamError((e as Error).message);
      }
    } finally {
      setIsStreaming(false);
    }
  }, [query, results, aiSettings.provider]);

  useEffect(() => {
    if (aiSettings.provider !== 'none' && results.length > 0 && !isLoading && !hasRun.current) {
      hasRun.current = true;
      runAI();
    }
  }, [results, isLoading, aiSettings.provider, runAI]);

  useEffect(() => {
    hasRun.current = false;
    setStreamText('');
    setStreamError(null);
    abortRef.current?.abort();
  }, [query]);

  useEffect(() => {
    return () => { abortRef.current?.abort(); };
  }, []);

  const handleDownloadBrowserAI = async () => {
    setIsDownloading(true);
    try {
      await getBrowserAI().downloadModel();
      const status = await getBrowserAI().getStatus();
      setBrowserStatus(status);
      updateSetting('browserAiAccepted', true);
      updateSetting('provider', 'browser');
    } catch (e) {
      setStreamError((e as Error).message);
    } finally {
      setIsDownloading(false);
    }
  };

  const needsSetup = aiSettings.provider === 'none';
  const providerReady = aiSettings.provider !== 'none' && (
    (aiSettings.provider === 'browser' && browserStatus?.ready) ||
    (aiSettings.provider === 'ollama' && ollamaStatus?.ready)
  );

  if (needsSetup) {
    return (
      <div className="max-w-2xl">
        <SetupFlow
          browserStatus={browserStatus}
          ollamaStatus={ollamaStatus}
          ollamaModels={ollamaModels}
          isDownloading={isDownloading}
          aiSettings={aiSettings}
          onSelectProvider={(p) => updateSetting('provider', p)}
          onDownloadBrowserAI={handleDownloadBrowserAI}
          onUpdateOllamaUrl={(url) => updateSetting('ollamaUrl', url)}
          onUpdateOllamaModel={(m) => updateSetting('ollamaModel', m)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6 p-5 rounded-2xl border border-[var(--color-cyan-200)] bg-gradient-to-br from-[var(--color-cyan-50)] to-transparent dark:border-[var(--color-cyan-800)] dark:from-[var(--color-cyan-950)]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] flex items-center justify-center">
              <span className="text-white text-xs font-bold">AI</span>
            </span>
            <span className="text-sm font-medium text-[var(--text-primary)]">AI Summary</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-tertiary)] font-medium">
              {aiSettings.provider === 'browser' ? 'Browser AI' : 'Ollama'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {isStreaming && (
              <span className="flex items-center gap-1 text-[10px] text-[var(--color-cyan-600)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-cyan-500)] animate-pulse" />
                Generating...
              </span>
            )}
            <button
              onClick={() => { hasRun.current = false; runAI(); }}
              disabled={isStreaming || !providerReady || results.length === 0}
              className="p-1 rounded-md text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors disabled:opacity-30"
              title="Regenerate"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M1 4v6h6" /><path d="M23 20v-6h-6" />
                <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" />
              </svg>
            </button>
            <button
              onClick={() => { updateSetting('provider', 'none'); setStreamText(''); }}
              className="p-1 rounded-md text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors"
              title="Change AI provider"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
              </svg>
            </button>
          </div>
        </div>

        {streamError && (
          <div className="mb-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <p className="text-xs text-red-600 dark:text-red-400">{streamError}</p>
          </div>
        )}

        {!streamText && !isStreaming && !streamError && results.length === 0 && isLoading && (
          <p className="text-sm text-[var(--text-tertiary)]">Waiting for search results...</p>
        )}

        {!streamText && !isStreaming && !streamError && results.length > 0 && (
          <p className="text-sm text-[var(--text-tertiary)]">Click regenerate to get an AI summary of these results.</p>
        )}

        {(streamText || isStreaming) && (
          <div className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
            {streamText}
            {isStreaming && <span className="inline-block w-1.5 h-4 bg-[var(--color-cyan-500)] animate-pulse ml-0.5 align-text-bottom rounded-sm" />}
          </div>
        )}
      </div>
    </div>
  );
}

interface SetupFlowProps {
  browserStatus: AIProviderStatus | null;
  ollamaStatus: AIProviderStatus | null;
  ollamaModels: string[];
  isDownloading: boolean;
  aiSettings: AISettings;
  onSelectProvider: (p: AIProviderType) => void;
  onDownloadBrowserAI: () => void;
  onUpdateOllamaUrl: (url: string) => void;
  onUpdateOllamaModel: (m: string) => void;
}

function SetupFlow({
  browserStatus, ollamaStatus, ollamaModels, isDownloading,
  aiSettings, onSelectProvider, onDownloadBrowserAI, onUpdateOllamaUrl, onUpdateOllamaModel,
}: SetupFlowProps) {
  const [ollamaUrlInput, setOllamaUrlInput] = useState(aiSettings.ollamaUrl);
  const [checking, setChecking] = useState(false);
  const [localOllamaStatus, setLocalOllamaStatus] = useState(ollamaStatus);
  const [localModels, setLocalModels] = useState(ollamaModels);

  useEffect(() => { setLocalOllamaStatus(ollamaStatus); }, [ollamaStatus]);
  useEffect(() => { setLocalModels(ollamaModels); }, [ollamaModels]);

  const checkOllama = async () => {
    setChecking(true);
    onUpdateOllamaUrl(ollamaUrlInput);
    await new Promise(r => setTimeout(r, 300));
    const status = await getOllamaAI().getStatus();
    setLocalOllamaStatus(status);
    if (status.available) {
      const models = await getOllamaAI().listModels();
      setLocalModels(models);
    }
    setChecking(false);
  };

  return (
    <div className="space-y-4">
      <div className="p-5 rounded-2xl border border-[var(--color-cyan-200)] bg-gradient-to-br from-[var(--color-cyan-50)] to-transparent dark:border-[var(--color-cyan-800)] dark:from-[var(--color-cyan-950)]">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-8 h-8 rounded-full bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] flex items-center justify-center">
            <span className="text-white text-sm font-bold">AI</span>
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Set Up AI Mode</h3>
            <p className="text-[11px] text-[var(--text-tertiary)]">Choose how to power AI summaries — everything runs locally</p>
          </div>
        </div>

        <div className="space-y-3">
          {/* Browser Built-in AI */}
          <div className="p-4 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-primary)]">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-medium text-[var(--text-primary)]">Browser Built-in AI</h4>
                  {browserStatus?.ready && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-medium">Ready</span>
                  )}
                  {browserStatus?.needsDownload && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium">Download needed</span>
                  )}
                </div>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                  {browserStatus?.modelName ? `${browserStatus.modelName} — ` : ''}Uses Chrome/Edge's built-in LLM. No install needed, runs in your browser.
                </p>

                {browserStatus?.available === false && (
                  <p className="text-xs text-[var(--text-tertiary)] mt-2 p-2 rounded-lg bg-[var(--bg-secondary)]">
                    {browserStatus.error || 'Not available. Use Chrome 131+ or Edge 131+ with AI features enabled.'}
                  </p>
                )}

                {browserStatus?.ready && (
                  <button
                    onClick={() => onSelectProvider('browser')}
                    className="mt-3 px-4 py-2 rounded-lg text-xs font-medium bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] text-white hover:opacity-90 transition-opacity"
                  >
                    Use Browser AI
                  </button>
                )}

                {browserStatus?.needsDownload && (
                  <div className="mt-3">
                    <p className="text-xs text-[var(--text-secondary)] mb-2">
                      The model needs to be downloaded once (~1.7 GB). It runs entirely in your browser.
                    </p>
                    <button
                      onClick={onDownloadBrowserAI}
                      disabled={isDownloading}
                      className="px-4 py-2 rounded-lg text-xs font-medium bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] text-white hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      {isDownloading ? (
                        <span className="flex items-center gap-2">
                          <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Downloading...
                          {browserStatus.downloadProgress !== undefined && ` ${browserStatus.downloadProgress}%`}
                        </span>
                      ) : 'Download & Enable'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Ollama Local LLM */}
          <div className="p-4 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-primary)]">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white" stroke="none">
                  <path d="M20 18c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2H0v2h24v-2h-4zM4 6h16v10H4V6z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-medium text-[var(--text-primary)]">Ollama (Local LLM)</h4>
                  {localOllamaStatus?.ready && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-medium">Connected</span>
                  )}
                </div>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                  Connect to Ollama running on your machine. Full control over which model to use.
                </p>

                <div className="mt-3 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ollamaUrlInput}
                      onChange={(e) => setOllamaUrlInput(e.target.value)}
                      placeholder="http://localhost:11434"
                      className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none focus:border-[var(--color-blue-500)] font-mono"
                    />
                    <button
                      onClick={checkOllama}
                      disabled={checking}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors disabled:opacity-50"
                    >
                      {checking ? (
                        <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin inline-block" />
                      ) : 'Check'}
                    </button>
                  </div>

                  {localOllamaStatus?.available && localModels.length > 0 && (
                    <div>
                      <label className="text-[11px] text-[var(--text-tertiary)] mb-1 block">Model</label>
                      <select
                        value={aiSettings.ollamaModel}
                        onChange={(e) => onUpdateOllamaModel(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg text-xs bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--text-primary)] outline-none"
                      >
                        {localModels.map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                    </div>
                  )}

                  {localOllamaStatus?.error && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 p-2 rounded-lg bg-amber-50 dark:bg-amber-900/20">
                      {localOllamaStatus.error}
                    </p>
                  )}

                  {localOllamaStatus?.ready && (
                    <button
                      onClick={() => onSelectProvider('ollama')}
                      className="px-4 py-2 rounded-lg text-xs font-medium bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:opacity-90 transition-opacity"
                    >
                      Use Ollama
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
