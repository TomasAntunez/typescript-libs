import type { Log, LogPrimitives } from './log.entity.js';
import { LogWriter } from './log-writer.js';

export class JsonLogWriter extends LogWriter {
  protected persist(log: Log): void {
    console.log(this.serialize(log.toPrimitives()));
  }

  // Circular references, BigInt values or a throwing toJSON in the metadata
  // must not make a write throw.
  private serialize(log: LogPrimitives): string {
    try {
      return JSON.stringify(log);
    } catch {
      return JSON.stringify({ ...log, metadata: '[unserializable]' });
    }
  }
}
