import { useSanity } from './useSanity'
import { resolveContent } from '../lib/content'

// status is 'loading' | 'error' | 'empty' | 'ready'; sections render content
// only for 'ready' and hand the rest to <ContentState>.
export function useContent(query, fixture, params) {
  const { data, loading, error, retry } = useSanity(query, params)
  const resolved = resolveContent({ data, loading, error }, fixture, import.meta.env.DEV)
  return { data: resolved.data, loading, error, status: resolved.status, retry }
}
