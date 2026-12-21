// A project's projectLink is either a deployed site (opened in the live-preview
// modal) or a same-site path like "/charli": a case-study page for work whose
// code is private. "//host" is protocol-relative, so it counts as external.
export function isCaseStudyLink(link) {
  return typeof link === 'string' && link.startsWith('/') && !link.startsWith('//')
}
