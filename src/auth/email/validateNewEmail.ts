import type { TextKey } from '../../i18n/texts/types'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Supabase saves emails in lower case, so "Ana@Example.com" is the same
// account as "ana@example.com".
function normalize(email: string): string {
  return email.trim().toLowerCase()
}

// Supabase does nothing (and gives no error) when the new email is the same
// as the current one, so this has to be checked here.
// Returns the key of the error to show, or null when the email is valid.
export function validateNewEmail(newEmail: string, currentEmail: string): TextKey | null {
  if (!EMAIL_PATTERN.test(newEmail.trim())) {
    return 'error.invalidEmail'
  }
  if (normalize(newEmail) === normalize(currentEmail)) {
    return 'error.sameEmail'
  }
  return null
}