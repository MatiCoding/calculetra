// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import type { AuthUser } from './auth/api/auth';
import { useAuth } from './auth/context/useAuth';
import { TEXTS } from './i18n/translate';
import type { PluralText } from './i18n/texts/types';
import { ProfileProvider } from './profile/context/ProfileProvider';
import { fakeDialog } from './test/fakeDialog';
import { fakeMatchMedia } from './test/fakeMatchMedia';
import { fakeProfile } from './test/fakeProfile';
import { fakeUser } from './test/fakeUser';
import { InEnglish } from './test/inEnglish';

vi.mock('./auth/context/useAuth', () => ({ useAuth: vi.fn() }));

// These would create the real Supabase client: replace them.
vi.mock('./profile/api/profile', () => ({
  getProfile: vi.fn(async () => fakeProfile({ nickname: 'mateo' })),
  updateProfile: vi.fn(),
  isNicknameAvailable: vi.fn(),
  NicknameTakenError: class NicknameTakenError extends Error {},
}));

vi.mock('./results/api/results', () => ({
  getAccountResult: vi.fn(async () => null),
  saveAccountResult: vi.fn(),
  getAccountHistory: vi.fn(async () => ({
    cifras: [{ dateKey: '2026-12-01', score: 7, details: { target: 500, best: 498, hintsUsed: 0 } }],
    letras: [],
  })),
}));

vi.mock('./results/api/ranking', () => ({
  getRanking: vi.fn(async () => []),
}));

// The texts that are only in Spanish: the ones that are written the same in English do not count.
function onlySpanish(): Set<string> {
  const formsOf = (text: string | PluralText) => (typeof text === 'string' ? [text] : Object.values(text));
  const english = new Set(Object.values(TEXTS.en).flatMap(formsOf));
  const spanish = new Set(Object.values(TEXTS.es).flatMap(formsOf).filter((form) => !english.has(form)));
  spanish.delete('Letras');   // It is also the name of the game, which is the same in English.
  return spanish;
}

// Everything the player can read or hear on the page: the texts and the names for screen readers.
function wordsOnPage(): string[] {
  const found: string[] = [document.title];
  for (const element of document.body.querySelectorAll('*')) {
    // The menu of languages writes the name of each one in its own language.
    if (element.closest('[lang]')) continue;
    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) found.push(node.textContent ?? '');
    }
    for (const name of ['aria-label', 'title', 'placeholder', 'alt']) {
      found.push(element.getAttribute(name) ?? '');
    }
  }
  // A single letter is a tile of a game.
  return found.map((text) => text.trim()).filter((text) => text.length > 1);
}

async function openInEnglish(path: string, user: AuthUser | null) {
  vi.mocked(useAuth).mockReturnValue({ user, loading: false } as ReturnType<typeof useAuth>);
  render(
    <InEnglish>
      <MemoryRouter initialEntries={[path]}>
        <ProfileProvider>
          <App />
        </ProfileProvider>
      </MemoryRouter>
    </InEnglish>,
  );
  // Lets the profile, the results and the ranking arrive.
  await act(async () => {});
}

function expectNoSpanish() {
  const spanish = onlySpanish();
  const words = wordsOnPage();
  expect(words.length).toBeGreaterThan(5);
  expect(words.filter((text) => spanish.has(text) || /[áéíóúñ¿¡]/i.test(text))).toEqual([]);
}

describe('App in English', () => {
  beforeAll(fakeDialog);

  beforeEach(() => {
    fakeMatchMedia(false);
    // The dictionary never arrives: the game can be read without it.
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  const PUBLIC_PAGES = ['/', '/cifras', '/letras', '/stats', '/login', '/signup', '/forgot-password', '/reset-password', '/privacy', '/nothing-here'];

  it.each(PUBLIC_PAGES)('has no Spanish texts on %s', async (path) => {
    await openInEnglish(path, null);
    expectNoSpanish();
  });

  it.each(['/', '/login', '/stats'])('has no Spanish texts on %s on a phone', async (path) => {
    fakeMatchMedia(true);
    await openInEnglish(path, null);
    expectNoSpanish();
  });

  const ACCOUNT_PAGES = ['/', '/stats', '/reset-password', '/account', '/account?tab=perfil', '/account?tab=contrasena', '/account?tab=correo', '/account?tab=eliminar'];

  it.each(ACCOUNT_PAGES)('has no Spanish texts on %s with an account', async (path) => {
    await openInEnglish(path, fakeUser());
    expectNoSpanish();
  });
});
