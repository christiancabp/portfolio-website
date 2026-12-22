import { createImageUrlBuilder } from '@sanity/image-url'
import { SANITY_DEFAULTS, sanityQueryUrl } from './snapshot'

const config = {
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || SANITY_DEFAULTS.projectId,
  dataset: import.meta.env.VITE_SANITY_DATASET || SANITY_DEFAULTS.dataset,
}

// A request that hangs would otherwise leave a section loading forever.
const REQUEST_TIMEOUT_MS = 10000

// The site only ever reads public, published content, so one GET to Sanity's
// HTTP query API covers it without shipping the full client library.
export async function fetchQuery(query, params = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const response = await fetch(sanityQueryUrl(config, query, params), {
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`Sanity query failed with HTTP ${response.status}`)
    const body = await response.json()
    return body.result
  } finally {
    clearTimeout(timer)
  }
}

export const client = { fetch: fetchQuery }

const builder = createImageUrlBuilder(config)

// Sent as q= to the image CDN. With auto=format the CDN answers in AVIF or WebP
// where the browser accepts it, so this is the quality of those encodes.
const IMAGE_QUALITY = 75

export function imageUrl(source, width = 800) {
  if (!source) return ''
  if (typeof source === 'string') return source // fixture URL string
  // fit=max never scales an image up past its original size.
  return builder.image(source).width(width).fit('max').auto('format').quality(IMAGE_QUALITY).url()
}

// A srcset of the same image at several widths. Empty for a plain URL string
// (fixtures), which has only the one size.
export function imageSrcSet(source, widths = [480, 800, 1200, 1600]) {
  if (!source || typeof source === 'string') return ''
  return widths.map((width) => `${imageUrl(source, width)} ${width}w`).join(', ')
}
