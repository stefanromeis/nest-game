import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bindDocumentLang } from '../src/i18n/document';
import { setLang } from '../src/i18n/i18n';
import { memoryStorage, setStorage } from './helpers';

beforeEach(() => setStorage(memoryStorage()));
afterEach(() => setStorage(undefined));

describe('bindDocumentLang', () => {
  it('keeps the tab title and page language in step with the game language', () => {
    setLang('en');
    const doc = { title: 'Nest game', documentElement: { lang: 'en' } };
    const stop = bindDocumentLang(doc);
    expect(doc.title).toBe('Nest Builder');
    setLang('de');
    expect(doc.title).toBe('Nestbauer');
    expect(doc.documentElement.lang).toBe('de');
    stop();
    setLang('en');
    expect(doc.title).toBe('Nestbauer');
  });
});
