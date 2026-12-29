// @vitest-environment jsdom
import { cleanup, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanguageContext } from '../i18n/context/LanguageContext'
import type { Language } from '../i18n/languages'
import { translate } from '../i18n/translate'
import { fakeUser } from '../test/fakeUser'
import { saveAccountLanguage, type AuthUser } from './api/auth'
import { useAccountLanguage } from './useAccountLanguage'

vi.mock('./api/auth', () => ({
  saveAccountLanguage: vi.fn(),
}))

// The language of the app in each render. The tests change it like the menu does.
let language: Language = 'es'

function InLanguage({ children }: { children: ReactNode }) {
  const value = { language, setLanguage: () => {}, t: translate.bind(null, language) }
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

function renderWith(user: AuthUser | null) {
  return renderHook(({ user }) => useAccountLanguage(user), { initialProps: { user }, wrapper: InLanguage })
}

describe('useAccountLanguage', () => {
  beforeEach(() => {
    language = 'es'
    vi.mocked(saveAccountLanguage).mockReset().mockResolvedValue(undefined)
  })

  afterEach(cleanup)

  it('does nothing without a user', () => {
    renderWith(null)

    expect(saveAccountLanguage).not.toHaveBeenCalled()
  })

  it('does nothing when the account already has this language', () => {
    renderWith(fakeUser({ language: 'es' }))

    expect(saveAccountLanguage).not.toHaveBeenCalled()
  })

  it('saves the language of the accounts that do not have one yet', () => {
    renderWith(fakeUser({ language: null }))

    expect(saveAccountLanguage).toHaveBeenCalledExactlyOnceWith('es')
  })

  it('saves the language when someone logs in with the app in another one', () => {
    language = 'en'
    const { rerender } = renderWith(null)

    rerender({ user: fakeUser({ language: 'es' }) })

    expect(saveAccountLanguage).toHaveBeenCalledExactlyOnceWith('en')
  })

  it('saves the language when the player changes it', () => {
    const user = fakeUser({ language: 'es' })
    const { rerender } = renderWith(user)

    language = 'en'
    rerender({ user })

    expect(saveAccountLanguage).toHaveBeenCalledExactlyOnceWith('en')
  })

  // Another tab in English saves its language, and Supabase tells this tab. If this one saved
  // Spanish again, the two tabs would never stop.
  it('does not answer to a change made in another tab', () => {
    const { rerender } = renderWith(fakeUser({ language: 'es' }))

    rerender({ user: fakeUser({ language: 'en' }) })

    expect(saveAccountLanguage).not.toHaveBeenCalled()
  })

  it('does not fail when the language cannot be saved', async () => {
    vi.mocked(saveAccountLanguage).mockRejectedValue(new Error('Network error'))

    renderWith(fakeUser({ language: null }))
    await Promise.resolve()

    expect(saveAccountLanguage).toHaveBeenCalledOnce()
  })
})
