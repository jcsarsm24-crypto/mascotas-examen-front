import { useCallback, useState } from 'react'
import { getUserFriendlyError } from '../api/apiError'

export function useApiRequest(request) {
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const execute = useCallback(
    async (...args) => {
      try {
        setLoading(true)
        setErrorMessage('')
        const data = await request(...args)
        return data
      } catch (error) {
        const friendlyError = getUserFriendlyError(error)
        setErrorMessage(friendlyError)
        throw error
      } finally {
        setLoading(false)
      }
    },
    [request],
  )

  return { execute, loading, errorMessage, setErrorMessage }
}
