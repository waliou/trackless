import type { LineAdapter } from '../adapters/LineAdapter.js';
import type { FilterManager } from '../filters/FilterManager.js';
import type { LineWebhookPayload } from '../types/line.types.js';
import { cleanUrl } from '../utils/cleanUrl.js';

const INSTRUCTION_MESSAGE =
  '請貼上以 http:// 或 https:// 開頭的網址，我會幫你移除追蹤參數。';

export class WebhookService {
  constructor(
    private readonly lineAdapter: LineAdapter,
    private readonly filterManager: FilterManager
  ) {}

  async handleWebhook(payload: LineWebhookPayload): Promise<void> {
    const jobs: Promise<void>[] = [];

    for (const event of payload.events) {
      if (event.type !== 'message' || !event.replyToken) {
        continue;
      }

      if (event.message?.type !== 'text' || !event.message.text) {
        continue;
      }

      const text = event.message.text;
      const replyToken = event.replyToken;

      jobs.push(this.processMessage(text, replyToken));
    }

    await Promise.allSettled(jobs);
  }

  private async processMessage(
    text: string,
    replyToken: string
  ): Promise<void> {
    const filterNames = await this.filterManager.getFilterNames();
    const result = cleanUrl(text, { filterNames });

    if (result.success && result.cleanedUrl) {
      await this.lineAdapter.replyText(replyToken, result.cleanedUrl);
    } else {
      await this.lineAdapter.replyText(replyToken, INSTRUCTION_MESSAGE);
    }
  }
}
