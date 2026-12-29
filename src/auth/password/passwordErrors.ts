import { isAuthApiError, isAuthRetryableFetchError, isAuthWeakPasswordError } from '@supabase/supabase-js'
import type { TextKey } from '../../i18n/texts/types'

// Errors when asking for the reset email: the key of the text to show. Returns null when the form should
// show the usual "check your email" message anyway: any other message (even
// "too many attempts") could tell someone that the email has an account.
export function getResetPasswordErrorMessage(error: unknown): TextKey | null {
  if (isAuthRetryableFetchError(error)) {
    return 'error.network'
  }
  return null
}

// Errors when saving a new password: the key of the text to show.
export function getNewPasswordErrorMessage(error: unknown): TextKey {
  if (isAuthWeakPasswordError(error)) {
    return 'error.weakPassword'
  } else if (isAuthApiError(error) && error.code === 'same_password') {
    return 'error.samePassword'
  } else if (isAuthApiError(error) && error.code === 'current_password_invalid') {
    return 'error.wrongCurrentPassword'
  } else if (isAuthRetryableFetchError(error)) {
    return 'error.network'
  } else {
    return 'error.newPassword'
  }
}