import { describe, it, expect } from 'vitest'
import { isCaseStudyLink, primaryAction } from './links'

describe('isCaseStudyLink', () => {
  it('treats same-site paths as case studies', () => {
    expect(isCaseStudyLink('/charli')).toBe(true)
    expect(isCaseStudyLink('/charli/')).toBe(true)
  })

  it('treats deployed sites as live previews', () => {
    expect(isCaseStudyLink('https://hangman-3d.vercel.app')).toBe(false)
  })

  it('treats protocol-relative URLs as external', () => {
    expect(isCaseStudyLink('//evil.example')).toBe(false)
  })

  it('tolerates missing links', () => {
    expect(isCaseStudyLink(null)).toBe(false)
    expect(isCaseStudyLink(undefined)).toBe(false)
    expect(isCaseStudyLink('')).toBe(false)
  })
})

describe('primaryAction', () => {
  it('is a case-study link for a same-site path', () => {
    expect(primaryAction({ title: 'CHARLI', projectLink: '/charli' })).toEqual({
      kind: 'case-study',
      href: '/charli',
      chip: 'case study',
      cursor: 'read',
      name: 'Read the CHARLI case study',
    })
  })

  it('is a live preview for a deployed demo', () => {
    expect(
      primaryAction({ title: 'Space Assault', projectLink: 'https://space-assault.vercel.app' }),
    ).toMatchObject({
      kind: 'preview',
      chip: 'live preview',
      cursor: 'play',
      name: 'Open live preview of Space Assault',
    })
  })

  it('does not call a project with a status a live preview', () => {
    const action = primaryAction({
      title: 'NovaLife',
      projectLink: 'https://novalife.fit',
      status: 'In development',
    })
    expect(action).toMatchObject({
      kind: 'visit',
      href: 'https://novalife.fit',
      chip: 'visit site',
    })
    expect(action.name).toBe('Visit the NovaLife site (In development, opens in a new tab)')
  })

  it('keeps a case study a case study whatever its status', () => {
    expect(
      primaryAction({ title: 'CHARLI', projectLink: '/charli', status: 'In development' }).kind,
    ).toBe('case-study')
  })

  it('is null for a project with no link', () => {
    expect(primaryAction({ title: 'Notes' })).toBeNull()
    expect(primaryAction({ title: 'Notes', projectLink: '' })).toBeNull()
    expect(primaryAction(null)).toBeNull()
  })
})
