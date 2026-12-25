import { expect, test } from '@playwright/test';
import { translateAuthError } from '../../lib/auth-error-translator';
import apiErrorsEn from '../../i18n/api-errors/en.json';
import apiErrorsFa from '../../i18n/api-errors/fa.json';
import authEn from '../../i18n/auth/en.json';
import authFa from '../../i18n/auth/fa.json';

type Dict = Record<string, unknown>;

// A small stand-in for i18next's t(): looks keys up in the real JSON files.
function makeT(apiErrors: Dict, auth: Dict) {
  return (key: string, options?: Record<string, unknown>) => {
    const source = options?.ns === 'api-errors' ? apiErrors : auth;
    const value = key
      .split('.')
      .reduce<unknown>((node, part) => (node as Dict | undefined)?.[part], source);
    if (typeof value === 'string') return value;
    return (options?.defaultValue as string | undefined) ?? key;
  };
}

const languages = [
  { name: 'en', t: makeT(apiErrorsEn, authEn), apiErrors: apiErrorsEn as Dict },
  { name: 'fa', t: makeT(apiErrorsFa, authFa), apiErrors: apiErrorsFa as Dict },
];

for (const { name, t, apiErrors } of languages) {
  test.describe(`translateAuthError (${name})`, () => {
    test('both new sign-up codes have their own text', () => {
      for (const code of ['ALREADY_REGISTERED', 'SIGNUP_NEEDS_REVIEW']) {
        expect(typeof apiErrors[code]).toBe('string');
        expect(translateAuthError(code, t, 'signup')).toBe(apiErrors[code]);
      }
      expect(apiErrors.ALREADY_REGISTERED).not.toBe(apiErrors.SIGNUP_NEEDS_REVIEW);
    });

    test('on sign-up, a Person duplicate shows the neutral review text', () => {
      expect(translateAuthError('DUPLICATE_NATIONAL_ID', t, 'signup')).toBe(
        apiErrors.SIGNUP_NEEDS_REVIEW,
      );
    });

    test('elsewhere, the Person duplicate keeps its own text', () => {
      expect(translateAuthError('DUPLICATE_NATIONAL_ID', t, 'signin')).toBe(
        apiErrors.DUPLICATE_NATIONAL_ID,
      );
    });

    test('the neutral text does not say the code exists', () => {
      const text = String(apiErrors.SIGNUP_NEEDS_REVIEW);
      expect(text).not.toBe(apiErrors.DUPLICATE_NATIONAL_ID);
      if (name === 'en') expect(text.toLowerCase()).not.toMatch(/exist|already|repeat|duplicate/);
      if (name === 'fa') expect(text).not.toMatch(/تکراری|قبلاً|وجود دارد/);
    });

    test('unknown messages still fall back to the generic sign-up text', () => {
      expect(translateAuthError('SOMETHING_NEW', t, 'signup')).toBe(
        t('signup.errors.generic'),
      );
    });
  });
}
