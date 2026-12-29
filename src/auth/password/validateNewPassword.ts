import type { TextKey } from '../../i18n/texts/types'

export const MIN_PASSWORD_LENGTH = 8

// The password rules, shared by sign up, password reset and change password.
// Returns the key of the error to show, or null. The text of a short password needs the value "min".
export function validateNewPassword(password: string, confirmPassword: string): TextKey | null {
    if (password.length < MIN_PASSWORD_LENGTH) {
      return 'error.passwordTooShort'
    }
    if (password !== confirmPassword) {
      return 'error.passwordsDoNotMatch'
    }
    return null
}
