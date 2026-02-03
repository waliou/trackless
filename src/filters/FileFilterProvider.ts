import { readFile } from 'node:fs/promises';
import type { FilterRule } from '../types/filter.types.js';
import type { FilterProvider } from './FilterProvider.js';

export class FileFilterProvider implements FilterProvider {
  readonly name = 'file';
  readonly supportsUserFilters = false;
  private cache: FilterRule[] | null = null;

  constructor(private readonly filePath: string) {}

  async getFilters(): Promise<FilterRule[]> {
    if (this.cache) {
      return this.cache;
    }

    try {
      const content = await readFile(this.filePath, 'utf-8');
      const filters = content
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line) => {
          const parsed = JSON.parse(line) as FilterRule;
          return {
            name: parsed.name,
            description: parsed.description,
          };
        });

      this.cache = filters;
      return filters;
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        console.warn(`Filter file not found: ${this.filePath}`);
        return [];
      }
      throw error;
    }
  }

  invalidateCache(): void {
    this.cache = null;
  }
}
