import { useEffect, useState, type ReactNode } from 'react'
import { getCurrentUser, logIn, onAuthChange, signUp, type AuthUser, logOut, resetPassword, updatePassword, changeEmail, deleteAccount, logInWithProvider } from '../api/auth'
import { AuthContext } from './AuthContext'
import { useAccountLanguage } from '../useAccountLanguage'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Restore the session saved from a previous visit.
    getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))

    // Keep `user` up to date on every login and logout.
    // onAuthChange returns the function that stops listening, which React
    // calls when AuthProvider is removed.
    return onAuthChange(setUser)
  }, [])

  useAccountLanguage(user)
  
  return (
    <AuthContext.Provider value={{ user, loading, signUp, logIn, logOut, resetPassword, updatePassword, changeEmail, deleteAccount, logInWithProvider }}>
      {children}
    </AuthContext.Provider>
  )
}