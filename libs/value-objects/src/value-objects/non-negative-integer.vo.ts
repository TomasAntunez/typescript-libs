import { InvalidValueError } from '../errors/invalid-value.error.js';
import type { ValidateOptions } from '../interfaces/validate-options.js';

import { Integer } from './integer.vo.js';

export class NonNegativeInteger extends Integer {
  static override validate(this: void, value: number, options: ValidateOptions = {}): void {
    super.validate(value, options);

    if (value < 0) {
      throw new InvalidValueError(options.message ?? 'Value must be a non-negative integer', {
        metadata: { value },
      });
    }
  }

  static override validateString(this: void, value: string, options: ValidateOptions = {}): number {
    const parsed = super.validateString(value, options);

    if (parsed < 0) {
      throw new InvalidValueError(
        options.message ?? 'Value must be a non-negative integer string',
        {
          metadata: { value },
        },
      );
    }

    return parsed;
  }

  static override fromNumber(
    this: void,
    value: number,
    options: ValidateOptions = {},
  ): NonNegativeInteger {
    NonNegativeInteger.validate(value, options);
    return new NonNegativeInteger(value);
  }

  static override fromString(
    this: void,
    value: string,
    options: ValidateOptions = {},
  ): NonNegativeInteger {
    return new NonNegativeInteger(NonNegativeInteger.validateString(value, options));
  }
}
