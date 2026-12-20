import { InvalidValueError, Text, type ValidateOptions } from '@chuli-dev/value-objects';

export class LogContext extends Text {
  static readonly MAX_LENGTH = 100;

  static override validate(this: void, value: string, options: ValidateOptions = {}): string {
    const trimmed = Text.validate(value, options);

    if (trimmed.length > LogContext.MAX_LENGTH) {
      throw new InvalidValueError(
        options.message ??
          `Log context must be at most ${String(LogContext.MAX_LENGTH)} characters long`,
        { metadata: { value } },
      );
    }

    return trimmed;
  }

  static override fromString(this: void, value: string, options: ValidateOptions = {}): LogContext {
    return new LogContext(LogContext.validate(value, options));
  }
}
