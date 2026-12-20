# @chuli-dev/logger

Structured JSON logging for TypeScript applications.

## ✨ Features

- **JSON lines** - Every log is written as a single-line JSON object, ready for log aggregators
- **Log entity** - A validated `Log` with a level, a timestamp, a required `event` name to query and alert on, and an optional `message`, `context` and `metadata`
- **Pluggable writers** - Application code depends on `LogWriter`; `JsonLogWriter` prints JSON lines, and another destination (a database, a different format) is one more subclass
- **Cross-platform** - Works in Node.js, modern browsers, Bun and Deno
- **Dual ESM/CJS** - Ships both module formats with proper conditional exports and TypeScript declarations

## 📦 Installation

```bash
npm install @chuli-dev/logger @chuli-dev/errors @chuli-dev/value-objects
```

`@chuli-dev/errors` and `@chuli-dev/value-objects` are declared as peer dependencies so consumers share a single instance across all `@chuli-dev/*` libraries that rely on them.

## 🚀 Quick Start

```ts
import { JsonLogWriter, Log, LogLevelName, type LogWriter } from '@chuli-dev/logger';

const writer: LogWriter = new JsonLogWriter();

writer.write(
  Log.createFromPrimitives({
    level: LogLevelName.Info,
    event: 'user.created',
    message: 'User signed up',
    context: 'UserService',
    metadata: { userId: '42' },
  }),
);
// {"level":"info","timestamp":"2026-01-01T00:00:00.000Z","event":"user.created","message":"User signed up","context":"UserService","metadata":{"userId":"42"}}
```

## 🧾 Log

| Field      | Type                      | Required | Description                                 |
| ---------- | ------------------------- | -------- | ------------------------------------------- |
| `level`    | `LogLevelName`            | Yes      | `Debug`, `Info`, `Warn` or `Error`          |
| `event`    | `string`                  | Yes      | Stable event name, e.g. `user.created`      |
| `message`  | `string`                  | No       | Human-readable text                         |
| `context`  | `string`                  | No       | Where the log comes from, e.g. a class name |
| `metadata` | `Record<string, unknown>` | No       | Structured data to query on                 |

An `event` is one or more dot-separated segments of lowercase letters, digits and underscores, each starting with a letter: `user.created`, `direct_conversation.message_sent`. Spaces, uppercase letters and hyphens are rejected.

A `message` can have up to 1000 characters and a `context` up to 100, counted after trimming.

`Log.createFromPrimitives` sets the `timestamp` to the current time; `Log.create` does the same from value objects. To rebuild an existing log, use `Log.fromPrimitives`, which takes the same fields plus a required `timestamp` (an ISO 8601 UTC string, `YYYY-MM-DDTHH:mm:ss.sssZ`), or `new Log(props)` with value objects.

## 🧭 Context

`withContextFromString` returns a child writer that sets the `context` of every log it writes that does not already have one. The child shares the configuration and resources of its parent and only holds its own context, so creating one per class or per request is cheap.

```ts
const writer = new JsonLogWriter().withContextFromString('UserService');

writer.write(Log.createFromPrimitives({ level: LogLevelName.Info, event: 'user.created' }));
// {"level":"info","timestamp":"...","event":"user.created","context":"UserService"}
```

The child writer sets it on the log itself with `log.setContext(context)`, so the log the caller passed has that context afterwards. A log created with its own `context` keeps it. `withContext` does the same from a `LogContext` value object.

A writer can also get its context from the start through `LogWriterConfig`.

## ⚙️ Configuration

A writer optionally receives a `LogWriterConfig`, built from primitives or from value objects:

| Field     | Type             | Default                    | Description                                             |
| --------- | ---------------- | -------------------------- | ------------------------------------------------------- |
| `levels`  | `LogLevelName[]` | `Info`, `Warn` and `Error` | Levels to write. Logs of other levels are dropped       |
| `context` | `string`         | None                       | Context set on every log that does not already have one |

```ts
import { JsonLogWriter, LogLevelName, LogWriterConfig } from '@chuli-dev/logger';

const writer = new JsonLogWriter(
  LogWriterConfig.fromPrimitives({ levels: Object.values(LogLevelName) }),
);
```

## 🧩 Custom writers

The configuration and the level filter live in the abstract `LogWriter`. `JsonLogWriter` only prints a log as a JSON line, so another destination or format is a subclass that implements `persist`:

```ts
import { type Log, LogWriter, type LogWriterConfig } from '@chuli-dev/logger';

class DatabaseLogWriter extends LogWriter {
  constructor(
    private readonly database: Database,
    config?: LogWriterConfig,
  ) {
    super(config);
  }

  protected persist(log: Log): void {
    this.database.insert('logs', log.toPrimitives()).catch(() => {
      // A failed write must not break the caller.
    });
  }
}
```

## ⚠️ Errors

Invalid input throws `InvalidValueError` from `@chuli-dev/value-objects`, which is a `ValidationError` from `@chuli-dev/errors`:

| Where                                            | When                                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `Log.createFromPrimitives`                       | Invalid `level` or `event`, or an empty or too long `message` or `context`           |
| `Log.fromPrimitives`                             | Same as above, or a `timestamp` that is not in the format `YYYY-MM-DDTHH:mm:ss.sssZ` |
| `LogWriterConfig.fromPrimitives`                 | Invalid level in `levels`, or an empty or too long `context`                         |
| `withContextFromString`, `LogContext.fromString` | Empty or too long context                                                            |

`JsonLogWriter.write` does not throw.

## 📝 Notes

- `JsonLogWriter` writes every line with `console.log`, whatever the level.
- `metadata` is serialized with `JSON.stringify` as is. `Error` instances are not serialized (they become `{}`), so convert them to plain data before logging.
- If `metadata` cannot be serialized (circular references, `BigInt`), the log is still written, with `"metadata":"[unserializable]"`.
- `write` is synchronous. A custom writer that persists asynchronously starts the operation and handles its own failures.

## 🔧 Requirements

- **TypeScript** `>=5` (only if consuming the type declarations)

## 📄 License

MIT - see the [LICENSE](https://github.com/TomasAntunez/typescript-libs/blob/main/libs/logger/LICENSE) file for details.

## 👤 Author

**chuli-dev** - [@TomasAntunez](https://github.com/TomasAntunez)
