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
//
// `variant="chip"` is for links that sit on top of the hero's halftone field:
// bare text there lands on orange dots, and an orange hover colour vanishes
// into them. A chip carries its own near-solid backing and inverts on hover,
// so it reads the same wherever the dots fall.
const LINK = {
  plain: 'min-h-11 text-text hover:text-accent',
  chip: 'min-h-10 rounded-full border border-text/30 bg-bg/85 px-4 text-text backdrop-blur hover:border-text hover:bg-text hover:text-bg',
}

export default function SocialLinks({ socials, className = '', variant = 'plain' }) {
  const chip = variant === 'chip'
  const links = socialLinks(socials)
  if (links.length === 0) return null

  return (
    <ul
      className={`flex flex-wrap items-center ${chip ? 'gap-2.5' : 'gap-x-6 gap-y-1'} ${className}`}
    >
      {links.map((link) => {
        const Icon = ICONS[link.platform] || FiLink
        return (
          <li key={link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className={`group inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-wider transition-colors ${LINK[chip ? 'chip' : 'plain']}`}
            >
              <Icon
                aria-hidden="true"
                size={16}
                className={`shrink-0 text-accent ${chip ? 'transition-colors group-hover:text-bg' : ''}`}
              />
              <span>
                <span className={chip ? '' : 'link-underline'}>{link.label}</span>{' '}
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
