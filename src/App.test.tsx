// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeDialog } from './test/fakeDialog';
import { fakeMatchMedia } from './test/fakeMatchMedia';
import { magnetTime } from './components/magnet';
import App from './App';
import { ProfileProvider } from './profile/context/ProfileProvider';

// SignUpForm uses useAuth, but these tests only check navigation,
// so a fake hook is enough and no AuthProvider is needed.
vi.mock('./auth/context/useAuth', () => ({
  useAuth: () => ({ user: null, loading: false, signUp: vi.fn(), logIn: vi.fn(), logOut: vi.fn() }),
}))

// The account page loads the profile, which would create the real Supabase
// client. These tests do not need it, so replace the profile API.
vi.mock('./profile/api/profile', () => ({
  getProfile: vi.fn(() => new Promise(() => {})),
  updateProfile: vi.fn(),
  isNicknameAvailable: vi.fn(),
  NicknameTakenError: class NicknameTakenError extends Error {},
}))

// The results (saving them, uploading them when a session starts) would also create
// the real Supabase client. Replace their API too: nobody has played today.
vi.mock('./results/api/results', () => ({
  getAccountResult: vi.fn().mockResolvedValue(null),
  saveAccountResult: vi.fn(),
}))

// The ranking of the stats page would create it too: nobody has played this month.
vi.mock('./results/api/ranking', () => ({
  getRanking: vi.fn().mockResolvedValue([]),
}))

// MemoryRouter keeps the URL in memory, so each test chooses the page it
// starts on. The last entry in initialEntries is the current page.
// The header and the account page read the profile, so App needs ProfileProvider (as in Root).
function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <ProfileProvider>
        <App />
      </ProfileProvider>
    </MemoryRouter>,
  );
}

// fakeMatchMedia(true) is a phone, where the home page shows the list of
// games: each card of the list has its own "Jugar el reto" button.
function playButton(game: string) {
  const card = screen.getByRole('button', { name: new RegExp(`^${game}`) }).closest('section')!;
  return within(card).getByRole('button', { name: /Jugar el reto/ });
}

