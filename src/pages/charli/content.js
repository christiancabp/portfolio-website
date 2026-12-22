import {
  FiCpu,
  FiEye,
  FiHeart,
  FiHome,
  FiSliders,
  FiMessageCircle,
  FiMic,
  FiMonitor,
  FiServer,
  FiShield,
  FiSmartphone,
  FiSun,
  FiVideo,
} from 'react-icons/fi'

// Everything on /charli is public, while the repo is private. Keep it public-safe:
// no addresses, IPs, usernames, camera placement or device inventory. The one
// deliberate exception is the build's own parts list (STACK's hardware row and
// HUB_PARTS): it names what CHARLI runs on, not what is installed where.

// Figures the page quotes in more than one place are written once, here, and
// every sentence and stat below is built from them so they can't drift apart.
export const FACTS = {
  liveSince: 'Feb 2026',
  tests: '500+',
  suites: 12,
  conflictErrors: '~15,000',
}

// The chat apps CHARLI answers on today, and every app it can be messaged from.
export const CHANNELS = ['WhatsApp', 'Telegram']
export const APPS = [...CHANNELS, 'an iPhone app']

// The tiers of the policy file, in the order it evaluates them.
export const POLICY_TIERS = ['allow', 'approve', 'deny']

export const STATS = [
  { value: FACTS.liveSince, label: 'live since' },
  { value: '24/7', label: 'camera recording' },
  { value: String(APPS.length), label: 'chat apps it answers on' },
  { value: FACTS.tests, label: 'automated tests' },
]

// The hero's phone demo, played top to bottom then looped.
export const CHAT = [
  { from: 'me', text: 'Charli, did a package come today?' },
  {
    from: 'charli',
    text: 'Yes, Sir. A camera saw a delivery at 2:14 pm, and nobody has picked it up yet.',
  },
  { from: 'me', text: 'Is everyone home?' },
  {
    from: 'charli',
    text: 'Madam and Milady are home. Downstairs lights are off, and every camera has recorded all day.',
  },
  { from: 'me', text: 'Turn off the cameras for an hour' },
  {
    from: 'charli',
    text: 'I can’t do that on my own. I’ve sent Approve / Deny to a parent’s phone. 🔒',
  },
]

export const CAPABILITIES = [
  {
    icon: FiMessageCircle,
    title: 'Talks to the family',
    body: `Text CHARLI on ${CHANNELS.join(' or ')} like a friend. It knows who it’s talking to: Sir, Madam, and Milady.`,
  },
  {
    icon: FiEye,
    title: 'Watches over the house',
    body: 'It knows who’s home, what the cameras saw, and whether everything is still recording. Just ask.',
  },
  {
    icon: FiShield,
    title: 'Asks before anything risky',
    body: 'For anything sensitive, CHARLI can only ask. A parent approves on their phone, or it doesn’t happen.',
  },
  {
    icon: FiHeart,
    title: 'Built with my daughter',
    body: 'A father–daughter lab for learning AI, electronics and robotics, and homework help with a lot of patience.',
  },
]

// Topology: `live` nodes are running today; the rest are planned and drawn dashed.
export const NODES = [
  {
    id: 'phones',
    label: 'Family phones',
    sub: CHANNELS.join(' · '),
    icon: FiSmartphone,
    live: true,
  },
  { id: 'voice', label: 'Voice in each room', sub: 'ask out loud', icon: FiMic, live: true },
  { id: 'hub', label: 'Desk companion', sub: 'voice · camera', icon: FiMonitor, live: true },
  { id: 'glasses', label: 'Smart glasses', sub: 'CHARLI on the go', icon: FiEye, live: false },
  { id: 'charli', label: 'CHARLI', sub: 'on a Mac mini', icon: FiCpu, live: true, core: true },
  { id: 'local', label: 'Local AI', sub: 'models at home', icon: FiServer, live: true },
  { id: 'house', label: 'Smart house hub', sub: 'Home Assistant', icon: FiHome, live: true },
  { id: 'cameras', label: 'Cameras', sub: 'recording 24/7', icon: FiVideo, live: true },
  { id: 'devices', label: 'Lights & devices', sub: 'guarded control', icon: FiSliders, live: true },
  { id: 'solar', label: 'Solar panels', sub: 'energy readings', icon: FiSun, live: true },
]

