import type { FilterRule } from '../types/filter.types.js';

export interface FilterProvider {
  readonly name: string;
  readonly supportsUserFilters: boolean;
  getFilters(userId?: string): Promise<FilterRule[]>;
  invalidateCache(): void;
}
