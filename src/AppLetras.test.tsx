// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { getDailyLetters } from './domain/letras/challengeLetras';
import { LanguageProvider } from './i18n/context/LanguageProvider';
import { ProfileProvider } from './profile/context/ProfileProvider';
import { readLocalResult } from './results/localResult';
import { fakeDialog } from './test/fakeDialog';
import { fakeMatchMedia } from './test/fakeMatchMedia';

// Nobody is logged in, so the results are saved on this device.
vi.mock('./auth/context/useAuth', () => ({
  useAuth: () => ({ user: null, loading: false, logOut: vi.fn() }),
}));

// These would create the real Supabase client: replace them.
vi.mock('./profile/api/profile', () => ({
  getProfile: vi.fn(() => new Promise(() => {})),
  updateProfile: vi.fn(),
  isNicknameAvailable: vi.fn(),
  NicknameTakenError: class NicknameTakenError extends Error {},
}));

vi.mock('./results/api/results', () => ({
  getAccountResult: vi.fn().mockResolvedValue(null),
  saveAccountResult: vi.fn(),
}));

vi.mock('./results/api/ranking', () => ({
  getRanking: vi.fn().mockResolvedValue([]),
}));

const TODAY = new Date('2026-12-29T12:00:00Z');
const DATE_KEY = '2026-12-29';
const SPANISH = getDailyLetters(TODAY, 'es');
const ENGLISH = getDailyLetters(TODAY, 'en');

const CHIP = 'Practice game · it does not count';
const WHY = 'Letras only counts in Spanish. In the other languages it is for practice, so it is not saved.';

// Each language downloads its own dictionary. The only word of each one is made with its first three letters.
const fakeFetch = vi.fn(async (url: string) => {
  const letters = url === '/letras/words-en.txt' ? ENGLISH : SPANISH;
  return new Response(`${letters.slice(0, 3).join('')}\n`);
});

function openLetras(browserLanguage: string) {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(browserLanguage);
  render(
    <LanguageProvider>
      <MemoryRouter initialEntries={['/letras']}>
        <ProfileProvider>
          <App />
        </ProfileProvider>
      </MemoryRouter>
    </LanguageProvider>,
  );
}

// The letters of the keys, in order.
function keys(list: 'Letras' | 'Letters') {
  return within(screen.getByRole('list', { name: list })).getAllByRole('button');
}

function lettersOnScreen(list: 'Letras' | 'Letters'): Array<string> {
  return keys(list).map((key) => key.textContent ?? '');
}

// Sends the word made with the first three letters, and waits for the result.
async function playWord(list: 'Letras' | 'Letters', send: string, result: string): Promise<HTMLElement> {
  [0, 1, 2].forEach((index) => fireEvent.click(keys(list)[index]));
  const button = screen.getByRole('button', { name: send }) as HTMLButtonElement;
  await waitFor(() => expect(button.disabled).toBe(false));
  fireEvent.click(button);
  return screen.findByRole('region', { name: result });
}

describe('Letras in each language', () => {
  beforeAll(fakeDialog);

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(TODAY);
    fakeMatchMedia(true);   // Also reduced motion: the letters do not spin.
    vi.stubGlobal('fetch', fakeFetch);
    fakeFetch.mockClear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    document.documentElement.lang = '';
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('uses the English letters and the English dictionary in English', async () => {
    openLetras('en-GB');

    expect(lettersOnScreen('Letters')).toEqual(ENGLISH);
    await waitFor(() => expect(screen.queryByText('Loading dictionary...')).toBeNull());
    expect(fakeFetch.mock.calls.map(([url]) => url)).toEqual(['/letras/words-en.txt']);
  });

  it('spins only English letters in English, without the Ñ', () => {
    fakeMatchMedia(false);
    openLetras('en-GB');

    expect(lettersOnScreen('Letters').join('')).toMatch(/^[A-Z]{100,}$/);
  });

  it('is only practice in English: it says so and nothing is saved', async () => {
    openLetras('en-GB');
    expect(screen.getByText(CHIP)).toBeTruthy();

    const result = await playWord('Letters', 'Send', 'Result');

    expect(within(result).getByText('Practice')).toBeTruthy();
    expect(within(result).getByText('3').dataset.practice).toBe('true');
    expect(within(result).getByText(WHY)).toBeTruthy();
    expect(within(result).queryByRole('link', { name: 'See the ranking' })).toBeNull();
    expect(readLocalResult('letras', DATE_KEY)).toBeNull();
  });

  it('is still practice when the player plays again in English', async () => {
    openLetras('en-GB');
    const result = await playWord('Letters', 'Send', 'Result');

    fireEvent.click(within(result).getByRole('button', { name: 'Play again' }));

    expect(screen.getByText(CHIP)).toBeTruthy();
    expect(lettersOnScreen('Letters')).toEqual(ENGLISH);
  });

  it('counts in Spanish, with the Spanish letters', async () => {
    openLetras('es-ES');
    expect(lettersOnScreen('Letras')).toEqual(SPANISH);

    const result = await playWord('Letras', 'Enviar', 'Resultado');

    expect(within(result).getByText('¡Vale!')).toBeTruthy();
    expect(within(result).getByRole('link', { name: 'Ver el ranking' })).toBeTruthy();
    expect(readLocalResult('letras', DATE_KEY)?.score).toBe(3);
    expect(fakeFetch.mock.calls.map(([url]) => url)).toEqual(['/letras/words-es.txt']);
  });

  it('opens another game when the language changes', async () => {
    openLetras('en-GB');
    fireEvent.click(keys('Letters')[0]);
    expect(within(screen.getByRole('status', { name: 'Your word' })).getByText(ENGLISH[0])).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Language: English' }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Español' }));

    expect(lettersOnScreen('Letras')).toEqual(SPANISH);
    expect(screen.queryByText('Partida de práctica · no cuenta')).toBeNull();
    // The board is empty again.
    expect(screen.getAllByTestId('slot').every((slot) => slot.textContent === '')).toBe(true);
    await waitFor(() => expect(fakeFetch.mock.calls.map(([url]) => url)).toEqual(['/letras/words-en.txt', '/letras/words-es.txt']));
  });

  it('shows the saved result of Spanish again after playing in English', async () => {
    openLetras('es-ES');
    await playWord('Letras', 'Enviar', 'Resultado');

    fireEvent.click(screen.getByRole('button', { name: 'Idioma: Español' }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'English' }));
    expect(lettersOnScreen('Letters')).toEqual(ENGLISH);
    await playWord('Letters', 'Send', 'Result');

    fireEvent.click(screen.getByRole('button', { name: 'Language: English' }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Español' }));

    expect(screen.getByText('Letras de hoy completadas')).toBeTruthy();
    expect(readLocalResult('letras', DATE_KEY)?.details).toEqual({ word: SPANISH.slice(0, 3).join(''), isValid: true, hintsUsed: 0 });
  });
});
