import { parseOptional } from '@chuli-dev/value-objects';

import { LogContext } from './log-context.vo.js';
import { LogLevel } from './log-level.vo.js';
import { LogLevelName } from './log-level-name.enum.js';

export interface LogWriterConfigProps {
  levels?: LogLevel[];
  context?: LogContext;
}

export interface LogWriterConfigPrimitives {
  levels?: LogLevelName[];
  context?: string;
}

export class LogWriterConfig {
  static readonly DEFAULT_LEVELS = [LogLevelName.Info, LogLevelName.Warn, LogLevelName.Error];

  readonly levels: LogLevel[];
  readonly context?: LogContext;

  constructor(props: LogWriterConfigProps = {}) {
    this.levels = props.levels ?? LogWriterConfig.toLevels(LogWriterConfig.DEFAULT_LEVELS);
    this.context = props.context;
  }

  private static toLevels(this: void, values: LogLevelName[]): LogLevel[] {
    return values.map((value) => LogLevel.fromString(value, { message: 'Log level is not valid' }));
  }

  static fromPrimitives(primitives: LogWriterConfigPrimitives = {}): LogWriterConfig {
    return new LogWriterConfig({
      levels: parseOptional(primitives.levels, LogWriterConfig.toLevels),
      context: parseOptional(primitives.context, LogContext.fromString),
    });
  }
}
