import { DateTime, parseOptional } from '@chuli-dev/value-objects';

import { LogContext } from './log-context.vo.js';
import { LogEvent } from './log-event.vo.js';
import { LogLevel } from './log-level.vo.js';
import type { LogLevelName } from './log-level-name.enum.js';
import { LogMessage } from './log-message.vo.js';

export interface CreateLogProps {
  level: LogLevel;
  event: LogEvent;
  message?: LogMessage;
  context?: LogContext;
  metadata?: Record<string, unknown>;
}

export interface LogProps extends CreateLogProps {
  timestamp: DateTime;
}

export interface CreateLogPrimitives {
  level: LogLevelName;
  event: string;
  message?: string;
  context?: string;
  metadata?: Record<string, unknown>;
}

export interface LogPrimitives extends CreateLogPrimitives {
  timestamp: string;
}

export class Log {
  readonly level: LogLevel;
  readonly timestamp: DateTime;
  readonly event: LogEvent;
  readonly message?: LogMessage;
  readonly metadata?: Record<string, unknown>;

  private context?: LogContext;

  constructor(props: LogProps) {
    this.level = props.level;
    this.timestamp = props.timestamp;
    this.event = props.event;
    this.message = props.message;
    this.context = props.context;
    this.metadata = props.metadata;
  }

  private static parse(this: void, primitives: CreateLogPrimitives): CreateLogProps {
    return {
      level: LogLevel.fromString(primitives.level, { message: 'Log level is not valid' }),
      event: LogEvent.fromString(primitives.event),
      message: parseOptional(primitives.message, LogMessage.fromString),
      context: parseOptional(primitives.context, LogContext.fromString),
      metadata: primitives.metadata,
    };
  }

  static create(props: CreateLogProps): Log {
    return new Log({ ...props, timestamp: DateTime.create() });
  }

  static createFromPrimitives(primitives: CreateLogPrimitives): Log {
    return Log.create(Log.parse(primitives));
  }

  static fromPrimitives(primitives: LogPrimitives): Log {
    return new Log({
      ...Log.parse(primitives),
      timestamp: DateTime.fromString(primitives.timestamp),
    });
  }

  hasContext(): boolean {
    return this.context !== undefined;
  }

  setContext(context: LogContext): void {
    this.context = context;
  }

  toPrimitives(): LogPrimitives {
    return {
      level: this.level.toString(),
      timestamp: this.timestamp.toString(),
      event: this.event.toString(),
      message: this.message?.toString(),
      context: this.context?.toString(),
      metadata: this.metadata,
    };
  }
}
