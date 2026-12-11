import { useEffect } from 'react'
import { useAuth } from '../auth/context/useAuth'
import { getDateKey } from '../domain/shared/date'
import { uploadLocalResults } from './uploadLocalResults'

// When someone logs in (or opens the app already logged in), today's results
// played on this device without an account go up to their account.
export function useUploadLocalResults(): void {
  const { user } = useAuth()
  const userId = user?.id

  useEffect(() => {
    if (!userId) return
    void uploadLocalResults(userId, getDateKey(new Date()))
  }, [userId])
}