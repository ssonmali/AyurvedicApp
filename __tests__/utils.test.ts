import {backoffDelay, withTimeout} from '@core/utils/async';
import {isPast, monthKey, overlaps} from '@core/utils/date';
import {AppError} from '@core/errors/AppError';

describe('backoffDelay', () => {
  const random = () => 0.5; // deterministic jitter

  it('grows exponentially with the attempt number', () => {
    expect(backoffDelay({attempt: 0, random})).toBeLessThan(backoffDelay({attempt: 3, random}));
  });

  it('never exceeds the cap', () => {
    expect(backoffDelay({attempt: 20, maxMs: 5_000, random})).toBeLessThanOrEqual(5_000);
  });
});

describe('overlaps', () => {
  const at = (hour: number) => `2026-06-01T${String(hour).padStart(2, '0')}:00:00.000Z`;

  it('detects a partial overlap', () => {
    expect(overlaps(at(10), at(11), at(10), at(12))).toBe(true);
  });

  it('treats touching intervals as non-overlapping', () => {
    expect(overlaps(at(10), at(11), at(11), at(12))).toBe(false);
  });

  it('detects containment', () => {
    expect(overlaps(at(10), at(14), at(11), at(12))).toBe(true);
  });
});

describe('date helpers', () => {
  it('extracts a YYYY-MM month key', () => {
    expect(monthKey('2026-03-04T10:00:00.000Z')).toBe('2026-03');
  });

  it('detects a past instant against an injected clock', () => {
    const now = new Date('2026-06-01T00:00:00.000Z').getTime();
    expect(isPast('2026-05-31T23:00:00.000Z', now)).toBe(true);
    expect(isPast('2026-06-02T00:00:00.000Z', now)).toBe(false);
  });
});

describe('withTimeout', () => {
  it('resolves when the promise settles in time', async () => {
    await expect(withTimeout(Promise.resolve('ok'), 1_000)).resolves.toBe('ok');
  });

  it('rejects with a timeout AppError when it does not', async () => {
    jest.useFakeTimers();
    const pending = withTimeout(new Promise(() => undefined), 100, 'slow call');
    const assertion = expect(pending).rejects.toBeInstanceOf(AppError);
    jest.advanceTimersByTime(200);
    await assertion;
  });
});
