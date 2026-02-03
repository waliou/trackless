export interface LineMessageEvent {
  type: 'message';
  replyToken: string;
  message: {
    type: 'text' | string;
    text?: string;
  };
  source?: {
    type: 'user' | 'group' | 'room';
    userId?: string;
    groupId?: string;
    roomId?: string;
  };
}

export interface LineWebhookPayload {
  events: Array<{
    type: string;
    replyToken?: string;
    message?: {
      type: string;
      text?: string;
    };
    source?: {
      type: string;
      userId?: string;
      groupId?: string;
      roomId?: string;
    };
  }>;
}

export interface LineReplyMessage {
  type: 'text';
  text: string;
}

export interface LineReplyRequest {
  replyToken: string;
  messages: LineReplyMessage[];
}
