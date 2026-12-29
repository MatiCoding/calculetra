import { describe, expect, it } from 'vitest'
import { MIN_PASSWORD_LENGTH } from '../password/validateNewPassword'
import { validateSignUp } from './validateSignUp'

const EMAIL = 'ana@example.com'
const PASSWORD = 'a'.repeat(MIN_PASSWORD_LENGTH)

describe('validateSignUp', () => {
  it('returns null when everything is valid', () => {
    expect(validateSignUp(EMAIL, PASSWORD, PASSWORD)).toBeNull()
  })

  it.each(['', 'ana', 'ana@', 'ana@example', '@example.com', 'ana @example.com'])(
    'rejects the email "%s"',
    (email) => {
      expect(validateSignUp(email, PASSWORD, PASSWORD)).toBe('error.invalidEmail')
    },
  )

  it('accepts an email with spaces around it', () => {
    expect(validateSignUp('  ana@example.com ', PASSWORD, PASSWORD)).toBeNull()
  })

  it('rejects a password one character shorter than the minimum', () => {
    const short = 'a'.repeat(MIN_PASSWORD_LENGTH - 1)

    expect(validateSignUp(EMAIL, short, short)).toBe(
      'error.passwordTooShort',
    )
  })

  it('accepts a password with exactly the minimum length', () => {
    expect(validateSignUp(EMAIL, PASSWORD, PASSWORD)).toBeNull()
  })

  it('rejects passwords that do not match', () => {
    expect(validateSignUp(EMAIL, PASSWORD, PASSWORD + 'b')).toBe('error.passwordsDoNotMatch')
  })

  it('reports the email first when several fields are wrong', () => {
    expect(validateSignUp('ana', 'a', 'b')).toBe('error.invalidEmail')
  })

  it('reports the length before the mismatch', () => {
    expect(validateSignUp(EMAIL, 'a', 'b')).toBe(
      'error.passwordTooShort',
    )
  })
})
