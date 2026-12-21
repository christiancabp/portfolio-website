import { describe, it, expect } from 'vitest'
import { isCaseStudyLink } from './links'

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