export const EDGES = [
  ['phones', 'charli'],
  ['hub', 'charli'],
  ['glasses', 'charli'],
  ['voice', 'house'],
  ['charli', 'house'],
  ['charli', 'local'],
  ['house', 'cameras'],
  ['house', 'devices'],
  ['house', 'solar'],
]

// Node centers and pill sizes in each layout's own viewBox. `widths` overrides
// the pill width for a node whose caption needs more room.
export const LAYOUTS = {
  // Voice sits above the house hub, not with the ways in, because it talks to
  // the hub directly: from the left column its wire would run behind CHARLI.
  wide: {
    viewBox: '0 0 1000 520',
    axis: 'x',
    node: { w: 188, h: 58, labelSize: 14, subSize: 10.5, iconSize: 20, iconX: 18, textX: 48 },
    core: { w: 190, h: 76, labelSize: 20 },
    pos: {
      phones: [130, 110],
      hub: [130, 260],
      glasses: [130, 410],
      charli: [430, 260],
      local: [430, 440],
      voice: [670, 80],
      house: [670, 260],
      cameras: [890, 150],
      devices: [890, 290],
      solar: [890, 430],
    },
  },
  // Phones: two columns of pills with a clear channel down the middle. A node
  // sits either in a column or on the channel, and every wire runs through open
  // space, so no pill covers another and no wire passes behind an unrelated one.
  tall: {
    viewBox: '0 0 344 662',
    axis: 'y',
    node: { w: 154, h: 54, labelSize: 12.5, subSize: 10.5, iconSize: 18, iconX: 12, textX: 36 },
    core: { w: 160, h: 64, labelSize: 17 },
    widths: { phones: 178 },
    pos: {
      phones: [172, 40],
      hub: [79, 124],
      glasses: [265, 124],
      charli: [172, 238],
      voice: [79, 342],
      local: [265, 342],
      house: [172, 442],
      cameras: [79, 542],
      devices: [265, 542],
      solar: [172, 624],
    },
  },
}

// `live` marks the one stage that is running today; the others are plans.
export const HORIZON = [
  {
    stage: 'Live now',
    live: true,
    items: [
      `CHARLI on ${APPS.slice(0, -1).join(', ')} and ${APPS.at(-1)}`,
      'Knows who’s home and what the cameras saw',
      'Phone approvals for anything sensitive',
      'A desk companion that listens, thinks and talks back',
      {
        text: 'Several AI models running locally, keeping the house smart even offline',
        models: true,
      },
      'One shared memory that every CHARLI device reads and writes',
      'Cameras recording around the clock; solar on the roof',
    ],
  },
  {
    stage: 'Next up',
    items: [
      '“Hey Charli”: our own wake word, trained on the family’s voices',
      'Our own private photo library and paperwork vault, at home instead of the cloud',
    ],
  },
  {
    stage: 'On the horizon',
    feature: {
      title: 'CHARLI smart glasses',
      quote: '“Hey Charli, what am I looking at?”',
      body: 'CHARLI’s eyes and ears out in the world, through smart glasses.',
    },
    items: ['A projected workstation CHARLI can see and draw on', 'Desk robots with a CHARLI face'],
  },
]

// ── The engineering section ──────────────────────────────────────────────────

