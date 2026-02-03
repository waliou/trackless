import type { FilterRule } from '../types/filter.types.js';
import type { FilterProvider } from './FilterProvider.js';

export class FilterManager {
  private providers: FilterProvider[] = [];

  registerProvider(provider: FilterProvider): void {
    this.providers.push(provider);
  }

  async getFilters(userId?: string): Promise<FilterRule[]> {
    const allFilters: FilterRule[] = [];

    for (const provider of this.providers) {
      const filters = provider.supportsUserFilters
        ? await provider.getFilters(userId)
        : await provider.getFilters();
      allFilters.push(...filters);
    }

    return allFilters;
  }

  async getFilterNames(userId?: string): Promise<string[]> {
    const filters = await this.getFilters(userId);
    return filters.map((f) => f.name);
  }

  invalidateAll(): void {
    for (const provider of this.providers) {
      provider.invalidateCache();
    }
  }
}
