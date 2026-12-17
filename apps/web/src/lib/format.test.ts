import { describe, expect, it } from 'vitest';
import { formatDate, formatNumber } from './format';

describe('format', () => {
  it('sépare les milliers', () => {
    expect(formatNumber(1234567).replace(/\s/g, ' ')).toBe('1 234 567');
  });
  it('formate une date ISO en français', () => {
    expect(formatDate('2023-03-09')).toMatch(/9 mars 2023/);
  });
});
