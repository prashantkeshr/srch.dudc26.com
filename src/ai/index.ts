import type { AIProvider, AIProviderType, AIProviderStatus } from './types';
import { loadAISettings } from './types';
import { BrowserAIProvider } from './browser';
import { OllamaProvider } from './ollama';

export type { AIProvider, AIProviderType, AIProviderStatus };
export { loadAISettings, saveAISettings } from './types';
export type { AISettings } from './types';
export { AI_DEFAULTS } from './types';

const browserAI = new BrowserAIProvider();
const ollamaAI = new OllamaProvider();

export function getAIProvider(type?: AIProviderType): AIProvider | null {
  const t = type ?? loadAISettings().provider;
  switch (t) {
    case 'browser': return browserAI;
    case 'ollama': return ollamaAI;
    default: return null;
  }
}

export function getBrowserAI(): BrowserAIProvider {
  return browserAI;
}

export function getOllamaAI(): OllamaProvider {
  return ollamaAI;
}

export async function detectAvailableProviders(): Promise<{ browser: AIProviderStatus; ollama: AIProviderStatus }> {
  const [browser, ollama] = await Promise.all([
    browserAI.getStatus(),
    ollamaAI.getStatus(),
  ]);
  return { browser, ollama };
}

export function formatResultsAsContext(results: Array<{ title: string; description?: string; url?: string; source?: string }>, maxChars = 3000): string {
  let text = '';
  for (let i = 0; i < results.length && text.length < maxChars; i++) {
    const r = results[i];
    text += `[${i + 1}] ${r.title}`;
    if (r.source) text += ` (${r.source})`;
    text += '\n';
    if (r.description) text += `${r.description}\n`;
    if (r.url) text += `URL: ${r.url}\n`;
    text += '\n';
  }
  return text.trim();
}
