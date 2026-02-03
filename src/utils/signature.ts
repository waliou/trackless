import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyLineSignature(
  body: string,
  signature: string,
  channelSecret: string
): boolean {
  if (!signature || !channelSecret) {
    return false;
  }

  const hmac = createHmac('sha256', channelSecret);
  hmac.update(body);
  const digest = hmac.digest('base64');

  try {
    const signatureBuffer = Buffer.from(signature, 'base64');
    const digestBuffer = Buffer.from(digest, 'base64');

    if (signatureBuffer.length !== digestBuffer.length) {
      return false;
    }

    return timingSafeEqual(signatureBuffer, digestBuffer);
  } catch {
    return false;
  }
}
