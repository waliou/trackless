import { LineApiError } from '../types/errors.js';
import type { LineReplyMessage } from '../types/line.types.js';

const LINE_API_BASE = 'https://api.line.me/v2/bot';

export class LineAdapter {
  constructor(private readonly accessToken: string) {}

  async reply(replyToken: string, messages: LineReplyMessage[]): Promise<void> {
    const response = await fetch(`${LINE_API_BASE}/message/reply`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.accessToken}`,
      },
      body: JSON.stringify({
        replyToken,
        messages,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new LineApiError(
        `LINE API error: ${response.status} ${response.statusText} - ${body}`
      );
    }
  }

  async replyText(replyToken: string, text: string): Promise<void> {
    await this.reply(replyToken, [{ type: 'text', text }]);
  }
}
