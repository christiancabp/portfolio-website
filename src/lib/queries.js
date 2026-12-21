export const PROFILE = `*[_type == "profile"][0]`
export const ABOUTS = `*[_type == "about"]`
export const EXPERIENCES = `*[_type == "experience"] | order(startDate desc)`
// Explicit `position` first (1 = P/01); unpositioned projects fall back to newest-first.
export const PROJECTS = `*[_type == "work"] | order(coalesce(position, 1000) asc, _createdAt desc)`
export const SKILLS = `*[_type == "skill"]`
export const EDUCATION = `*[_type == "education"] | order(endDate desc)`
