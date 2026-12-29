import {isAuthWeakPasswordError, isAuthApiError, isAuthRetryableFetchError} from '@supabase/supabase-js'
import type { TextKey } from '../../i18n/texts/types'

// Errors when creating an account: the key of the text to show.
export function getSignUpErrorMessage(error: unknown): TextKey {
  if (isAuthWeakPasswordError(error)) {
    return 'error.weakPassword'
  } else if (isAuthApiError(error) && (error.code === 'user_already_exists' || error.code === 'email_exists')) {
    return 'error.emailTaken'
  } else if (isAuthApiError(error) && error.code === 'over_email_send_rate_limit') {
    return 'error.tooManyAttempts'
  } else if (isAuthRetryableFetchError(error)) {
    return 'error.network'
  } else {
    return 'error.signUp'
  }
}