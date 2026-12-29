import { EMAIL_PATTERN } from '../email/validateNewEmail'
import { validateNewPassword } from '../password/validateNewPassword'
import type { TextKey } from '../../i18n/texts/types'

// The key of the error to show, or null when everything is right.
export function validateSignUp(email: string, password: string, confirmPassword: string): TextKey | null {
  if (!EMAIL_PATTERN.test(email.trim())) {
    return 'error.invalidEmail'
  }
  return validateNewPassword(password, confirmPassword)
}