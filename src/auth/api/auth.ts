import type { User } from '@supabase/supabase-js'
import type { Language } from '../../i18n/languages'
import { AuthApiError, isAuthSessionMissingError } from '@supabase/supabase-js'
import { supabase } from './supabaseClient'

// The rest of the app only knows this type, never Supabase's User.
export type AuthUser = {
  id: string
  email: string
    // false for users who only log in with Google or GitHub.
  hasPassword: boolean
  providers: LoginMethod[]  // How the user can log in.
  createdAt: string
  language: string | null   // The one of their emails, or null if it was never saved.
}

export type OAuthProvider = 'google' | 'github'
export type LoginMethod = 'email' | OAuthProvider

const LOGIN_METHODS: string[] = ['email', 'google', 'github']

function isLoginMethod(provider: string): provider is LoginMethod {
  return LOGIN_METHODS.includes(provider)
}

function toAuthUser(user: User): AuthUser {
  const providers: string[] = user.app_metadata.providers ?? []
  return {
    id: user.id,
    email: user.email ?? '',
    hasPassword: providers.includes('email'),
    // Other providers (phone, ...) are not used in Calculetra.
    providers: providers.filter(isLoginMethod),
    createdAt: user.created_at,
    language: user.user_metadata?.lang ?? null,
  }
}

export async function logIn(email: string, password: string): Promise<AuthUser> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return toAuthUser(data.user)
}

// The email templates read the language as {{ .Data.lang }}.
export async function signUp(email: string, password: string, language: Language): Promise<AuthUser | null> {
    const {data, error} = await supabase.auth.signUp({
      email,
      password,
      // The current site: localhost with npm run dev, the real domain in production.
      options: { emailRedirectTo: `${window.location.origin}/`, data: { lang: language } },
    })
    if (error) throw error
    if (data.user !== null && data.user.identities?.length === 0) throw new AuthApiError('Usuario ya registrado', 422, 'user_already_exists')
    if (data.session === null) return null
    return toAuthUser(data.session.user)
}

export async function logOut(): Promise<void> {
    // "global" ends the session on every device so a copied token stops working.
    const {error} = await supabase.auth.signOut({scope: 'global'})
    if (error) throw error
}

// Sends an email with a link to /reset-password. Supabase answers the same whether the email has an account or not, 
// so nobody can find out which emails are registered.
export async function resetPassword(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    // The current site: localhost with npm run dev, the real domain in production.
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw error
}

// Saves a new password for the logged-in user. The reset link logs the user
// in, so the reset page can use it too.
export async function updatePassword(password: string, currentPassword?: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password, current_password: currentPassword })
  if (error) throw error
}

export async function changeEmail(email: string) : Promise<void> {
  const{error} = await supabase.auth.updateUser({email}, {
    emailRedirectTo: `${window.location.origin}/account`,
  })

  if (error) throw error
}

// The language of the emails for the logged-in user. onAuthChange gives the user back with it.
export async function saveAccountLanguage(language: Language): Promise<void> {
  const { error } = await supabase.auth.updateUser({ data: { lang: language } })
  if (error) throw error
}

export async function deleteAccount(): Promise<void> {
  const { error } = await supabase.rpc('delete_account')
  if (error) throw error
}

// Asks the server if the saved session is still valid, instead of
// trusting what is stored in the browser.
export async function getCurrentUser(): Promise<AuthUser | null> {
    const {data, error} = await supabase.auth.getUser()
    if (isAuthSessionMissingError(error)) return null
    if (error) throw error
    return toAuthUser(data.user)
}

// Calls `callback` every time the user logs in or out.
// Returns a function that stops listening.
export function onAuthChange(callback: (user: AuthUser | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    // The session at start-up is checked by getCurrentUser, not here.
    if (event === 'INITIAL_SESSION') return
    callback(session ? toAuthUser(session.user) : null)
  })
  return () => data.subscription.unsubscribe()
}

// Sends the browser to the provider's login page.
// When the user finishes, the provider sends them back to the home page already logged in and onAuthChange tells the app, so this method never returns a user.
export async function logInWithProvider(provider: OAuthProvider): Promise<void> {
  const {error} = await supabase.auth.signInWithOAuth({
    provider,
    options: {redirectTo: `${window.location.origin}/` },
  })
  if (error) throw error
}