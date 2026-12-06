import type { AIProvider, AIProviderStatus } from './types';

declare global {
  interface Window {
    ai?: {
      languageModel?: {
        capabilities(): Promise<{ available: string }>;
        create(opts?: { systemPrompt?: string; monitor?: (m: { addEventListener: (e: string, cb: (ev: { loaded: number; total: number }) => void) => void }) => void }): Promise<{
          promptStreaming(prompt: string, opts?: { signal?: AbortSignal }): ReadableStream<string>;
          prompt(prompt: string): Promise<string>;
          destroy(): void;
        }>;
      };
    };
  }
}

export class BrowserAIProvider implements AIProvider {
  id = 'browser' as const;
  name = 'Browser Built-in AI';

  private session: Awaited<ReturnType<NonNullable<NonNullable<Window['ai']>['languageModel']>['create']>> | null = null;
  private downloadProgress = -1;

  async isAvailable(): Promise<boolean> {
    try {
      if (!window.ai?.languageModel) return false;
      const caps = await window.ai.languageModel.capabilities();
      return caps.available !== 'no';
    } catch {
      return false;
    }
  }

  async getStatus(): Promise<AIProviderStatus> {
    try {
      if (!window.ai?.languageModel) {
        return { available: false, ready: false, error: 'Browser AI not supported. Use Chrome 131+ or Edge 131+ with AI features enabled.' };
      }
      const caps = await window.ai.languageModel.capabilities();
      if (caps.available === 'no') {
        return { available: false, ready: false, error: 'Browser AI is not available on this device.' };
      }
      if (caps.available === 'after-download') {
        return {
          available: true,
          ready: false,
          needsDownload: true,
          downloadProgress: this.downloadProgress >= 0 ? this.downloadProgress : undefined,
          modelName: 'Gemini Nano',
        };
      }
      return { available: true, ready: true, modelName: 'Gemini Nano' };
    } catch (e) {
      return { available: false, ready: false, error: (e as Error).message };
    }
  }

  async downloadModel(): Promise<void> {
    if (!window.ai?.languageModel) throw new Error('Browser AI not supported');
    this.downloadProgress = 0;
    this.session = await window.ai.languageModel.create({
      systemPrompt: 'You are a helpful search assistant. Summarize search results concisely.',
      monitor: (m) => {
        m.addEventListener('downloadprogress', (ev) => {
          this.downloadProgress = ev.total > 0 ? Math.round((ev.loaded / ev.total) * 100) : -1;
        });
      },
    });
    this.downloadProgress = 100;
  }

  async *summarize(query: string, context: string, signal?: AbortSignal): AsyncIterable<string> {
    if (!window.ai?.languageModel) throw new Error('Browser AI not supported');

    if (!this.session) {
      this.session = await window.ai.languageModel.create({
        systemPrompt: 'You are a helpful search assistant. Provide clear, concise summaries based on the search results provided. Always cite your sources.',
      });
    }

    const prompt = `Search query: "${query}"\n\nSearch results:\n${context}\n\nProvide a comprehensive yet concise summary answering the query. Use bullet points for key facts. Cite sources where possible.`;

    const stream = this.session.promptStreaming(prompt, { signal });
    const reader = stream.getReader();
    let prev = '';
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = typeof value === 'string' ? value : '';
        if (chunk.length > prev.length) {
          yield chunk.slice(prev.length);
          prev = chunk;
        } else if (chunk !== prev) {
          yield chunk;
          prev += chunk;
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  destroy(): void {
    this.session?.destroy();
    this.session = null;
  }
}