// What is mine and what is not, shown near the top of the page. Only parts the
// page itself attributes: named third-party products on one side, the code
// specific to this house on the other.
export const PROVENANCE = [
  {
    id: 'mine',
    title: 'What I wrote',
    items: [
      {
        name: 'charli-home',
        what: 'A Python MCP server: the tools that tell CHARLI about the house, and every guarded action.',
      },
      {
        name: 'The policy file',
        what: `${POLICY_TIERS.length} tiers (${POLICY_TIERS.join(', ')}) ending in a catch-all deny. The server refuses to start without it.`,
      },
      {
        name: 'Monitoring',
        what: 'A deterministic script with an external dead-man’s switch. No LLM in the alarm path.',
      },
      {
        name: 'Tests, CI and deploys',
        what: `${FACTS.tests} automated tests; ${FACTS.suites} suites run in CI on every push; deploys test, back up, then smoke-test the live agent.`,
      },
    ],
  },
  {
    id: 'shelf',
    title: 'What is off the shelf',
    items: [
      { name: 'Hermes Agent', what: 'The agent itself, running on a Mac mini.' },
      {
        name: 'Home Assistant',
        what: 'The smart-home platform, its own MCP server for everyday control, and the approval prompt on a parent’s phone.',
      },
      { name: 'Whisper + Piper', what: 'Room voice, through Home Assistant’s Assist pipeline.' },
      {
        name: 'Gemini, Claude, Ollama',
        what: 'The models: frontier models with a fallback to a local one served by Ollama; Claude on request.',
      },
    ],
  },
]

// How one sensitive request travels, and whose hands it is in at each step.
export const APPROVAL_PATH = [
  {
    where: 'Hermes Agent',
    title: 'CHARLI asks',
    body: 'Sensitive actions can only be requested. The model never holds the means to confirm one.',
  },
  {
    where: 'charli-home, its own OS account',
    title: 'The policy file decides',
    body: `Each request is matched against ${POLICY_TIERS.length} tiers: ${POLICY_TIERS.join(', ')}. Anything unlisted hits the catch-all deny.`,
  },
  {
    where: 'a parent’s phone',
    title: 'A parent approves',
    body: 'Home Assistant asks a parent to approve or deny, on their phone.',
  },
  {
    where: 'Home Assistant',
    title: 'The house acts',
    body: 'Home Assistant performs the action itself, from its own allowlist.',
  },
]

export const DECISIONS = [
  {
    title: 'Policy as code, not prompt text',
    body: `Every action my charli-home server can take on the house goes through one policy file with ${POLICY_TIERS.length} tiers (${POLICY_TIERS.join(', ')}) ending in a catch-all deny; the server refuses to start without it. Tests prove each rule.`,
  },
  {
    title: 'Out-of-band human approval',
    body: 'Sensitive actions can only be requested. The smart-home platform asks a parent to approve on their phone and performs the action itself, from its own allowlist. The model never holds the means to confirm, so a prompt injection can ask but never act.',
  },
  {
    title: 'Least privilege, enforced by the OS',
    body: 'The house tools (a Python MCP server) run in their own locked-down account with a limited-permission key the agent itself can’t read, and refuse to start with an admin key. A fully compromised agent keeps the everyday control Home Assistant gives it; it cannot read that key, and it cannot approve its own requests.',
  },
  {
    title: 'No LLM in the alarm path',
    body: 'Camera and server monitoring is a deterministic script with an external dead-man’s switch. The agent may explain an alert; it is never the alert.',
  },
  {
    title: 'Graceful model degradation',
    body: 'The agent (Hermes Agent on a Mac mini) runs a fallback chain of frontier models down to a local model served by Ollama on an M3 Max. Claude is available on request. If the laptop sleeps, everything carries on.',
  },
  {
    title: 'Tested, scanned, deployed safely',
    body: `${FACTS.suites} suites (pytest, node:test, Vitest in the real Workers runtime) run in CI on every push, with a secret scan over all of git history and a doc-link check. Deploys run the tests, back up config, then smoke-test the live agent.`,
  },
]

export const LESSONS = [
  {
    incident: 'An LLM-driven monitor reported health checks it had never actually run.',
    rule: 'Alerts are deterministic scripts with an external heartbeat.',
  },
  {
    incident:
      'The assistant went down because its primary model lived on a laptop that went offline.',
    rule: 'Every path has a cloud or rule-based fallback.',
  },
  {
    incident: 'Prepaid model credits hit $0 and the assistant silently stopped answering.',
    rule: 'Multi-provider fallback, plus a billing check that alerts on its own.',
  },
  {
    incident: `Two agents polled the same chat bot: ${FACTS.conflictErrors} conflict errors in a month.`,
    rule: 'One consumer per channel credential; cutovers are atomic.',
  },
  {
    incident: '“Only the parents can control the house” lived only in the system prompt.',
    rule: 'Rules that matter are code, with tests.',
  },
]

