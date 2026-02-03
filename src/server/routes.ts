import type { FastifyInstance } from 'fastify';
import type { WebhookService } from '../services/WebhookService.js';
import type { LineWebhookPayload } from '../types/line.types.js';
import { createLineSignatureMiddleware } from './middleware/lineSignature.js';

interface RouteOptions {
  webhookService: WebhookService;
  channelSecret: string;
}

export async function registerRoutes(
  app: FastifyInstance,
  options: RouteOptions
): Promise<void> {
  const { webhookService, channelSecret } = options;

  app.get('/healthz', async () => {
    return { ok: true };
  });

  app.post<{ Body: LineWebhookPayload }>(
    '/line/webhook',
    {
      config: {
        rawBody: true,
      },
      preHandler: createLineSignatureMiddleware(channelSecret),
    },
    async (request, reply) => {
      await webhookService.handleWebhook(request.body);
      return reply.status(200).send({ ok: true });
    }
  );
}
