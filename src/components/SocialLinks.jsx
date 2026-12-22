import { FiArrowUpRight, FiGithub, FiLink, FiLinkedin, FiTwitter } from 'react-icons/fi'
import { socialLinks } from '../lib/socials'

const ICONS = {
  github: FiGithub,
  linkedin: FiLinkedin,
  twitter: FiTwitter,
  x: FiTwitter,
}

// Profile links with their names written out. Icon-only buttons in the footer
// were the only way to reach GitHub and LinkedIn; a reader looking for either
// should find the word.
export default function SocialLinks({ socials, className = '' }) {
  const links = socialLinks(socials)
  if (links.length === 0) return null

  return (
    <ul className={`flex flex-wrap items-center gap-x-6 gap-y-1 ${className}`}>
      {links.map((link) => {
        const Icon = ICONS[link.platform] || FiLink
        return (
          <li key={link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex min-h-11 items-center gap-2 font-mono text-xs font-medium uppercase tracking-wider text-text transition-colors hover:text-accent"
            >
              <Icon aria-hidden="true" size={16} className="shrink-0 text-accent" />
              <span>
                <span className="link-underline">{link.label}</span>{' '}
                <span className="sr-only">profile (opens in a new tab)</span>
              </span>
              <FiArrowUpRight
                aria-hidden="true"
                size={13}
                className="opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </li>
        )
      })}
    </ul>
  )
}
