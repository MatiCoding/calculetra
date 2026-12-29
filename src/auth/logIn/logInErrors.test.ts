import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import { getLogInErrorMessage } from './logInErrors'

const GENERIC = 'error.logIn'

describe('getLogInErrorMessage', () => {
  it('explains wrong email or password', () => {
    const error = new AuthApiError('Invalid login credentials', 400, 'invalid_credentials')

    expect(getLogInErrorMessage(error)).toBe(
      'error.wrongLogIn',
    )
  })

  it('explains an unconfirmed email', () => {
    const error = new AuthApiError('Email not confirmed', 400, 'email_not_confirmed')

    expect(getLogInErrorMessage(error)).toBe(
      'error.emailNotConfirmed',
    )
  })

  it('explains a network error', () => {
    const error = new AuthRetryableFetchError('Failed to fetch', 0)

    expect(getLogInErrorMessage(error)).toBe(
      'error.logInNetwork',
    )
  })

  it('uses the generic message for other Supabase errors', () => {
    const error = new AuthApiError('Something else', 500, 'unexpected_failure')

    expect(getLogInErrorMessage(error)).toBe(GENERIC)
  })

  it('uses the generic message for a normal Error', () => {
    expect(getLogInErrorMessage(new Error('boom'))).toBe(GENERIC)
  })

  it('uses the generic message when something that is not an error is thrown', () => {
    expect(getLogInErrorMessage('boom')).toBe(GENERIC)
  })
})