// The strip under the hero stats: the route into the engineering section, with
// the facts a skimming engineer should not miss. Counts come from the data above.
export const ENGINEER_FACTS = [
  {
    value: String(POLICY_TIERS.length),
    label: 'policy tiers',
    detail: `${POLICY_TIERS.join(', ')}, ending in a catch-all deny`,
  },
  {
    value: String(FACTS.suites),
    label: 'test suites in CI',
    detail: `run on every push; ${FACTS.tests} automated tests in all`,
  },
  {
    value: String(LESSONS.length),
    label: 'failures turned into rules',
    detail: `one of them: ${FACTS.conflictErrors} conflict errors in a month`,
  },
]

export const STACK = [
  { group: 'AI', items: ['Hermes Agent', 'MCP', 'Gemini', 'Claude', 'Ollama'] },
  { group: 'Code', items: ['Python', 'TypeScript', 'Node.js', 'pytest', 'Vitest'] },
  { group: 'House', items: ['Home Assistant', 'Whisper', 'Piper'] },
  { group: 'Infra', items: ['Cloudflare Workers', 'launchd', 'GitHub Actions'] },
  { group: 'Hardware', items: ['Raspberry Pi 5', 'Mac mini', 'M3 Max', 'Voice PE'] },
]

// The desk companion's orb walks this loop; the screen line under it changes too.
export const HUB_STATES = [
  { id: 'idle', label: 'Idle', line: 'Say the wake word…' },
  { id: 'listening', label: 'Listening', line: '“How’s the house?”' },
  { id: 'thinking', label: 'Thinking', line: 'Checking cameras, lights and solar…' },
  { id: 'speaking', label: 'Speaking', line: '“All quiet, Sir. The solar panels are busy today.”' },
]

export const HUB_FEATURES = [
  {
    title: 'Wake it with your voice',
    body: 'Say its wake word from across the room and it starts listening.',
  },
  {
    title: 'An orb that shows its mood',
    body: 'The glowing orb on its 7" touchscreen listens, thinks and talks, so you always know what it’s doing.',
  },
  {
    title: 'A conversation you can see',
    body: 'Everything you say and everything CHARLI answers scrolls by on screen, like a chat.',
  },
  {
    title: 'Small brain, big brain',
    body: 'The Raspberry Pi 5 on the desk handles the mic, camera, speaker and screen; the heavy thinking happens on CHARLI’s brain.',
  },
]

// Callouts on the photo of the hub's back, as % of the image (hub-inside.webp).
export const HUB_PARTS = [
  { label: 'Raspberry Pi 5', x: 45, y: 21 },
  { label: '256 GB NVMe SSD', x: 46, y: 38 },
  { label: 'Microphone', x: 80, y: 24 },
  { label: 'Touchscreen cable', x: 26, y: 50 },
  { label: 'Camera', x: 50, y: 84 },
]

// The "What models?" popover on the horizon's local-AI line. Friendly names, no
// Ollama tags; private/unrestricted models are deliberately left off.
export const LOCAL_MODELS = {
  inUse: [
    { name: 'MiniCPM5 2B', job: 'Voice in every room: fast, always loaded' },
    { name: 'Qwen3.8 27B', job: 'The house’s smarter agent' },
    { name: 'Gemma 4 26B', job: 'CHARLI’s offline brain' },
    { name: 'EmbeddingGemma 2', job: 'Searching CHARLI’s memory' },
  ],
  bench: [
    'Qwen3.6 35B-A3B',
    'Qwen3.5 9B',
    'MiniCPM5 15B',
    'Muse Glimmer 1.5 30B',
    'Nemotron 3.5',
    'MiMo v2.6 9B',
    'LFM3 Audio 2B',
    'Gemma 4 E4B',
  ],
}
