import { safeUrl } from './links'

const LABELS = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  twitter: 'Twitter',
  x: 'X',
}

// profile.socials → the links worth rendering, each with a readable label.
// The CMS stores the platform as a lower-case key ("github"); entries without
// a usable URL are dropped.
export function socialLinks(socials) {
  if (!Array.isArray(socials)) return []
  return socials
    .filter((social) => safeUrl(social?.url))
    .map((social) => {
      const platform = String(social.platform || '').toLowerCase()
      return {
        url: social.url,
        platform,
        label: LABELS[platform] || social.platform || 'Link',
      }
    })
}
