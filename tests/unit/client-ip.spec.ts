import { expect, test } from '@playwright/test';
import { clientIpFromForwardedFor } from '../../lib/client-ip';

test.describe('clientIpFromForwardedFor', () => {
  test('takes the last entry, which the ingress added', () => {
    expect(clientIpFromForwardedFor('203.0.113.7')).toBe('203.0.113.7');
    expect(clientIpFromForwardedFor('1.2.3.4, 203.0.113.7')).toBe('203.0.113.7');
    expect(clientIpFromForwardedFor('1.2.3.4,203.0.113.7 ')).toBe('203.0.113.7');
    expect(clientIpFromForwardedFor('2001:db8::1')).toBe('2001:db8::1');
  });

  test('returns nothing when there is no usable address', () => {
    expect(clientIpFromForwardedFor(null)).toBeUndefined();
    expect(clientIpFromForwardedFor('')).toBeUndefined();
    expect(clientIpFromForwardedFor(' , ')).toBeUndefined();
    expect(clientIpFromForwardedFor('unknown')).toBeUndefined();
    expect(clientIpFromForwardedFor('1.2.3.4, evil.example')).toBeUndefined();
    expect(clientIpFromForwardedFor('1.2.3.4, 203.0.113.7:443x')).toBeUndefined();
  });
});
