import { InvalidValueError } from '../errors/invalid-value.error.js';
import type { ValidateOptions } from '../interfaces/validate-options.js';

import { Primitive } from './primitive.vo.js';
import { Text } from './text.vo.js';

export abstract class EnumValue<TValue extends string> extends Primitive<TValue> {
  declare static readonly VALUES: readonly string[];

  static validate<TValue extends string>(
    this: { readonly VALUES: readonly TValue[] },
    value: string,
    options: ValidateOptions = {},
  ): TValue {
    const trimmed = Text.validate(value, options);
    const match = this.VALUES.find((item) => item === trimmed);

    if (match === undefined) {
      throw new InvalidValueError(
        options.message ?? `Value must be one of: ${this.VALUES.join(', ')}`,
        { metadata: { value } },
      );
    }

    return match;
  }

  static isValid(this: { readonly VALUES: readonly string[] }, value: string): boolean {
    return this.VALUES.includes(value);
  }

  override toString(): TValue {
    return this.value;
  }
}
