import type { SendEmailInput } from './send-email-input.vo.js';

export interface EmailSender {
  send(input: SendEmailInput): Promise<void>;
}
