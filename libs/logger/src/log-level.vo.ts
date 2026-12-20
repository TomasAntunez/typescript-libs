import { EnumValue, type ValidateOptions } from '@chuli-dev/value-objects';

import { LogLevelName } from './log-level-name.enum.js';

export class LogLevel extends EnumValue<LogLevelName> {
  static override readonly VALUES = Object.values(LogLevelName);

  static fromString(this: void, value: string, options: ValidateOptions = {}): LogLevel {
    return new LogLevel(LogLevel.validate(value, options));
  }
}
