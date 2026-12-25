/**
 * The client address for per-IP rate limiting, from X-Forwarded-For.
 *
 * A client can send its own X-Forwarded-For, and a proxy that forwards adds
 * the address it saw at the END of the list. So only the LAST entry was
 * written by our ingress; anything before it may be forged and is ignored.
 * Returns undefined when there is no usable value, so the caller sends no
 * header rather than a wrong one.
 */
export function clientIpFromForwardedFor(header: string | null | undefined): string | undefined {
  if (!header) return undefined;
  const last = header.split(',').map((part) => part.trim()).filter(Boolean).pop();
  if (!last) return undefined;
  // An IPv4 or IPv6 address only (no port, no host name).
  return /^[0-9A-Fa-f:.]{2,45}$/.test(last) && /[.:]/.test(last) ? last : undefined;
}
