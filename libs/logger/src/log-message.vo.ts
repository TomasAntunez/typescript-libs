import { InvalidValueError, Text, type ValidateOptions } from '@chuli-dev/value-objects';

export class LogMessage extends Text {
  static readonly MAX_LENGTH = 1000;

  static override validate(this: void, value: string, options: ValidateOptions = {}): string {
    const trimmed = Text.validate(value, options);

    if (trimmed.length > LogMessage.MAX_LENGTH) {
      throw new InvalidValueError(
        options.message ??
          `Log message must be at most ${String(LogMessage.MAX_LENGTH)} characters long`,
        { metadata: { value } },
      );
    }

    return trimmed;
  }

  static override fromString(this: void, value: string, options: ValidateOptions = {}): LogMessage {
    return new LogMessage(LogMessage.validate(value, options));
  }
}
