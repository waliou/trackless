import Fastify from 'fastify';
import type { AppConfig } from '../config/index.js';
import type { WebhookService } from '../services/WebhookService.js';
import { errorHandler } from './middleware/errorHandler.js';
import { registerRoutes } from './routes.js';

interface ServerOptions {
  config: AppConfig;
  webhookService: WebhookService;
}

export async function createServer(options: ServerOptions) {
  const { config, webhookService } = options;

  const app = Fastify({
    logger: {
      level: config.logging.level,
    },
  });

  await app.register(import('fastify-raw-body'), {
    field: 'rawBody',
    global: false,
    encoding: 'utf8',
    runFirst: true,
  });

  app.setErrorHandler(errorHandler);

  await registerRoutes(app, {
    webhookService,
    channelSecret: config.line.channelSecret,
  });

  return app;
}
