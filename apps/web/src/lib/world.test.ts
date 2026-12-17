import { describe, expect, it } from 'vitest';
import { flagEmoji, WORLD_FEATURES } from './world';

describe('world', () => {
  it('associe un ISO3 à la France', () => {
    expect(WORLD_FEATURES.some((f) => f.properties.iso3 === 'FRA')).toBe(true);
  });
  it('exclut l’Antarctique', () => {
    expect(WORLD_FEATURES.some((f) => f.properties.name === 'Antarctica')).toBe(false);
  });
  it('construit un drapeau', () => {
    expect(flagEmoji('FRA')).toBe('🇫🇷');
    expect(flagEmoji('???')).toBe('');
  });
});
