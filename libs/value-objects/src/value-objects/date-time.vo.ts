import { InvalidValueError } from '../errors/invalid-value.error.js';
import type { ValidateOptions } from '../interfaces/validate-options.js';

import type { Integer } from './integer.vo.js';
import { Text } from './text.vo.js';
import { ValueObject } from './value-object.vo.js';

export class DateTime extends ValueObject {
  // The only accepted format, the same one `toString` produces: `YYYY-MM-DDTHH:mm:ss.sssZ`
  private static readonly REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

  // `Date` is mutable, so it stays private: never exposed (only copies) and never mutated
  private readonly value: Date;

  // Takes ownership of the given `Date`: callers must pass an instance nobody else holds
  protected constructor(value: Date) {
    super();
    this.value = value;
  }

  static validateTimestamp(this: void, value: number, options: ValidateOptions = {}): Date {
    const parsed = new Date(value);

    // Rejects NaN, fractional and out-of-range (beyond ±8.64e15) values
    if (parsed.getTime() !== value) {
      throw new InvalidValueError(options.message ?? 'Value must be a valid timestamp', {
        metadata: { value },
      });
    }

    return parsed;
  }

  static validateString(this: void, value: string, options: ValidateOptions = {}): Date {
    const trimmed = Text.validate(value, options);

    if (DateTime.REGEX.test(trimmed)) {
      const parsed = new Date(trimmed);

      // The round trip rejects out-of-range fields (month 13, Feb 30, hour 24) that some engines roll over
      if (!Number.isNaN(parsed.getTime()) && parsed.toISOString() === trimmed) {
        return parsed;
      }
    }

    throw new InvalidValueError(
      options.message ?? 'Value must be a UTC date-time in the format YYYY-MM-DDTHH:mm:ss.sssZ',
      { metadata: { value } },
    );
  }

  static fromTimestamp(this: void, value: number, options: ValidateOptions = {}): DateTime {
    return new DateTime(DateTime.validateTimestamp(value, options));
  }

  static fromDate(this: void, value: Date, options: ValidateOptions = {}): DateTime {
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
      throw new InvalidValueError(options.message ?? 'Value must be a valid date', {
        metadata: { value },
      });
    }

    return new DateTime(new Date(value));
  }

  static fromString(this: void, value: string, options: ValidateOptions = {}): DateTime {
    return new DateTime(DateTime.validateString(value, options));
  }

  static create(this: void): DateTime {
    return new DateTime(new Date());
  }

  isEqualTo(other: DateTime): boolean {
    return this.value.getTime() === other.value.getTime();
  }

  isBefore(other: DateTime): boolean {
    return this.value.getTime() < other.value.getTime();
  }

  isAfter(other: DateTime): boolean {
    return this.value.getTime() > other.value.getTime();
  }

  getYear(): number {
    return this.value.getUTCFullYear();
  }

  // 1-12, unlike `Date`'s 0-11
  getMonth(): number {
    return this.value.getUTCMonth() + 1;
  }

  // Day of the month, 1-31
  getDay(): number {
    return this.value.getUTCDate();
  }

  getHours(): number {
    return this.value.getUTCHours();
  }

  getMinutes(): number {
    return this.value.getUTCMinutes();
  }

  getSeconds(): number {
    return this.value.getUTCSeconds();
  }

  getMilliseconds(): number {
    return this.value.getUTCMilliseconds();
  }

  // The `add*` methods return a new instance; negative amounts subtract

  addMilliseconds(amount: Integer): DateTime {
    return this.addDuration(amount, 1);
  }

  addSeconds(amount: Integer): DateTime {
    return this.addDuration(amount, 1_000);
  }

  addMinutes(amount: Integer): DateTime {
    return this.addDuration(amount, 60_000);
  }

  addHours(amount: Integer): DateTime {
    return this.addDuration(amount, 3_600_000);
  }

  addDays(amount: Integer): DateTime {
    return this.addDuration(amount, 86_400_000);
  }

  addWeeks(amount: Integer): DateTime {
    return this.addDuration(amount, 604_800_000);
  }

  private addDuration(amount: Integer, unitInMilliseconds: number): DateTime {
    const units = amount.toNumber();

    return new DateTime(
      DateTime.validateTimestamp(this.value.getTime() + units * unitInMilliseconds),
    );
  }

  toTimestamp(): number {
    return this.value.getTime();
  }

  toDate(): Date {
    return new Date(this.value);
  }

  override toString(): string {
    return this.value.toISOString();
  }
}
