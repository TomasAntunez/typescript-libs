import { SendEmailCommand, type SESv2Client } from '@aws-sdk/client-sesv2';
import type { Email, Text } from '@chuli-dev/value-objects';

import { EmailSendError } from '../email-send.error.js';
import type { EmailSender } from '../email-sender.js';
import type { SendEmailInput } from '../send-email-input.vo.js';

export class AwsSesEmailSender implements EmailSender {
  private static readonly CHARSET = 'UTF-8';

  private readonly client: SESv2Client;

  constructor(client: SESv2Client) {
    this.client = client;
  }

  private static toStrings(addresses?: Email[]): string[] | undefined {
    return addresses?.map((address) => address.toString());
  }

  private static toContent(text?: Text): { Data: string; Charset: string } | undefined {
    return text && { Data: text.toString(), Charset: AwsSesEmailSender.CHARSET };
  }

  async send(input: SendEmailInput): Promise<void> {
    const command = new SendEmailCommand({
      FromEmailAddress: input.from.toString(),
      Destination: {
        ToAddresses: AwsSesEmailSender.toStrings(input.to),
        CcAddresses: AwsSesEmailSender.toStrings(input.cc),
      },
      Content: {
        Simple: {
          Subject: AwsSesEmailSender.toContent(input.subject),
          Body: {
            Text: AwsSesEmailSender.toContent(input.text),
            Html: AwsSesEmailSender.toContent(input.html),
          },
        },
      },
    });

    try {
      await this.client.send(command);
    } catch (cause) {
      throw new EmailSendError('Failed to send email through Amazon SES', {
        cause,
        metadata: {
          to: AwsSesEmailSender.toStrings(input.to),
          subject: input.subject.toString(),
        },
      });
    }
  }
}
