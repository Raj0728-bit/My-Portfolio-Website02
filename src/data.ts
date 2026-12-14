// ─────────────────────────────────────────────────────────────
//  All portfolio content lives here. Edit freely.
// ─────────────────────────────────────────────────────────────
export const profile = {
  first: 'RAJ',
  full: 'Raj Rawat',
  role: 'Full-Stack Developer',
  roleLines: ['Full-Stack', 'Developer.'] as [string, string],
  tagline:
    'I build fast, AI-powered products with React, Node.js and modern backends. From policy intelligence to live release risk dashboards, I turn complex ideas into clean software.',
  email: 'officialraj0728@gmail.com',
  github: 'https://github.com/Raj0728-bit',
  linkedin: 'https://www.linkedin.com/in/raj-rawat-460b1037b',
  resume: 'resume.pdf',
  year: 2026,
}

export const about = {
  manifesto:
    'Systems-minded builder who loves shipping. I turn messy problems into products people actually use. I enjoy designing clean APIs, solving hard DSA problems, and building AI features that feel effortless.',
  highlightWords: ['shipping.', 'products', 'AI', 'APIs,'],
  stats: [
    { value: 8.1, decimals: 2, prefix: '', suffix: '', label: 'GPA / 10' },
    { value: 500, decimals: 0, prefix: '', suffix: '+', label: 'Problems solved' },
    { value: 18, decimals: 0, prefix: '#', suffix: '', label: 'Global finalist' },
  ],
}

export const projects = [
  {
    no: '01',
    name: 'PolicyGuard AI',
    kind: 'AI · Compliance',
    desc: 'AI engine that audits privacy policies and contracts, then scores exposure risk.',
    tech: ['React', 'Node.js', 'OpenAI', 'MongoDB'],
    link: 'https://github.com/Raj0728-bit',
    visual: 'gauge' as const,
  },
  {
    no: '02',
    name: 'Ario.pay',
    kind: 'Payment Gateway',
    desc: 'Ario.pay is a digital payment gateway built for fast, reliable checkout and settlement.',
    tech: ['React', 'FastAPI', 'scikit-learn', 'PostgreSQL'],
    link: 'https://github.com/Raj0728-bit',
    visual: 'payment' as const,
  },
]

export const journeyRange = { start: 2025, end: 2028 }

export const journey = [
  {
    year: '2026',
    title: 'HackerRank',
    org: 'CodeXChallenge',
  },
  {
    year: '2026',
    title: 'Certification',
    org: 'Gemini Certified Student',
  },
]

export const skills = [
  'React', 'Node.js', 'TypeScript', 'Python', 'Java', 'C++', 'SQL', 'Express',
  'FastAPI', 'MongoDB', 'PostgreSQL', 'Redis', 'Docker', 'Git', 'OpenAI', 'Go',
  'JavaScript', 'C',
]

export const achievements = [
  { n: 200, s: '+', label: 'LeetCode' },
  { n: 120, s: '+', label: 'Codeforces' },
  { n: 50, s: '+', label: 'GeeksforGeeks' },
  { n: 20, s: '★', label: 'HackerRank stars' },
]

export const certs = [
  { t: 'Azure Fundamentals', o: 'Microsoft' },
  { t: 'Introduction to MS Excel', o: 'Microsoft' },
  { t: 'Machine Learning using Python', o: 'Skillup' },
  { t: 'Introduction to Data Analytics', o: 'Simplilearn' },
  { t: 'CodeXChallenge', o: 'HackerRank' },
  { t: 'Ethical Hacker 101', o: 'Skillup' },
  { t: 'Power BI for Beginners', o: 'Microsoft' },
  { t: 'Job Role in Cloud', o: 'AWS Training & Certification' },
]
