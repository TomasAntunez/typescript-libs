import type { Log } from './log.entity.js';
import { LogContext } from './log-context.vo.js';
import type { LogLevel } from './log-level.vo.js';
import { LogWriterConfig } from './log-writer-config.vo.js';

export abstract class LogWriter {
  private readonly levels: LogLevel[];
  private context?: LogContext;

  constructor(config: LogWriterConfig = new LogWriterConfig()) {
    this.levels = config.levels;
    this.context = config.context;
  }

  write(log: Log): void {
    if (!this.levels.some((level) => level.isEqualTo(log.level))) return;

    if (this.context && !log.hasContext()) {
      log.setContext(this.context);
    }

    this.persist(log);
  }

  // The child inherits from this instance through the prototype chain, so it
  // shares its levels and resources and only holds its own context.
  withContext(context: LogContext): this {
    const child = Object.create(this) as this;

    child.context = context;

    return child;
  }

  withContextFromString(context: string): this {
    return this.withContext(LogContext.fromString(context));
  }

  protected abstract persist(log: Log): void;
}
