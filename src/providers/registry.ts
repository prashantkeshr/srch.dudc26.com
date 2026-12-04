import type { SearchProvider } from './base/types';
import type { SearchCategory } from '../types/search';

class ProviderRegistry {
  private providers = new Map<string, SearchProvider>();

  register(provider: SearchProvider): void {
    this.providers.set(provider.config.id, provider);
  }

  unregister(id: string): void {
    this.providers.delete(id);
  }

  get(id: string): SearchProvider | undefined {
    return this.providers.get(id);
  }

  getForCategory(category: SearchCategory): SearchProvider[] {
    return Array.from(this.providers.values()).filter(
      (p) => p.config.enabled && p.config.categories.includes(category)
    );
  }

  getAll(): SearchProvider[] {
    return Array.from(this.providers.values());
  }

  getEnabled(): SearchProvider[] {
    return Array.from(this.providers.values()).filter((p) => p.config.enabled);
  }
}

export const providerRegistry = new ProviderRegistry();
