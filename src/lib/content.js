export function isEmptyContent(data) {
  return data == null || (Array.isArray(data) && data.length === 0)
}

export function pickContent(data, fixture, isDev) {
  return isEmptyContent(data) && isDev ? fixture : data
}

// Turns a request's state into what a section renders: the content plus one of
// 'loading' | 'error' | 'empty' | 'ready'. "Empty" is only ever reported for a
// request that succeeded with nothing in it, never for one still in flight or
// one that failed.
export function resolveContent({ data, loading, error }, fixture, isDev) {
  // The dev fixture waits for the request to settle, so real content never
  // replaces fixture content that was on screen a moment earlier.
  const content = loading ? data : pickContent(data, fixture, isDev)
  if (!isEmptyContent(content)) return { data: content, status: 'ready' }
  if (loading) return { data: content, status: 'loading' }
  if (error) return { data: content, status: 'error' }
  return { data: content, status: 'empty' }
}
