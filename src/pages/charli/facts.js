// The few facts about CHARLI that are shown outside the case study too (the
// home page's project card animates them). Kept apart from content.js, which
// imports the page's icons, so the home page loads these lines and not the
// whole case study. content.js re-exports both.

// Figures quoted in more than one place are written once, here; every
// sentence and stat that uses them is built from this, so they can't drift apart.
export const FACTS = {
  liveSince: 'Feb 2026',
  tests: '500+',
  suites: 12,
  conflictErrors: '~15,000',
}

// The desk companion's states, with the demo line each one shows.
export const HUB_STATES = [
  { id: 'idle', label: 'Idle', line: 'Say the wake word…' },
  { id: 'listening', label: 'Listening', line: '“How’s the house?”' },
  { id: 'thinking', label: 'Thinking', line: 'Checking cameras, lights and solar…' },
  { id: 'speaking', label: 'Speaking', line: '“All quiet, Sir. The solar panels are busy today.”' },
]
