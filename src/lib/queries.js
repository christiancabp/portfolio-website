// Every query the app runs is a string export of this file: the build fetches
// each one into the content snapshot, keyed by its exact text.
export const PROFILE_WITH_RESUME = `*[_type == "profile"][0]{..., "resumeUrl": resumePdf.asset->url}`
export const ABOUTS = `*[_type == "about"]`
export const EXPERIENCES = `*[_type == "experience"] | order(startDate desc)`
// Explicit `position` first (1 = P/01); unpositioned projects fall back to newest-first.
export const PROJECTS = `*[_type == "work"] | order(coalesce(position, 1000) asc, _createdAt desc)`
export const SKILLS = `*[_type == "skill"]`
export const EDUCATION = `*[_type == "education"] | order(endDate desc)`
