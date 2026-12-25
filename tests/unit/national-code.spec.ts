import { expect, test } from '@playwright/test';
import { hasValidNationalCodeCheckDigit } from '../../lib/national-code';
import {
  remainderOf,
  seedWithRemainder,
  toPersianDigits,
  validCode,
  withWrongCheckDigit,
} from './fixtures/national-codes';

// Codes are built at run time (see fixtures/national-codes.ts).
const highRemainder = [validCode(49937089), validCode(8457594)];
const remainderZero = validCode(seedWithRemainder(0));
const remainderOne = validCode(seedWithRemainder(1));

test.describe('hasValidNationalCodeCheckDigit', () => {
  test('accepts codes whose check digit matches', () => {
    // The fixtures really cover every branch.
    for (const code of highRemainder) expect(remainderOf(code.slice(0, 9))).toBeGreaterThanOrEqual(2);
    expect(remainderOf(remainderZero.slice(0, 9))).toBe(0);
    expect(remainderOf(remainderOne.slice(0, 9))).toBe(1);
    for (const code of [...highRemainder, remainderZero, remainderOne]) {
      expect(code).toMatch(/^\d{10}$/);
      expect(withWrongCheckDigit(code)).not.toBe(code);
    }

    // remainder >= 2: check digit is 11 - remainder
    for (const code of highRemainder) expect(hasValidNationalCodeCheckDigit(code)).toBe(true);
    // remainder < 2: check digit equals the remainder
    expect(hasValidNationalCodeCheckDigit(remainderZero)).toBe(true);
    expect(hasValidNationalCodeCheckDigit(remainderOne)).toBe(true);
  });

  test('refuses a code with a wrong check digit', () => {
    for (const code of [...highRemainder, remainderZero, remainderOne]) {
      expect(hasValidNationalCodeCheckDigit(withWrongCheckDigit(code))).toBe(false);
    }
  });

  test('refuses codes made of one repeated digit', () => {
    // These satisfy the formula but are never issued.
    for (let d = 0; d <= 9; d++) {
      const digit = String(d);
      expect(hasValidNationalCodeCheckDigit(digit.repeat(10))).toBe(false);
    }
  });

  test('refuses anything that is not exactly 10 ASCII digits', () => {
    const code = highRemainder[0];
    expect(hasValidNationalCodeCheckDigit('')).toBe(false);
    expect(hasValidNationalCodeCheckDigit(code.slice(1))).toBe(false); // 9 digits
    expect(hasValidNationalCodeCheckDigit(code.slice(2))).toBe(false); // 8 digits
    expect(hasValidNationalCodeCheckDigit(code + '0')).toBe(false); // 11 digits
    expect(hasValidNationalCodeCheckDigit(code.slice(0, 8) + 'a' + code[9])).toBe(false);
    expect(hasValidNationalCodeCheckDigit(toPersianDigits(code))).toBe(false);
  });
});
