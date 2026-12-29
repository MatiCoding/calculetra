import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from '../i18n/context/useTranslation'
import type { Language } from '../i18n/languages'
import { saveAccountLanguage, type AuthUser } from './api/auth'

// Keeps in the account the language of the app, so the emails are written in it.
export function useAccountLanguage(user: AuthUser | null): void {
  const { language } = useTranslation()
  const userId = user?.id

  // It reads the latest user without being called again when the user changes. If it were, two tabs
  // in different languages would never stop correcting each other: a change in one reaches the other.
  const save = useEffectEvent((next: Language) => {
    if (user === null || user.language === next) return
    saveAccountLanguage(next).catch(() => {
      // Only the emails need it. It is saved again on the next visit.
    })
  })

  // On login and when the player changes the language.
  useEffect(() => {
    if (userId !== undefined) save(language)
  }, [userId, language])
}