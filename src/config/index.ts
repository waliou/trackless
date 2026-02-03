import { ConfigError } from '../types/errors.js';

export interface AppConfig {
  port: number;
  line: {
    channelSecret: string;
    channelAccessToken: string;
  };
  filters: {
    staticFilePath: string;
  };
  logging: {
    level: 'debug' | 'info' | 'warn' | 'error';
  };
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new ConfigError(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getLogLevel(): 'debug' | 'info' | 'warn' | 'error' {
  const level = process.env['LOG_LEVEL'] ?? 'info';
  if (['debug', 'info', 'warn', 'error'].includes(level)) {
    return level as 'debug' | 'info' | 'warn' | 'error';
  }
  return 'info';
}

export function loadConfig(): AppConfig {
  return {
    port: parseInt(process.env['PORT'] ?? '8080', 10),
    line: {
      channelSecret: requireEnv('LINE_CHANNEL_SECRET'),
      channelAccessToken: requireEnv('LINE_CHANNEL_ACCESS_TOKEN'),
    },
    filters: {
      staticFilePath:
        process.env['FILTER_FILE'] ?? './data/track_parameters.jsonl',
    },
    logging: {
      level: getLogLevel(),
    },
  };
}
