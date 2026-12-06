import type { AIProvider, AIProviderStatus } from './types';
import { loadAISettings } from './types';

export class OllamaProvider implements AIProvider {
  id = 'ollama' as const;
  name = 'Ollama (Local LLM)';

  private getConfig() {
    const s = loadAISettings();
    return { url: s.ollamaUrl || 'http://localhost:11434', model: s.ollamaModel || 'qwen3:1.7b' };
  }

  async isAvailable(): Promise<boolean> {
    try {
      const { url } = this.getConfig();
      const res = await fetch(`${url}/api/tags`, { signal: AbortSignal.timeout(3000) });
      return res.ok;
    } catch {
      return false;
    }
  }

  async getStatus(): Promise<AIProviderStatus> {
    const { url, model } = this.getConfig();
    try {
      const res = await fetch(`${url}/api/tags`, { signal: AbortSignal.timeout(3000) });
      if (!res.ok) {
        return { available: false, ready: false, error: `Ollama not reachable at ${url}` };
      }
      const data = await res.json();
      const models: Array<{ name: string }> = data.models ?? [];
      const hasModel = models.some((m) => m.name === model || m.name.startsWith(model.split(':')[0]));
      return {
        available: true,
        ready: hasModel,
        modelName: model,
        needsDownload: !hasModel,
        error: hasModel ? undefined : `Model "${model}" not found. Available: ${models.map((m) => m.name).join(', ') || 'none'}`,
      };
    } catch {
      return { available: false, ready: false, error: `Cannot connect to Ollama at ${url}. Make sure Ollama is running.` };
    }
  }

  async listModels(): Promise<string[]> {
    try {
      const { url } = this.getConfig();
      const res = await fetch(`${url}/api/tags`, { signal: AbortSignal.timeout(3000) });
      if (!res.ok) return [];
      const data = await res.json();
      return (data.models ?? []).map((m: { name: string }) => m.name);
    } catch {
      return [];
    }
  }

  async *summarize(query: string, context: string, signal?: AbortSignal): AsyncIterable<string> {
    const { url, model } = this.getConfig();

    const body = {
      model,
      prompt: `Search query: "${query}"\n\nSearch results:\n${context}\n\nProvide a comprehensive yet concise summary answering the query. Use bullet points for key facts. Cite sources where possible.`,
      system: 'You are a helpful search assistant. Provide clear, concise summaries based on the search results provided. Always cite your sources. Keep responses under 300 words.',
      stream: true,
      options: { temperature: 0.3, num_predict: 512 },
    };

    const res = await fetch(`${url}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Ollama error ${res.status}: ${text || res.statusText}`);
    }

    const reader = res.body?.getReader();
    if (!reader) throw new Error('No response body');
    const decoder = new TextDecoder();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        for (const line of text.split('\n')) {
          if (!line.trim()) continue;
          try {
            const json = JSON.parse(line);
            if (json.response) yield json.response;
          } catch {}
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}