describe('App routes', () => {
  beforeAll(fakeDialog);
  // HomePage asks the screen width, so every test starts with a wide screen.
  beforeEach(() => fakeMatchMedia(false));  
  afterEach(cleanup);

  it('shows the home page on /, not the game', () => {
    renderAt('/');

    expect(screen.getByText(/Reto nº \d+/)).toBeTruthy();
    expect(screen.queryByText(/Objetivo/)).toBeNull();
  });

  it('shows the Cifras game on /cifras', () => {
    renderAt('/cifras');

    expect(screen.getByRole('heading', { name: /Objetivo/ })).toBeTruthy();
  });

  it('opens the Cifras game from its card on the home page', () => {
    // With reduced motion the game opens at once, without waiting for the animation.
    fakeMatchMedia(true);
    renderAt('/');

    fireEvent.click(playButton('Cifras'));

    expect(screen.getByRole('heading', { name: /Objetivo/ })).toBeTruthy();
  });

  it('plays the entrance of Cifras only when it comes from the home page', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    renderAt('/');

    // The Cifras card is in the centre, so a click grows it and then opens the game.
    fireEvent.click(screen.getByRole('button', { name: /Seis números/ }));
    act(() => vi.advanceTimersByTime(500));

    expect(screen.getByRole('heading', { name: /Objetivo/ })).toBeTruthy();
    expect(screen.getAllByTestId('intro-magnet')).toHaveLength(6);

    // When the entrance ends, the orange circles go away.
    act(() => vi.advanceTimersByTime(1400));
    expect(screen.queryAllByTestId('intro-magnet')).toHaveLength(0);
    vi.useRealTimers();
  });

  it('does not play the entrance when /cifras is opened directly', () => {
    renderAt('/cifras');

    expect(screen.queryAllByTestId('intro-magnet')).toHaveLength(0);
  });

  it('opens the Letras game from its card on the home page', () => {
    fakeMatchMedia(true);
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: /^Letras/ }));

    fireEvent.click(playButton('Letras'));

    expect(screen.getByRole('heading', { name: 'Forma la palabra más larga' })).toBeTruthy();
  });

  it('shows the Letras game on /letras', () => {
    renderAt('/letras');

    expect(screen.getByRole('list', { name: 'Letras' })).toBeTruthy();
  });

  it('plays the exit of Cifras and then goes back to the home page', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    renderAt('/cifras');

    fireEvent.click(screen.getByRole('link', { name: 'Volver a los juegos' }));

    // The game is still there while the circles grow out of its six tiles.
    expect(screen.getByRole('heading', { name: /Objetivo/ })).toBeTruthy();
    expect(screen.getAllByTestId('exit-magnet')).toHaveLength(6);

    act(() => vi.advanceTimersByTime(magnetTime(6)));
    expect(screen.getByText(/Reto nº \d+/)).toBeTruthy();
    expect(screen.queryByText(/Objetivo/)).toBeNull();
    vi.useRealTimers();
  });

  it('plays the exit of Letras and then goes back to the home page', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    renderAt('/letras');

    fireEvent.click(screen.getByRole('link', { name: 'Volver a los juegos' }));

    expect(screen.getAllByTestId('exit-magnet')).toHaveLength(9);

    act(() => vi.advanceTimersByTime(magnetTime(9)));
    expect(screen.getByText(/Reto nº \d+/)).toBeTruthy();
    expect(screen.queryByRole('list', { name: 'Letras' })).toBeNull();
    vi.useRealTimers();
  });

  it('goes back to the home page at once with reduced motion', () => {
    fakeMatchMedia(true);
    renderAt('/cifras');

    fireEvent.click(screen.getByRole('link', { name: 'Volver a los juegos' }));

    expect(screen.getByText(/Reto nº \d+/)).toBeTruthy();
    expect(screen.queryByText(/Objetivo/)).toBeNull();
  });

  it('does not show the button to switch game any more', () => {
    renderAt('/cifras');

    expect(screen.queryByRole('button', { name: /Cambiar a/ })).toBeNull();
  });

  it('shows the sign up page on /signup', () => {
    renderAt('/signup');

    expect(screen.getByRole('heading', { name: 'Crea tu cuenta' })).toBeTruthy();
    expect(screen.queryByText(/Objetivo/)).toBeNull();
  });

    it('goes to the log in page from the header link', () => {
    renderAt('/');

    fireEvent.click(screen.getByRole('link', { name: 'Iniciar sesión' }));

    expect(screen.getByRole('heading', { name: 'Hola de nuevo' })).toBeTruthy();
  });

  it('goes to the sign up page from the log in page', () => {
    renderAt('/login');

    fireEvent.click(screen.getByRole('link', { name: 'Crear cuenta' }));

    expect(screen.getByRole('heading', { name: 'Crea tu cuenta' })).toBeTruthy();
  });

  it('goes back to the home page from the logo', () => {
    renderAt('/cifras');

    fireEvent.click(screen.getByRole('link', { name: 'Calculetra, inicio' }));

    expect(screen.getByText(/Reto nº \d+/)).toBeTruthy();
    expect(screen.queryByText(/Objetivo/)).toBeNull();
  });

    it('shows the 404 page on an unknown route', () => {
    renderAt('/esto-no-existe');

    expect(screen.getByRole('heading', { name: 'Esta página no existe' })).toBeTruthy();
    expect(screen.queryByText(/Objetivo/)).toBeNull();
  });

  it('shows the notice left by another page on /', () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: '/', state: { notice: 'account.deleted' } }]}>
        <ProfileProvider>
          <App />
        </ProfileProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('dialog', { name: 'Tu cuenta se ha eliminado. Puedes seguir jugando sin cuenta.' })).toBeTruthy();
    expect(screen.getByText(/Reto nº \d+/)).toBeTruthy();
  });

  it.each(['/', '/cifras', '/signup', '/login'])('does not show the 404 page on %s', (path) => {
    renderAt(path);

    expect(screen.queryByRole('heading', { name: 'Esta página no existe' })).toBeNull();
  });

  it.each(['/login', '/signup', '/esto-no-existe'])('does not show the site header on %s', (path) => {
    renderAt(path);

    expect(screen.queryByRole('banner')).toBeNull();
  });

  it.each(['/', '/cifras', '/forgot-password', '/stats'])('shows the site header on %s', (path) => {
    renderAt(path);

    expect(screen.getByRole('banner')).toBeTruthy();
  });

  it('shows the privacy policy on /privacy without logging in', () => {
    renderAt('/privacy');
 
    expect(screen.getByRole('heading', { level: 1, name: 'Política de privacidad' })).toBeTruthy();
  });
 
  it('goes to the privacy policy from the footer link', () => {
    renderAt('/');
 
    fireEvent.click(screen.getByRole('link', { name: 'Privacidad' }));
 
    expect(screen.getByRole('heading', { level: 1, name: 'Política de privacidad' })).toBeTruthy();
  });

  it('asks to log in on /stats without an account', () => {
    renderAt('/stats');

    expect(screen.getByRole('heading', { name: 'Tus estadísticas' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Inicia sesión para ver tus estadísticas' })).toBeTruthy();
  });

  it('goes to the log in page from the stats page', () => {
    renderAt('/stats');

    fireEvent.click(within(screen.getByRole('main')).getByRole('link', { name: 'Iniciar sesión' }));

    expect(screen.queryByRole('heading', { name: 'Inicia sesión para ver tus estadísticas' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Hola de nuevo' })).toBeTruthy();
  });

  it('shows the ranking on /stats without an account', async () => {
    renderAt('/stats');

    expect(await screen.findByRole('region', { name: 'Ranking' })).toBeTruthy();
    expect(await screen.findByText('Todavía no ha jugado nadie este mes. ¡Puedes ser el primero!')).toBeTruthy();
  });

  it('shows the link to the ranking only when the game is finished', () => {
    // Without an account the result stays in the browser: start with none, so the game is shown.
    localStorage.clear();
    renderAt('/cifras');
    expect(screen.queryByRole('link', { name: 'Ver el ranking' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Terminar' }));

    expect(screen.getByRole('link', { name: 'Ver el ranking' }).getAttribute('href')).toBe('/stats#ranking');
  });

  it('shows the link to the ranking under the result already saved today', () => {
    localStorage.clear();
    renderAt('/cifras');
    fireEvent.click(screen.getByRole('button', { name: 'Terminar' }));
    cleanup();

    renderAt('/cifras');

    expect(screen.getByRole('heading', { name: 'Tu resultado de hoy' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver el ranking' }).getAttribute('href')).toBe('/stats#ranking');
  });

  it('goes to the ranking of the stats page from the game', async () => {
    localStorage.clear();
    renderAt('/cifras');
    fireEvent.click(screen.getByRole('button', { name: 'Terminar' }));

    fireEvent.click(screen.getByRole('link', { name: 'Ver el ranking' }));

    expect(screen.getByRole('heading', { name: 'Tus estadísticas' })).toBeTruthy();
    expect(await screen.findByRole('region', { name: 'Ranking' })).toBeTruthy();
  });

  afterAll(() => localStorage.clear());
});
