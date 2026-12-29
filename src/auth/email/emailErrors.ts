import { isAuthApiError, isAuthRetryableFetchError } from '@supabase/supabase-js'
import type { TextKey } from '../../i18n/texts/types'

// Errors when asking for an email change: the key of the text to show.
export function getChangeEmailErrorMessage(error: unknown): TextKey {
  if (isAuthApiError(error) && error.code === 'email_exists') {
    return 'error.newEmailTaken'
  } else if (isAuthApiError(error) && error.code === 'email_address_invalid') {
    return 'error.invalidEmail'
  } else if (isAuthApiError(error) && error.code === 'over_email_send_rate_limit') {
    return 'error.tooManyAttempts'
  } else if (isAuthRetryableFetchError(error)) {
    return 'error.network'
  } else {
    return 'error.changeEmail'
  }
}