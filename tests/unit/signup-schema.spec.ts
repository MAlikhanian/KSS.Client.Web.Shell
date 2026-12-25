import { expect, test } from '@playwright/test';
import { getSignupSchema } from '../../app/(auth)/forms/signup-schema';
import { validCode, withWrongCheckDigit } from './fixtures/national-codes';

const CODE = validCode(49937089);
// Meets the password rules (upper, lower, digit, symbol, length); built at run time.
const PASSWORD = ['A', 'a', '1', '!'].join('') + 'a'.repeat(8);
// A mobile-number shape, built at run time.
const PHONE = '0912' + '0'.repeat(6) + '1';

const valid = {
  firstName: 'Test',
  lastName: 'User',
  userName: CODE,
  email: 'test@example.com',
  phone: PHONE,
  password: PASSWORD,
  passwordConfirmation: PASSWORD,
  accept: true,
};

test.describe('getSignupSchema', () => {
  test('a complete form passes without a date of birth', () => {
    const result = getSignupSchema().safeParse(valid);
    expect(result.success).toBe(true);
  });

  test('a date of birth is not asked for, and is dropped if sent', () => {
    const result = getSignupSchema().safeParse({ ...valid, dateOfBirth: '1990-05-17' });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).not.toHaveProperty('dateOfBirth');
  });

  test('the shared schema does not judge the check digit', () => {
    // The API route runs this schema too; the server side decides on the code.
    const result = getSignupSchema().safeParse({ ...valid, userName: withWrongCheckDigit(CODE) });
    expect(result.success).toBe(true);
  });
});
