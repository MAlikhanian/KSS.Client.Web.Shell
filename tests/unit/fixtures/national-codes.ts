// Synthetic national codes for tests, built at run time so the source holds
// no 10-digit code. Written independently of lib/national-code.ts: the
// tests compare the two, so a shared mistake would have to be made twice.

const WEIGHTS = [10, 9, 8, 7, 6, 5, 4, 3, 2];

/** 9-digit body from a number, zero-padded on the left. */
function body(seed: number): string {
  return String(seed).padStart(9, '0');
}

/** Remainder of the weighted digit sum, mod 11. */
export function remainderOf(nineDigits: string): number {
  return WEIGHTS.reduce((sum, w, i) => sum + w * Number(nineDigits[i]), 0) % 11;
}

/** A code with the correct check digit for the given body seed. */
export function validCode(seed: number): string {
  const b = body(seed);
  const r = remainderOf(b);
  return b + String(r < 2 ? r : 11 - r);
}

/**
 * The same code with a different last digit. The check digit is unique for a
 * body, so any other digit makes the code invalid.
 */
export function withWrongCheckDigit(code: string): string {
  const last = Number(code[code.length - 1]);
  return code.slice(0, -1) + String((last + 1) % 10);
}

/** First seed at or after `from` whose remainder is `wanted`. */
export function seedWithRemainder(wanted: number, from = 100000000): number {
  for (let s = from; s < from + 1000; s++) {
    if (remainderOf(body(s)) === wanted) return s;
  }
  throw new Error(`no seed with remainder ${wanted}`);
}

/** ASCII digits to Persian digits. */
export function toPersianDigits(s: string): string {
  // U+06F0 is Extended Arabic-Indic digit zero, as typed on a Persian keyboard.
  return s.replace(/\d/g, (d) => String.fromCharCode(0x06f0 + Number(d)));
}
