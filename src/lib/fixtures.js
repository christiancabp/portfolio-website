// Dev-only fallback content (used by useContent when Sanity is empty in dev).
// Kept in step with backend_sanity/scripts/seed.js and seed.md.
// Project cards use screenshots in /public/images/projects; skill icons are
// rendered from react-icons in the Skills component (no image files needed).
const spaceAssault = '/images/projects/space-assault.png'
const hangman3d = '/images/projects/hangman-3d.png'
const ragingSea = '/images/projects/raging-sea.png'
const charli = '/images/projects/charli.png'
const novalife = '/images/projects/novalife.png'

export const profileFixture = {
  name: 'Christian Bermeo',
  title: 'Software Engineer',
  tagline: 'I build fast, production-ready web and mobile apps — end to end.',
  bio: 'Full-stack software engineer focused on clean, performant React front-ends and pragmatic, well-tested back-ends. The details matter to me.',
  email: 'hello@cbermeo.com',
  resumeUrl: '/resume/Christian%20Bermeo%20Resume%202026.pdf',
  socials: [
    { platform: 'github', url: 'https://github.com/christiancabp' },
    { platform: 'linkedin', url: 'https://www.linkedin.com/in/christian-bermeo-679023185/' },
  ],
}

export const aboutsFixture = [
  {
    title: 'Front-end',
    description:
      'React, Next.js, TailwindCSS, TypeScript, component systems, and accessible, responsive UI.',
  },
  {
    title: 'Back-end',
    description:
      'Node.js, Django, Python, SQL databases, caching, data modeling, and microservices.',
  },
  { title: 'Tools', description: 'Git, Docker, OpenClaw, Claude Code, and AWS cloud services.' },
]

export const experiencesFixture = [
  {
    role: 'Software Engineer',
    company: 'Premier Consulting Integration (PCI)',
    companyUrl: 'https://www.pci.us',
    location: 'Remote',
    startDate: '2022-09-01',
    endDate: null,
    current: true,
    highlights: [
      'Built full-stack features from design to production across React front ends, secure REST APIs in Node.js/Express and Python/Django services, and AWS infrastructure.',
      'Architected and published a shared UI component library with React, Tailwind and Storybook on GitHub Packages, used across multiple React products to keep them visually consistent.',
      'Integrated third-party financial services, including Plaid and Stripe, for banking and payment workflows.',
      'Maintained Docker-based CI/CD pipelines with GitHub Actions.',
      'Led full-stack feature implementations end to end in a cross-functional Agile team.',
    ],
    logo: null,
  },
  {
    role: 'Wheeled Vehicle Mechanic (91B)',
    company: 'New York Army National Guard',
    companyUrl: '',
    location: 'NY',
    startDate: '2015-07-01',
    endDate: '2022-07-01',
    current: false,
    highlights: [
      'Served seven years in the New York Army National Guard while working full time as a civilian.',
      'Completed Basic Training and Advanced Individual Training (AIT) at the U.S. Army Ordnance School, Fort Lee, VA, graduating with honors.',
      'New York Joint Task Force COVID-19 mission (Dec 2020 to Aug 2021): provided operational support at the Jones Beach vaccination site and alternate care facility, managing patient routing logistics and ensuring compliance across a high-volume, time-critical operation.',
    ],
    logo: null,
  },
]

// `featured: false` marks a project as secondary (a missing value counts as
// featured); `status` is a short badge on the card.
export const projectsFixture = [
  {
    title: 'C.H.A.R.L.I.',
    description:
      "A self-hosted, JARVIS-style AI assistant that runs my smart home: answers the family on WhatsApp and Telegram, reads the house through a guarded MCP server, and needs a parent's phone approval for anything sensitive.",
    image: charli,
    projectLink: '/charli',
    codeLink: '',
    tags: ['Python', 'MCP', 'Home Assistant', 'AI Agents', 'TypeScript'],
    featured: true,
  },
  {
    title: 'NovaLife',
    description:
      'An AI photo calorie tracker that gets international food right, starting with Latin American cuisine: snap your plate, or find what to cook with what you have. Bilingual (ES/EN), coming to iPhone and Android.',
    image: novalife,
    projectLink: 'https://novalife.fit',
    codeLink: '',
    tags: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'Next.js', 'AI'],
    featured: true,
    status: 'In development',
  },
  {
    title: 'Space Assault',
    description:
      'A 3D arcade shooter reimagining Space Invaders, rendered in the browser with WebGL.',
    image: spaceAssault,
    projectLink: 'https://space-assault.vercel.app',
    codeLink: 'https://github.com/christiancabp/space-assault',
    tags: ['Three.js', 'React', 'TypeScript', 'Shaders', 'Game'],
    featured: true,
  },
  {
    title: 'Hangman 3D',
    description: 'A playful 3D take on the classic Hangman word game.',
    image: hangman3d,
    projectLink: 'https://hangman-3d.vercel.app',
    codeLink: 'https://github.com/christiancabp/Hangman-3D',
    tags: ['Three.js', 'React', 'TypeScript', 'Game'],
    featured: false,
  },
  {
    title: 'Raging Sea',
    description:
      "A real-time animated ocean surface driven by GLSL vertex & fragment shaders, built while following Bruno Simon's Three.js Journey course.",
    image: ragingSea,
    projectLink: 'https://raging-sea-snowy.vercel.app',
    codeLink: 'https://github.com/christiancabp/RagingSea-threeJS',
    tags: ['Three.js', 'JavaScript', 'Shaders'],
    featured: false,
  },
]

const skill = (name, category) => ({ name, category })
export const skillsFixture = [
  skill('React', 'Frontend'),
  skill('Next.js', 'Frontend'),
  skill('TailwindCSS', 'Frontend'),
  skill('TypeScript', 'Frontend'),
  skill('JavaScript', 'Frontend'),
  skill('HTML', 'Frontend'),
  skill('CSS', 'Frontend'),
  skill('Three.js', 'Frontend'),
  skill('React Native', 'Frontend'),
  skill('Expo', 'Frontend'),
  skill('Node.js', 'Backend'),
  skill('Python', 'Backend'),
  skill('Django', 'Backend'),
  skill('SQL', 'Backend'),
  skill('MongoDB', 'Backend'),
  skill('PostgreSQL', 'Backend'),
  skill('Redis', 'Backend'),
  skill('AWS', 'Backend'),
  skill('Git', 'Tools'),
  skill('Docker', 'Tools'),
  skill('OpenClaw', 'Tools'),
  skill('Claude Code', 'Tools'),
  skill('Local AI', 'Tools'),
  skill('DevOps', 'Tools'),
  skill('CI/CD', 'Tools'),
]

export const educationFixture = [
  {
    school: 'New Jersey Institute of Technology (NJIT)',
    degree: 'B.S.',
    field: 'Computer Science',
    location: '',
    startDate: '2026-09-01',
    endDate: '2029-05-01',
    description:
      'Completing this degree while working full time. Focus on Artificial Intelligence & Robotics. Expected graduation May 2029.',
    logo: null,
  },
  {
    school: 'LaGuardia Community College (LAGCC)',
    degree: 'A.S.',
    field: 'Computer Science',
    location: '',
    startDate: null,
    endDate: '2026-05-01',
    description: 'Focus on Computer Science.',
    logo: null,
  },
]
