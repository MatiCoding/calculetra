// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from './i18n/context/LanguageProvider';
import { ProfileProvider } from './profile/context/ProfileProvider';
import { fakeMatchMedia } from './test/fakeMatchMedia';
import App from './App';

// Nobody is logged in.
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

function openPage(path: string) {
  render(
    <LanguageProvider>
      <MemoryRouter initialEntries={[path]}>
        <ProfileProvider>
          <App />
        </ProfileProvider>
      </MemoryRouter>
    </LanguageProvider>,
  );
}

describe('App, changing the language', () => {
  beforeEach(() => {
    fakeMatchMedia(false);
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES');
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    document.documentElement.lang = '';
    vi.restoreAllMocks();
  });

  // The last one is the 404 page.
  it.each(['/', '/stats', '/forgot-password', '/privacy', '/login', '/signup', '/no-existe'])('can be done on %s', (path) => {
    openPage(path);

    fireEvent.click(screen.getByRole('button', { name: 'Idioma: Español' }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'English' }));

    expect(screen.getByRole('button', { name: 'Language: English' })).toBeTruthy();
    expect(document.documentElement.lang).toBe('en');
  });

  it('changes the texts of the page', () => {
    openPage('/');
    expect(screen.getByRole('link', { name: 'Privacidad' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Idioma: Español' }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'English' }));

    expect(screen.getByRole('link', { name: 'Privacy' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Privacidad' })).toBeNull();
  });
});
