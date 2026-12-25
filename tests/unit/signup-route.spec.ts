import { expect, test } from '@playwright/test';
import { NextRequest } from 'next/server';
import { POST } from '../../app/api/auth/signup/route';
import { validCode, withWrongCheckDigit } from './fixtures/national-codes';

const CODE = validCode(49937089);
// Meets the password rules (upper, lower, digit, symbol, length); built at run time.
const PASSWORD = ['A', 'a', '1', '!'].join('') + 'a'.repeat(8);
// A mobile-number shape, built at run time.
const PHONE = '0912' + '0'.repeat(6) + '1';

// The route calls Auth through fetch. Replace fetch so nothing leaves the
// process, and record what the route would have sent.
const AUTH_BASE = 'http://auth.test.invalid';

const body = {
  firstName: 'Test',
  lastName: 'User',
  userName: CODE,
  email: 'test@example.com',
  phone: PHONE,
  password: PASSWORD,
  passwordConfirmation: PASSWORD,
  accept: true,
};

function request(payload: unknown, extraHeaders: Record<string, string> = {}) {
  return new NextRequest('http://shell.test.invalid/api/auth/signup', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      host: 'shell.test.invalid',
      'x-captcha-payload': 'captcha-token',
      ...extraHeaders,
    },
    body: JSON.stringify(payload),
  });
}

test.describe('POST /api/auth/signup', () => {
  const realFetch = globalThis.fetch;
  let calls: { url: string; init: RequestInit }[] = [];
  let reply: { status: number; body: string } = { status: 200, body: '{}' };

  test.beforeEach(() => {
    process.env.AUTH_API_BASE_URL = AUTH_BASE;
    calls = [];
    reply = { status: 200, body: '{}' };
    globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
      calls.push({ url: String(url), init: init ?? {} });
      return new Response(reply.body, { status: reply.status });
    }) as typeof fetch;
  });

  test.afterEach(() => {
    globalThis.fetch = realFetch;
  });

  const sentHeaders = () => new Headers(calls[0].init.headers as HeadersInit);

  const expectedRegisterBody = {
    username: CODE,
    email: 'test@example.com',
    password: PASSWORD,
    firstName: 'Test',
    lastName: 'User',
    phone: PHONE,
  };

  test('sends the sign-up to Auth Register with no date of birth', async () => {
    const response = await POST(request(body));
    expect(response.status).toBe(200);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(`${AUTH_BASE}/Api/User/Register`);
    expect(JSON.parse(String(calls[0].init.body))).toEqual(expectedRegisterBody);
  });

  test('does not forward a date of birth that a client still sends', async () => {
    const response = await POST(request({ ...body, dateOfBirth: '1990-05-17' }));
    expect(response.status).toBe(200);
    expect(JSON.parse(String(calls[0].init.body))).toEqual(expectedRegisterBody);
  });

  test('refuses an invalid form and never calls Auth', async () => {
    const response = await POST(request({ ...body, userName: '' }));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ message: 'VALIDATION_ERROR' });
    expect(calls).toHaveLength(0);
  });

  test('does not judge the check digit: Auth and Person decide', async () => {
    const response = await POST(request({ ...body, userName: withWrongCheckDigit(CODE) }));
    expect(response.status).toBe(200);
    expect(calls).toHaveLength(1);
  });

  test('sends the last X-Forwarded-For entry to Auth as X-Client-Ip', async () => {
    // The first entry is what the client claimed; the last is what the ingress saw.
    await POST(request(body, { 'x-forwarded-for': '1.2.3.4, 203.0.113.7' }));
    expect(sentHeaders().get('x-client-ip')).toBe('203.0.113.7');
  });

  test('never forwards an inbound X-Client-Ip', async () => {
    await POST(request(body, { 'x-client-ip': '1.2.3.4' }));
    expect(sentHeaders().get('x-client-ip')).toBeNull();
  });

  for (const code of ['ALREADY_REGISTERED', 'SIGNUP_NEEDS_REVIEW']) {
    test(`relays ${code} from Auth with its status`, async () => {
      reply = { status: 409, body: JSON.stringify({ message: code }) };
      const response = await POST(request(body));
      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ message: code });
    });
  }
});
