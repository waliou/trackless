import type { FastifyReply, FastifyRequest } from 'fastify';
import { SignatureError } from '../../types/errors.js';
import { verifyLineSignature } from '../../utils/signature.js';

export function createLineSignatureMiddleware(channelSecret: string) {
  return async function lineSignatureMiddleware(
    request: FastifyRequest,
    _reply: FastifyReply
  ): Promise<void> {
    const signature = request.headers['x-line-signature'];

    if (typeof signature !== 'string') {
      throw new SignatureError();
    }

    const rawBody = request.rawBody;
    if (!rawBody) {
      throw new SignatureError();
    }

    const bodyString =
      typeof rawBody === 'string' ? rawBody : rawBody.toString('utf-8');

    const isValid = verifyLineSignature(bodyString, signature, channelSecret);

    if (!isValid) {
      throw new SignatureError();
    }
  };
}
