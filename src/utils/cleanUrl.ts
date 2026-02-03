export interface CleanUrlOptions {
  filterNames: string[];
}

export interface CleanUrlResult {
  success: boolean;
  originalUrl: string;
  cleanedUrl?: string;
  error?: string;
  removedParams: string[];
}

const ALLOWED_PROTOCOLS = ['http:', 'https:'];

const ZERO_WIDTH_CHARS = /[\u200B\u200C\u200D\uFEFF\u00AD]/g;

function normalizeParamName(name: string): string {
  return name
    .normalize('NFKC')
    .replace(ZERO_WIDTH_CHARS, '')
    .toLowerCase();
}

export function cleanUrl(input: string, options: CleanUrlOptions): CleanUrlResult {
  const { filterNames } = options;
  const removedParams: string[] = [];

  const trimmed = input.trim();
  if (!trimmed) {
    return {
      success: false,
      originalUrl: input,
      error: 'Empty input',
      removedParams: [],
    };
  }

  const token = trimmed.split(/\s+/)[0];
  if (!token) {
    return {
      success: false,
      originalUrl: input,
      error: 'No URL found',
      removedParams: [],
    };
  }

  let url: URL;
  try {
    url = new URL(token);
  } catch {
    return {
      success: false,
      originalUrl: input,
      error: 'Invalid URL format',
      removedParams: [],
    };
  }

  if (!ALLOWED_PROTOCOLS.includes(url.protocol)) {
    return {
      success: false,
      originalUrl: input,
      error: `Invalid protocol: ${url.protocol} (only http: and https: allowed)`,
      removedParams: [],
    };
  }

  const filterNamesNormalized = new Set(filterNames.map(normalizeParamName));

  const keysToDelete: string[] = [];
  url.searchParams.forEach((_value, key) => {
    const keyNormalized = normalizeParamName(key);

    if (keyNormalized.startsWith('utm_')) {
      keysToDelete.push(key);
      return;
    }

    if (filterNamesNormalized.has(keyNormalized)) {
      keysToDelete.push(key);
    }
  });

  for (const key of keysToDelete) {
    removedParams.push(key);
    url.searchParams.delete(key);
  }

  return {
    success: true,
    originalUrl: input,
    cleanedUrl: url.toString(),
    removedParams,
  };
}
