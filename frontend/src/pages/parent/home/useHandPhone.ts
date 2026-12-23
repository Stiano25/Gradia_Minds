import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Gives the phone to a child: opens their PIN pad on "Who's learning?", which leaves the parent area
 * as it opens (the account stays signed in, so getting back in takes the parent PIN).
 * `replace` keeps the Back button from returning to the parent screen.
 */
export const useHandPhone = () => {
  const navigate = useNavigate()
  return useCallback((childId: string) => {
    // The session is dropped by the next screen, not here: dropping it on a parent screen makes the
    // route guard redirect first and forget which child was picked.
    navigate('/profiles', { replace: true, state: { pickProfileId: childId, handPhone: true } })
  }, [navigate])
}
