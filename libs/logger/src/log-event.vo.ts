import { InvalidValueError, Text, type ValidateOptions } from '@chuli-dev/value-objects';

export class LogEvent extends Text {
  // Dot-separated lowercase snake_case segments, e.g. `user.created` or `direct_conversation.message_sent`
  private static readonly REGEX = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$/;

  static override validate(this: void, value: string, options: ValidateOptions = {}): string {
    const trimmed = Text.validate(value, options);

    if (!LogEvent.REGEX.test(trimmed)) {
      throw new InvalidValueError(
        options.message ??
          'Log event must be dot-separated segments of lowercase letters, digits and underscores, each starting with a letter',
        { metadata: { value } },
      );
    }

    return trimmed;
  }

  static override fromString(this: void, value: string, options: ValidateOptions = {}): LogEvent {
    return new LogEvent(LogEvent.validate(value, options));
  }
}
