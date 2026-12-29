// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { AuthUser } from './auth/api/auth';
import { fakeMatchMedia } from './test/fakeMatchMedia';
import { fakeDialog } from './test/fakeDialog';
import { fakeUser } from './test/fakeUser';

// The game is wrapped in AuthProvider, which would create the real Supabase
// client. CI has no .env, so we replace the auth module with a fake one.
vi.mock('./auth/api/auth', () => ({
  getCurrentUser: vi.fn().mockResolvedValue(null),
  onAuthChange: vi.fn(() => () => {}),
  signUp: vi.fn(),
  logIn: vi.fn(),
  logOut: vi.fn(),
  resetPassword: vi.fn(),
  updatePassword: vi.fn(),
  changeEmail: vi.fn(),
  deleteAccount: vi.fn(),
  logInWithProvider: vi.fn(),
}));

// The account page loads the profile, which would also create the real
// Supabase client. Replace the profile API too.
vi.mock('./profile/api/profile', () => ({
  getProfile: vi.fn(() => new Promise(() => {})),
  updateProfile: vi.fn(),
  isNicknameAvailable: vi.fn(),
  NicknameTakenError: class NicknameTakenError extends Error {},
}));

// The results (saving them, uploading them when a session starts) would also create
// the real Supabase client. Replace their API too: nobody has played today.
vi.mock('./results/api/results', () => ({
  getAccountResult: vi.fn().mockResolvedValue(null),
  saveAccountResult: vi.fn(),
}));

// The ranking of the stats page would create it too: nobody has played this month.
vi.mock('./results/api/ranking', () => ({
  getRanking: vi.fn().mockResolvedValue([]),
}));

// The home page asks the screen width, and jsdom has no matchMedia.
beforeAll(() => fakeMatchMedia(false));

// The first import of the app is slow, above all when all the tests run at the same time.
// It is done here, with more time, so it does not use up the 5 seconds of the first test.
beforeAll(async () => {
  await import('./Root');
}, 30_000);

async function renderRoot(flag: string | undefined) {
  vi.stubEnv('VITE_UNDER_CONSTRUCTION', flag);
  vi.resetModules();
  const { default: Root } = await import('./Root');
  render(<Root />);
}

describe('Root', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
  });

  it('shows only the under construction page when the flag is on', async () => {
    await renderRoot('true');

    expect(screen.getByText('🚧 En construcción')).toBeTruthy();
    expect(screen.queryByText(/Reto nº \d+/)).toBeNull();
    expect(screen.queryByRole('contentinfo')).toBeNull();
  });

  it('shows the home page when the flag is not set', async () => {
    await renderRoot(undefined);

    expect(screen.getByText(/Reto nº \d+/)).toBeTruthy();
    expect(screen.queryByText('🚧 En construcción')).toBeNull();
  });

  it('shows the home page when the flag is "false"', async () => {
    await renderRoot('false');

    expect(screen.getByText(/Reto nº \d+/)).toBeTruthy();
    expect(screen.queryByText('🚧 En construcción')).toBeNull();
  });
});
describe('Root, deleting the account', () => {
  beforeAll(fakeDialog);
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    window.history.replaceState(null, '', '/');
  });

  // The whole app with the real AuthProvider and router, so it checks that
  // logging out after deleting does not end on /login (see RequireAuth).
  it('goes to the home page with a message, logged out', async () => {
    vi.stubEnv('VITE_UNDER_CONSTRUCTION', 'false');
    vi.resetModules();
    // After resetModules the fake auth module is created again, so take it now.
    const auth = await import('./auth/api/auth');
    let changeUser: (user: AuthUser | null) => void = () => {};
    vi.mocked(auth.getCurrentUser).mockResolvedValue(fakeUser());
    vi.mocked(auth.onAuthChange).mockImplementation((callback) => {
      changeUser = callback;
      return () => {};
    });
    vi.mocked(auth.deleteAccount).mockResolvedValue(undefined);
    // Like Supabase: logging out tells onAuthChange that there is no user.
    vi.mocked(auth.logOut).mockImplementation(async () => changeUser(null));
    window.history.replaceState(null, '', '/account');
    const { default: Root } = await import('./Root');
    render(<Root />);

    fireEvent.click(await screen.findByRole('tab', { name: 'Eliminar cuenta' }));
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar cuenta' }));
    fireEvent.change(screen.getByLabelText('Tu correo'), { target: { value: 'ana@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar definitivamente' }));

    expect((await screen.findByRole('dialog')).textContent).toContain('Tu cuenta se ha eliminado.');
    expect(window.location.pathname).toBe('/');
    expect(screen.getByText(/Reto nº \d+/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeTruthy();
  });
});