import { loadConfig } from './config/index.js';
import { LineAdapter } from './adapters/LineAdapter.js';
import { FileFilterProvider } from './filters/FileFilterProvider.js';
import { FilterManager } from './filters/FilterManager.js';
import { WebhookService } from './services/WebhookService.js';
import { createServer } from './server/index.js';

async function main(): Promise<void> {
  const config = loadConfig();

  const lineAdapter = new LineAdapter(config.line.channelAccessToken);

  const filterManager = new FilterManager();
  filterManager.registerProvider(
    new FileFilterProvider(config.filters.staticFilePath)
  );

  const webhookService = new WebhookService(lineAdapter, filterManager);

  const server = await createServer({
    config,
    webhookService,
  });

  try {
    await server.listen({ port: config.port, host: '0.0.0.0' });
    console.log(`Server listening on port ${config.port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
