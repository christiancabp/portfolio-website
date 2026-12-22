// A project's projectLink is either a deployed site (opened in the live-preview
// modal) or a same-site path like "/charli": a case-study page for work whose
// code is private. "//host" is protocol-relative, so it counts as external.
export function isCaseStudyLink(link) {
  return typeof link === 'string' && link.startsWith('/') && !link.startsWith('//')
}

/**
 * What a project card's main control does, or null for a project with no link.
 *
 * - `case-study`: a same-site page, so a plain link.
 * - `visit`: a project with a status ("In development") has a site, but not a
 *   finished product to try. Calling an iframe of its landing page a "live
 *   preview" would oversell it, so the card links out instead.
 * - `preview`: a deployed demo, opened in the preview modal.
 *
 * `chip` is the visible label, `cursor` the custom-cursor badge, `name` the
 * accessible name of the control.
 */
export function primaryAction(project) {
  const link = project?.projectLink
  if (!link) return null
  const title = project.title || 'project'

  if (isCaseStudyLink(link)) {
    return {
      kind: 'case-study',
      href: link,
      chip: 'case study',
      cursor: 'read',
      name: `Read the ${title} case study`,
    }
  }
  if (project.status) {
    return {
      kind: 'visit',
      href: link,
      chip: 'visit site',
      cursor: 'visit',
      name: `Visit the ${title} site (${project.status}, opens in a new tab)`,
    }
  }
  return {
    kind: 'preview',
    href: link,
    chip: 'live preview',
    cursor: 'play',
    name: `Open live preview of ${title}`,
  }
}
