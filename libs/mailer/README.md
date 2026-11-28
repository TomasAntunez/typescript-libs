# @chuli-dev/mailer

Provider-agnostic email sending for TypeScript, with an Amazon SES implementation.

## ✨ Features

- **Provider-agnostic** - Application code depends on the `EmailSender` interface, not on a provider SDK
- **Validated model** - `SendEmailInput` and `Email` reject invalid input when they are built, before anything reaches the provider
- **Amazon SES** - `AwsSesEmailSender` on top of the SES v2 API, behind the `@chuli-dev/mailer/aws-ses` subpath
- **Typed errors** - Every failure throws a dedicated error class built on [`@chuli-dev/errors`](https://www.npmjs.com/package/@chuli-dev/errors)
- **Dual ESM/CJS** - Ships both module formats with proper conditional exports and TypeScript declarations

## 📦 Installation

```bash
npm install @chuli-dev/mailer @chuli-dev/errors @chuli-dev/value-objects
```

`@chuli-dev/errors` and `@chuli-dev/value-objects` are declared as peer dependencies so consumers share a single instance across all `@chuli-dev/*` libraries that rely on them.

To send through Amazon SES, also install its SDK client (an optional peer dependency):

```bash
npm install @aws-sdk/client-sesv2
```

## 🚀 Quick Start

```ts
import { SESv2Client } from '@aws-sdk/client-sesv2';
import { SendEmailInput, type EmailSender } from '@chuli-dev/mailer';
import { AwsSesEmailSender } from '@chuli-dev/mailer/aws-ses';

const sender: EmailSender = new AwsSesEmailSender(new SESv2Client({ region: 'us-east-1' }));

await sender.send(
  SendEmailInput.fromPrimitives({
    from: 'no-reply@example.com',
    to: ['jane@example.com'],
    subject: 'Welcome',
    text: 'Thanks for signing up.',
    html: '<p>Thanks for signing up.</p>',
  }),
);
```

`AwsSesEmailSender` receives the `SESv2Client` already built, so region, credentials and retries are configured the usual AWS SDK way. The `from` address (or its domain) must be a verified identity in SES.

## ✉️ Send email input

| Field     | Type       | Required | Description                     |
| --------- | ---------- | -------- | ------------------------------- |
| `from`    | `string`   | Yes      | Sender address                  |
| `to`      | `string[]` | Yes      | Recipients. At least one        |
| `cc`      | `string[]` | No       | Carbon copy recipients          |
| `subject` | `string`   | Yes      | Subject line. Must not be empty |
| `text`    | `string`   | No       | Plain text body                 |
| `html`    | `string`   | No       | HTML body                       |

At least one of `text` and `html` is required. When both are present, the recipient's client picks which one to show.

`SendEmailInput.fromPrimitives` is the convenient entry point. The constructor takes the same shape built from value objects (`Email`, `Text`) through the `SendEmailInputProps` interface.

## 🔌 Custom senders

Implement `EmailSender` to add another provider or a test double:

```ts
import { type SendEmailInput, type EmailSender } from '@chuli-dev/mailer';

export class InMemoryEmailSender implements EmailSender {
  readonly sent: SendEmailInput[] = [];

  send(input: SendEmailInput): Promise<void> {
    this.sent.push(input);

    return Promise.resolve();
  }
}
```

## ⚠️ Errors

| Error                   | Extends                | When                                                                    |
| ----------------------- | ---------------------- | ----------------------------------------------------------------------- |
| `MissingRecipientError` | `ValidationError`      | `to` is empty                                                           |
| `MissingBodyError`      | `ValidationError`      | Neither `text` nor `html` was provided                                  |
| `EmailSendError`        | `ExternalServiceError` | The provider rejected or failed the send. The original error is `cause` |

Invalid addresses and an empty subject or body throw `InvalidValueError` from `@chuli-dev/value-objects` (addresses are its `Email` value object), which is also a `ValidationError`.

## 📝 Notes

- Addresses are plain (`jane@example.com`). Display names (`Jane <jane@example.com>`) and attachments are not supported.
- Address validation checks shape (`local@domain.tld`) and length (254 total, 64 for the local part); it is not a full RFC 5322 parser.

## 🔧 Requirements

- **Node.js** `>=20`
- **TypeScript** `>=5` (only if consuming the type declarations)

## 📄 License

MIT - see the [LICENSE](https://github.com/TomasAntunez/typescript-libs/blob/main/libs/mailer/LICENSE) file for details.

## 👤 Author

**chuli-dev** - [@TomasAntunez](https://github.com/TomasAntunez)
