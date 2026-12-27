import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BIRDS, BIRD_ORDER } from '../src/data/birds';
import { MATERIAL_IDS } from '../src/data/types';
import { de, en } from '../src/i18n/strings';
import { memoryStorage, setStorage, throwingStorage } from './helpers';

async function freshI18n() {
  vi.resetModules();
  return import('../src/i18n/i18n');
}

beforeEach(() => setStorage(memoryStorage()));
afterEach(() => setStorage(undefined));

describe('word lists', () => {
  it('de has every en key and no empty strings', () => {
    expect(Object.keys(de).sort()).toEqual(Object.keys(en).sort());
    for (const v of [...Object.values(en), ...Object.values(de)]) expect(v.trim()).not.toBe('');
  });

  it('every material has a name and every wrong item has a message', () => {
    const keys = Object.keys(en);
    for (const m of MATERIAL_IDS) expect(keys).toContain(`material.${m}`);
    for (const id of BIRD_ORDER) for (const w of BIRDS[id].wrongItems) expect(keys).toContain(`wrong.${w}`);
  });

  it('keeps text short: at most 6 words except facts', () => {
    for (const [k, v] of [...Object.entries(en), ...Object.entries(de)]) {
      if (k.startsWith('fact.')) continue;
      expect(v.split(/\s+/).length, `${k}: "${v}"`).toBeLessThanOrEqual(6);
    }
  });

  it('has the fixed pine cone copy', () => {
    expect(en['wrong.pine_cone']).toBe('Too bumpy for a nest!');
    expect(de['wrong.pine_cone']).toBe('Zu holprig fürs Nest!');
  });
});

describe('language', () => {
  it('detects German and falls back to English', async () => {
    const { detectLang } = await freshI18n();
    expect(detectLang('de-DE')).toBe('de');
    expect(detectLang('de')).toBe('de');
    expect(detectLang('en-US')).toBe('en');
    expect(detectLang('fr-FR')).toBe('en');
    expect(detectLang(undefined)).toBe('en');
  });

  it('setLang switches t() and notifies listeners once', async () => {
    const i = await freshI18n();
    i.initLang('en-US');
    expect(i.t('title.play')).toBe('Play');
    const cb = vi.fn();
    const off = i.onLangChange(cb);
    i.setLang('de');
    expect(i.t('title.play')).toBe('Spielen');
    expect(cb).toHaveBeenCalledTimes(1);
    expect(cb).toHaveBeenCalledWith('de');
    off();
    i.setLang('en');
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it('setLang to the current language does not notify', async () => {
    const i = await freshI18n();
    i.initLang('en');
    const cb = vi.fn();
    i.onLangChange(cb);
    i.setLang('en');
    expect(cb).not.toHaveBeenCalled();
  });

  it('initLang prefers the stored choice', async () => {
    setStorage(memoryStorage({ 'nest.lang': 'de' }));
    const i = await freshI18n();
    expect(i.initLang('en-US')).toBe('de');
    expect(i.getLang()).toBe('de');
  });

  it('setLang remembers the choice', async () => {
    const i = await freshI18n();
    i.initLang('en');
    i.setLang('de');
    expect(localStorage.getItem('nest.lang')).toBe('de');
  });

  it('still switches language when storage is blocked', async () => {
    setStorage(throwingStorage());
    const i = await freshI18n();
    expect(i.initLang('en-US')).toBe('en');
    expect(() => i.setLang('de')).not.toThrow();
    expect(i.t('title.play')).toBe('Spielen');
  });
});
