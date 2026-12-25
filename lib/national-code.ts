/**
 * Iranian national code check digit.
 *
 * A hint for the form only: it lets the user fix a typo before submitting.
 * The server decides whether a code is accepted, so this is deliberately not
 * part of the sign-up schema that the API route also runs.
 *
 * The code is 10 digits d0..d9. With s = sum of d[i] * (10 - i) for i = 0..8
 * and r = s mod 11, the check digit d9 must equal r when r < 2, else 11 - r.
 * A code made of one repeated digit passes that formula but is never issued.
 */
export function hasValidNationalCodeCheckDigit(code: string): boolean {
  if (!/^\d{10}$/.test(code)) return false;
  if (/^(\d)\1{9}$/.test(code)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number(code[i]) * (10 - i);
  }
  const remainder = sum % 11;
  const check = Number(code[9]);
  return remainder < 2 ? check === remainder : check === 11 - remainder;
}
