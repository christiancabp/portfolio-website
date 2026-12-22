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
// no addresses, IPs, usernames, camera placement or device inventory.

export const STATS = [
  { value: 'Feb 2026', label: 'live since' },
  { value: '24/7', label: 'watching the house' },
  { value: '3', label: 'chat apps it answers on' },
  { value: '500+', label: 'automated tests' },
]

// The hero's phone demo, played top to bottom then looped.
export const CHAT = [
  { from: 'me', text: 'Charli, is there a package at the door?' },
  {
    from: 'charli',
    text: 'Yes, Sir. The front camera saw a delivery at 2:14 pm, and it’s still on the porch.',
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
    body: 'Text CHARLI on WhatsApp or Telegram like a friend. It knows who it’s talking to: Sir, Madam, and Milady.',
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

// Topology: `live` nodes are running today; the rest are on the way.
export const NODES = [
  {
    id: 'phones',
    label: 'Family phones',
    sub: 'WhatsApp · Telegram',
    icon: FiSmartphone,
    live: true,
  },
  { id: 'voice', label: 'Voice in each room', sub: '“Hey Charli”', icon: FiMic, live: true },
  { id: 'hub', label: 'Desk companion', sub: 'voice · camera', icon: FiMonitor, live: true },
  { id: 'glasses', label: 'Smart glasses', sub: 'CHARLI on the go', icon: FiEye, live: false },
  { id: 'charli', label: 'CHARLI', sub: 'on a Mac mini', icon: FiCpu, live: true, core: true },
  { id: 'local', label: 'Local AI', sub: 'models at home', icon: FiServer, live: true },
  { id: 'house', label: 'Smart house hub', sub: 'Home Assistant', icon: FiHome, live: true },
  { id: 'cameras', label: 'Cameras', sub: 'recording 24/7', icon: FiVideo, live: true },
  { id: 'devices', label: 'Lights & devices', sub: 'parent-approved', icon: FiSliders, live: true },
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

// Node centers in each layout's own viewBox.
export const LAYOUTS = {
  wide: {
    viewBox: '0 0 1000 520',
    axis: 'x',
    pos: {
      phones: [130, 70],
      voice: [130, 190],
      hub: [130, 330],
      glasses: [130, 450],
      charli: [440, 260],
      local: [440, 440],
      house: [690, 260],
      cameras: [890, 120],
      devices: [890, 260],
      solar: [890, 400],
    },
  },
  tall: {
    viewBox: '0 0 360 800',
    axis: 'y',
    pos: {
      phones: [92, 50],
      voice: [268, 50],
      hub: [92, 150],
      glasses: [268, 150],
      charli: [180, 300],
      local: [268, 420],
      house: [130, 540],
      cameras: [70, 720],
      devices: [180, 720],
      solar: [290, 720],
    },
  },
}

export const HORIZON = [
  {
    stage: 'Live now',
    items: [
      'CHARLI on WhatsApp, Telegram and an iPhone app',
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
      body: 'CHARLI’s eyes and ears out in the world, through smart glasses and a phone app.',
    },
    items: ['A projected workstation CHARLI can see and draw on', 'Desk robots with a CHARLI face'],
  },
]

// ── The "for engineers" deep dive ────────────────────────────────────────────

export const DECISIONS = [
  {
    title: 'Policy as code, not prompt text',
    body: 'Every action CHARLI can take on the house goes through one policy file with three tiers (allow, approve, deny) ending in a catch-all deny; the server refuses to start without it. Tests prove each rule.',
  },
  {
    title: 'Out-of-band human approval',
    body: 'Sensitive actions can only be requested. The smart-home platform asks a parent to approve on their phone and performs the action itself, from its own allowlist. The model never holds the means to confirm, so a prompt injection can ask but never act.',
  },
  {
    title: 'Least privilege, enforced by the OS',
    body: 'The house tools (a Python MCP server) run in their own locked-down account with a limited-permission key the agent itself can’t read, and refuse to start with an admin key. Even a fully compromised agent can’t take over the house.',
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
    body: '12 suites (pytest, node:test, Vitest in the real Workers runtime) run in CI on every push, with a secret scan over all of git history and a doc-link check. Deploys run the tests, back up config, then smoke-test the live agent.',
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
    incident: 'Two agents polled the same chat bot: ~15,000 conflict errors in a month.',
    rule: 'One consumer per channel credential; cutovers are atomic.',
  },
  {
    incident: '“Only the parents can control the house” lived only in the system prompt.',
    rule: 'Rules that matter are code, with tests.',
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
  { id: 'idle', label: 'Idle', line: 'Say “Hey Charli”…' },
  { id: 'listening', label: 'Listening', line: '“Hey Charli, how’s the house?”' },
  { id: 'thinking', label: 'Thinking', line: 'Checking cameras, lights and solar…' },
  { id: 'speaking', label: 'Speaking', line: '“All quiet, Sir. The solar panels are busy today.”' },
]

export const HUB_FEATURES = [
  {
    title: 'Wake it with your voice',
    body: 'Say “Hey Charli” from across the room and it starts listening.',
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
