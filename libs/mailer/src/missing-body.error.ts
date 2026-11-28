import { ValidationError } from '@chuli-dev/errors';

export class MissingBodyError extends ValidationError {
  constructor() {
    super('Email must have a text body, an html body, or both');
  }
}
