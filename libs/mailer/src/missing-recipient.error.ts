import { ValidationError } from '@chuli-dev/errors';

export class MissingRecipientError extends ValidationError {
  constructor() {
    super('Email must have at least one recipient in "to"');
  }
}
