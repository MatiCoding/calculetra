import { describe, expect, it, vi } from 'vitest';
import { LANGUAGES } from '../../i18n/languages';
import { dictionaryUrl, isInDictionary, loadDictionary, parseDictionary } from './dictionaryLetras';

describe('parseDictionary', () => {
  it('reads one word per line', () => {
    expect(parseDictionary('CASA\nPERRO\nNIÑO\n')).toEqual(new Set(['CASA', 'PERRO', 'NIÑO']));
  });

  it('ignores empty lines', () => {
    expect(parseDictionary('\nCASA\n\n\nPERRO\n').size).toBe(2);
  });

  it('works with Windows line endings', () => {
    expect(parseDictionary('CASA\r\nPERRO\r\n')).toEqual(new Set(['CASA', 'PERRO']));
  });

  it('gives an empty dictionary for an empty file', () => {
    expect(parseDictionary('').size).toBe(0);
  });
});

describe('isInDictionary', () => {
  const dictionary = new Set(['CHAPELA', 'ALOPECIA']);

  it('accepts a word in the dictionary', () => {
    expect(isInDictionary('ALOPECIA', dictionary)).toBe(true);
  });

  it('rejects a word that is not in the dictionary', () => {
    expect(isInDictionary('PALOHCIEA', dictionary)).toBe(false);
  });
});

describe('dictionaryUrl', () => {
  it('gives each language its own word list', () => {
    const urls = LANGUAGES.map(({ code }) => dictionaryUrl(code));

    expect(urls).toContain('/letras/words-es.txt');
    expect(urls).toContain('/letras/words-en.txt');
    expect(new Set(urls).size).toBe(LANGUAGES.length);
  });
});

describe('loadDictionary', () => {
  it('downloads the word list of the language and reads it', async () => {
    const fakeFetch = vi.fn(async () => new Response('PLANT\nPLANET\n'));

    const dictionary = await loadDictionary('en', fakeFetch);

    expect(fakeFetch).toHaveBeenCalledWith('/letras/words-en.txt');
    expect(dictionary).toEqual(new Set(['PLANT', 'PLANET']));
  });

  it('downloads the Spanish one when no language is given', async () => {
    const fakeFetch = vi.fn(async () => new Response('CHAPELA\n'));

    await loadDictionary(undefined, fakeFetch);

    expect(fakeFetch).toHaveBeenCalledWith('/letras/words-es.txt');
  });

  it('fails when the word list cannot be downloaded', async () => {
    const fakeFetch = vi.fn(async () => new Response('Not found', { status: 404 }));

    await expect(loadDictionary('es', fakeFetch)).rejects.toThrow('404');
  });
});
