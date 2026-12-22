// Layout rules for the Projects section, kept apart from the markup so they
// can be tested as plain data.
import { safeUrl } from './links'

// `featured` is opt-out: a project with no value is featured, so content
// written before the field existed keeps its place.
// A link the allowlist refuses is dropped here, once, so no card or modal
// below ever renders it.
function withSafeLinks(project) {
  if (!project) return project
  const safe = { ...project }
  for (const field of ['projectLink', 'codeLink']) {
    if (field in safe) safe[field] = safeUrl(safe[field])
  }
  return safe
}

export function splitProjects(projects) {
  const all = (Array.isArray(projects) ? projects : []).map(withSafeLinks)
  return {
    featured: all.filter((project) => project?.featured !== false),
    experiments: all.filter((project) => project?.featured === false),
  }
}

// Column spans on the 12-column grid for `count` featured cards. Pairs
// alternate wide/narrow, narrow/wide. With an odd count the extra full-width
// row goes to the first card, never the last: P/01 is the project the page
// leads with, and the last one is the least important on it.
export function bentoSpans(count) {
  const spans = count % 2 === 1 ? [12] : []
  for (let i = 0; spans.length < count; i++) spans.push([7, 5, 5, 7][i % 4])
  return spans
}

// Where a cover is anchored when its box crops it. Screenshots put their
// headline top-left, and a centred crop in the narrow column cut the first
// letters off each line, so the default leans left of centre and stays at the
// top. An editor's hotspot on the image, when there is one, says exactly what
// to keep in frame.
export function coverPosition(image) {
  const hotspot = image?.hotspot
  if (typeof hotspot?.x === 'number' && typeof hotspot?.y === 'number') {
    return `${Math.round(hotspot.x * 100)}% ${Math.round(hotspot.y * 100)}%`
  }
  return '35% 0%'
}
