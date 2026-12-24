import { InvalidValueError } from '../errors/invalid-value.error.js';
import type { ValidateOptions } from '../interfaces/validate-options.js';

import { Text } from './text.vo.js';

export class Email extends Text {
  // Up to 254 characters in total and 64 in the local part
  private static readonly REGEX = /^(?=.{1,254}$)[^\s@]{1,64}@[^\s@]+\.[^\s@]+$/;

  static override validate(this: void, value: string, options: ValidateOptions = {}): string {
    const trimmed = super.validate(value, options);

    if (!Email.REGEX.test(trimmed)) {
      throw new InvalidValueError(options.message ?? 'Value must be a valid email', {
        metadata: { value },
      });
    }

    return trimmed.toLowerCase();
  }

  static override fromString(this: void, value: string, options: ValidateOptions = {}): Email {
    return new Email(Email.validate(value, options));
  }
}
