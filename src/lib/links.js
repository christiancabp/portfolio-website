// Links come from the CMS: only web, mail and same-site addresses may become
// an href or an iframe src, so a javascript: or data: URL never reaches the
// page. A backslash or control character is refused too, because browsers
// resolve "/\\host" and "/<tab>/host" as another site.
export function safeUrl(value) {
  if (typeof value !== 'string') return ''
  const url = value.trim()
  // eslint-disable-next-line no-control-regex
  if (/[\\\u0000-\u001f]/.test(url)) return ''
  if (/^(https?:\/\/|mailto:)/i.test(url)) return url
  if (url.startsWith('/') && !url.startsWith('//')) return url
  return ''
}

// A project's projectLink is either a deployed site (opened in the live-preview
// modal) or a same-site path like "/charli": a case-study page for work whose
// code is private. "//host" is protocol-relative, so it counts as external.
export function isCaseStudyLink(link) {
  return safeUrl(link).startsWith('/')
}

// The canonical address of a case-study page ends in a slash ("/charli/"); the
// bare path is a redirect. A path typed without one is completed here, so no
// link on the site goes through that redirect.
export function caseStudyHref(link) {
  const path = safeUrl(link)
  if (!path.startsWith('/') || path.endsWith('/') || /[?#]/.test(path)) return path
  // A last segment with a dot is a file ("/resume/cv.pdf"), not a page.
  const last = path.slice(path.lastIndexOf('/') + 1)
  return last.includes('.') ? path : `${path}/`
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
  const link = safeUrl(project?.projectLink)
  if (!link) return null
  const title = project.title || 'project'

  if (isCaseStudyLink(link)) {
    return {
      kind: 'case-study',
      href: caseStudyHref(link),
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
