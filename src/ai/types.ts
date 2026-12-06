export type AIProviderType = 'browser' | 'ollama' | 'none';

export interface AIProvider {
  id: AIProviderType;
  name: string;
  isAvailable(): Promise<boolean>;
  getStatus(): Promise<AIProviderStatus>;
  summarize(query: string, context: string, signal?: AbortSignal): AsyncIterable<string>;
}

export interface AIProviderStatus {
  available: boolean;
  ready: boolean;
  needsDownload?: boolean;
  downloadProgress?: number;
  modelName?: string;
  error?: string;
}

export interface AISettings {
  provider: AIProviderType;
  ollamaUrl: string;
  ollamaModel: string;
  browserAiAccepted: boolean;
}

export const AI_DEFAULTS: AISettings = {
  provider: 'none',
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'qwen3:1.7b',
  browserAiAccepted: false,
};

const AI_STORAGE_KEY = 'dhurta-search-ai';

export function loadAISettings(): AISettings {
  try {
    const raw = localStorage.getItem(AI_STORAGE_KEY);
    if (!raw) return AI_DEFAULTS;
    return { ...AI_DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return AI_DEFAULTS;
  }
}

export function saveAISettings(s: AISettings): void {
  try {
    localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(s));
  } catch {}
}
