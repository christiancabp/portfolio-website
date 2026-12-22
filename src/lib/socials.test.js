import { describe, expect, it } from 'vitest'
import { socialLinks } from './socials'

describe('socialLinks', () => {
  it('names the platforms the way they are written', () => {
    expect(
      socialLinks([
        { platform: 'github', url: 'https://github.com/someone' },
        { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/someone/' },
      ]),
    ).toEqual([
      { platform: 'github', label: 'GitHub', url: 'https://github.com/someone' },
      { platform: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/someone/' },
    ])
  })

  it('falls back to the platform as stored, then to a generic label', () => {
    expect(socialLinks([{ platform: 'Mastodon', url: 'https://m.example/@x' }])[0].label).toBe(
      'Mastodon',
    )
    expect(socialLinks([{ url: 'https://example.com' }])[0].label).toBe('Link')
  })

  it('drops entries without a URL and tolerates missing data', () => {
    expect(socialLinks([{ platform: 'github' }, null])).toEqual([])
    expect(socialLinks(undefined)).toEqual([])
  })
})
