import { describe, expect, it } from 'vitest';
import { rollingMean } from './series';

describe('rollingMean', () => {
  it('lisse sur la fenêtre demandée', () => {
    expect(rollingMean([1, 2, 3, 4], 2)).toEqual([1, 1.5, 2.5, 3.5]);
  });
});
