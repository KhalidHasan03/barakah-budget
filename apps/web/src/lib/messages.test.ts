import { expect, test } from 'vitest';
import { describeFailure } from './messages';

const fail = (status: number, extra: object = {}) => ({
  ok: false as const,
  status,
  message: 'Server said no',
  ...extra,
});

test('network failures explain what to do, offline first', () => {
  expect(describeFailure(fail(0), { offline: true })).toBe(
    'You appear to be offline. Check your connection and try again.',
  );
  expect(describeFailure(fail(0))).toBe(
    'We couldn’t reach the Barakah Budget server. It may be restarting; please try again in a moment.',
  );
});

test('rate limits, field errors and server errors get friendly text', () => {
  expect(describeFailure(fail(429))).toBe('Too many attempts. Please wait a minute and try again.');
  expect(describeFailure(fail(400, { errors: { email: ['bad'] } }))).toBe(
    'Please fix the highlighted fields.',
  );
  expect(describeFailure(fail(502))).toBe('Something went wrong on our side. Please try again.');
});

test('other API messages pass through', () => {
  expect(describeFailure(fail(401))).toBe('Server said no');
});
