export interface FilterRule {
  name: string;
  description?: string;
}

export type FilterSource = 'static' | 'user' | 'database';

export interface FilterEntry {
  rule: FilterRule;
  source: FilterSource;
  userId?: string;
}
