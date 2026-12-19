// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeMatchMedia } from './test/fakeMatchMedia';
import { fakeUser } from './test/fakeUser';
import { getAccountResult } from './results/api/results';
import type { DailyResult } from './results/storedResult';
import App from './App';
import { ProfileProvider } from './profile/context/ProfileProvider';

// A logged-in player, so the game page has to wait for the result of the account.
vi.mock('./auth/context/useAuth', () => ({
  useAuth: () => ({ user: fakeUser({ id: 'user-1' }), loading: false, logOut: vi.fn() }),
}));

vi.mock('./profile/api/profile', () => ({
  getProfile: vi.fn(() => new Promise(() => {})),
  updateProfile: vi.fn(),
  isNicknameAvailable: vi.fn(),
  NicknameTakenError: class NicknameTakenError extends Error {},
}));

vi.mock('./results/api/results', () => ({
  getAccountResult: vi.fn(),
  saveAccountResult: vi.fn(),
}));

// The ranking of the stats page would create the real Supabase client: replace it too.
vi.mock('./results/api/ranking', () => ({
  getRanking: vi.fn().mockResolvedValue([]),
}));

// The account answers when the test says so.
let answer: (result: DailyResult | null) => void = () => {};

// Opens /cifras as the home page does: with { intro: true } in the navigation state.
function openFromHome() {
  render(
    <MemoryRouter initialEntries={[{ pathname: '/cifras', state: { intro: true } }]}>
      <ProfileProvider>
        <App />
      </ProfileProvider>
    </MemoryRouter>,
  );
}

// No cover and no entrance when the page is opened directly.
function openDirectly() {
  render(
    <MemoryRouter initialEntries={['/cifras']}>
      <ProfileProvider>
        <App />
      </ProfileProvider>
    </MemoryRouter>,
  );
}

describe('App, entrance of a game that waits for the account', () => {
  beforeEach(() => {
    fakeMatchMedia(false);
    vi.mocked(getAccountResult).mockImplementation(() => new Promise((resolve) => { answer = resolve; }));
  });

  afterEach(() => {
    cleanup();
  });

  it('covers the screen with the colour of the game while it waits, without a white flash', () => {
    openFromHome();

    expect(screen.queryByRole('heading', { name: /Objetivo/ })).toBeNull();
    const cover = screen.getByTestId('game-cover');
    expect(cover.dataset.game).toBe('cifras');
    expect(cover.className).not.toMatch(/fading/);
  });

  it('still plays the entrance when the game appears after the account answers', async () => {
    openFromHome();

    await act(async () => answer(null));

    expect(screen.getByRole('heading', { name: /Objetivo/ })).toBeTruthy();
    expect(screen.getAllByTestId('intro-magnet')).toHaveLength(6);
    expect(screen.queryByTestId('game-cover')).toBeNull();
  });

  it('fades the colour away when it shows the saved result of today', async () => {
    openFromHome();

    await act(async () => answer({ dateKey: '2026-12-11', score: 7, details: { target: 532, best: 530, hintsUsed: 0 } }));

    expect(screen.getByRole('region', { name: 'Tu resultado de hoy' })).toBeTruthy();
    expect(screen.getByTestId('game-cover').className).toMatch(/fading/);
  });

  it('does not play the entrance after "Jugar otra vez"', async () => {
    openFromHome();
    await act(async () => answer({ dateKey: '2026-12-11', score: 7, details: { target: 532, best: 530, hintsUsed: 0 } }));

    fireEvent.click(screen.getByRole('button', { name: 'Jugar otra vez' }));

    expect(screen.getByRole('heading', { name: /Objetivo/ })).toBeTruthy();
    expect(screen.queryAllByTestId('intro-magnet')).toHaveLength(0);
  });

  it('does not cover the screen when /cifras is opened directly', () => {
    openDirectly();

    expect(screen.queryByTestId('game-cover')).toBeNull();
  });
});
