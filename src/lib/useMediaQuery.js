import { useCallback, useSyncExternalStore } from 'react'

// Live value of a CSS media query. Reading it through an external-store
// subscription (instead of an effect that sets state) gives the right answer
// on the first render and follows the setting if it changes.
export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const list = window.matchMedia?.(query)
      if (!list) return () => {}
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )
  const getSnapshot = useCallback(() => window.matchMedia?.(query).matches ?? false, [query])
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
