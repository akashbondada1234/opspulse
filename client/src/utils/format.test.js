import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatDateTime,
  formatRelativeTime,
  pluralize,
  toDateTimeInputValue,
  truncate,
} from './format';

describe('format helpers', () => {
  it('formats valid dates and handles empty or invalid input', () => {
    expect(formatDate('2026-12-10T12:00:00.000Z')).toMatch(/2026/);
    expect(formatDate(null)).toBe('—');
    expect(formatDate('not-a-date')).toBe('—');
    expect(formatDateTime(undefined)).toBe('—');
  });

  it('produces relative time text', () => {
    expect(formatRelativeTime(new Date().toISOString())).toBe('now');
    expect(formatRelativeTime(null)).toBe('—');
  });

  it('truncates long text and keeps short text intact', () => {
    expect(truncate('short', 10)).toBe('short');
    expect(truncate('a'.repeat(20), 10)).toBe(`${'a'.repeat(10)}…`);
    expect(truncate('')).toBe('');
  });

  it('pluralizes labels', () => {
    expect(pluralize(1, 'incident')).toBe('1 incident');
    expect(pluralize(3, 'incident')).toBe('3 incidents');
    expect(pluralize(0, 'entry', 'entries')).toBe('0 entries');
  });

  it('formats a date for a datetime-local input', () => {
    const value = toDateTimeInputValue('2026-12-10T15:45:00');
    expect(value).toBe('2026-12-10T15:45');
    expect(toDateTimeInputValue('invalid')).toBe('');
  });
});
