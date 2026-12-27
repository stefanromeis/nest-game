import { afterEach, describe, expect, it } from 'vitest';
import { safeGet, safeSet } from '../src/storage';
import { memoryStorage, setStorage, throwingStorage } from './helpers';

afterEach(() => setStorage(undefined));

describe('safe storage', () => {
  it('reads and writes through localStorage', () => {
    setStorage(memoryStorage());
    safeSet('a', '1');
    expect(safeGet('a')).toBe('1');
  });

  it('returns null and never throws when storage is blocked', () => {
    setStorage(throwingStorage());
    expect(safeGet('a')).toBeNull();
    expect(() => safeSet('a', '1')).not.toThrow();
  });

  it('works when localStorage does not exist', () => {
    setStorage(undefined);
    expect(safeGet('a')).toBeNull();
    expect(() => safeSet('a', '1')).not.toThrow();
  });
});
