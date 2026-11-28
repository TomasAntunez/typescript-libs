import { Email, parseOptional, Text } from '@chuli-dev/value-objects';

import { MissingBodyError } from './missing-body.error.js';
import { MissingRecipientError } from './missing-recipient.error.js';

export interface SendEmailInputProps {
  from: Email;
  to: Email[];
  cc?: Email[];
  subject: Text;
  text?: Text;
  html?: Text;
}

export interface SendEmailInputPrimitives {
  from: string;
  to: string[];
  cc?: string[];
  subject: string;
  text?: string;
  html?: string;
}

export class SendEmailInput {
  readonly from: Email;
  readonly to: Email[];
  readonly cc?: Email[];
  readonly subject: Text;
  readonly text?: Text;
  readonly html?: Text;

  constructor(props: SendEmailInputProps) {
    if (props.to.length === 0) {
      throw new MissingRecipientError();
    }

    if (!props.text && !props.html) {
      throw new MissingBodyError();
    }

    this.from = props.from;
    this.to = props.to;
    this.cc = props.cc;
    this.subject = props.subject;
    this.text = props.text;
    this.html = props.html;
  }

  private static toAddresses(this: void, values: string[]): Email[] {
    return values.map((value) => Email.fromString(value));
  }

  static fromPrimitives(primitives: SendEmailInputPrimitives): SendEmailInput {
    return new SendEmailInput({
      from: Email.fromString(primitives.from),
      to: SendEmailInput.toAddresses(primitives.to),
      cc: parseOptional(primitives.cc, SendEmailInput.toAddresses),
      subject: Text.fromString(primitives.subject, { message: 'Email subject must not be empty' }),
      text: parseOptional(primitives.text, Text.fromString),
      html: parseOptional(primitives.html, Text.fromString),
    });
  }
}
