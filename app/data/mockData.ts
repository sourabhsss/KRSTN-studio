export interface Project {
  id: string;
  title: string;
  category: string;
  year: string;
  imageUrl: string;
  accentColor: string;
}

export interface Stat {
  value: number;
  suffix: string;
  label: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface Service {
  number: string;
  title: string;
  description: string;
  tags: string[];
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
}

export const projects: Project[] = [
  {
    id: '01',
    title: 'Phantom Interface',
    category: 'Interaction Design',
    year: '2025',
    imageUrl: 'https://picsum.photos/seed/dark-arc/800/1060',
    accentColor: '#4466ff',
  },
  {
    id: '02',
    title: 'Aura Experience',
    category: 'WebGL · Three.js',
    year: '2025',
    imageUrl: 'https://picsum.photos/seed/dark-moon/800/1060',
    accentColor: '#ff2244',
  },
  {
    id: '03',
    title: 'Obsidian System',
    category: 'Brand Identity',
    year: '2024',
    imageUrl: 'https://picsum.photos/seed/dark-lava/800/1060',
    accentColor: '#22ddaa',
  },
  {
    id: '04',
    title: 'Cipher Visual',
    category: 'Digital Campaign',
    year: '2024',
    imageUrl: 'https://picsum.photos/seed/dark-ash/800/1060',
    accentColor: '#ffaa22',
  },
  {
    id: '05',
    title: 'Nebula App',
    category: 'Product Design',
    year: '2024',
    imageUrl: 'https://picsum.photos/seed/dark-void/800/1060',
    accentColor: '#aa44ff',
  },
];

export const stats: Stat[] = [
  { value: 20, suffix: '+', label: 'Years of Excellence' },
  { value: 380, suffix: '+', label: 'Projects Delivered' },
  { value: 47, suffix: '', label: 'Awards Won' },
  { value: 32, suffix: '', label: 'Global Clients' },
];

export const services: Service[] = [
  {
    number: '01',
    title: 'Interactive WebGL',
    description: 'Building immersive three-dimensional web experiences that blur the line between product and digital art.',
    tags: ['THREE.JS', 'GLSL', 'CANVAS'],
  },
  {
    number: '02',
    title: 'Brand Identity',
    description: 'Visual systems that carry weight — logos, type, motion language, and brand books built to endure.',
    tags: ['VISUAL SYSTEMS', 'MOTION'],
  },
  {
    number: '03',
    title: 'Product Design',
    description: 'Interfaces grounded in human behaviour, refined through relentless iteration, shipped with precision.',
    tags: ['UX', 'PROTOTYPING', 'UI'],
  },
  {
    number: '04',
    title: 'Digital Campaign',
    description: 'Multi-channel visual storytelling that converts fleeting attention into lasting loyalty.',
    tags: ['CONTENT', 'STRATEGY'],
  },
  {
    number: '05',
    title: 'Creative Direction',
    description: 'Strategic vision and aesthetic leadership — from initial brief to final pixel, we own the craft.',
    tags: ['CONCEPT', 'ART DIRECTION'],
  },
];

export const testimonials: Testimonial[] = [
  {
    quote: 'KRSTN redefined what we thought digital could feel like. The experience they crafted left our users genuinely speechless.',
    author: 'Sarah Chen',
    role: 'Chief Product Officer',
    company: 'Axis Labs',
  },
  {
    quote: 'The work elevated our brand beyond recognition. Their obsession with craft is unlike anything we\'ve encountered.',
    author: 'Marcus Reid',
    role: 'CEO',
    company: 'Novalux',
  },
  {
    quote: 'Obsessive attention to craft, exceptional on delivery. KRSTN turned our vision into something we didn\'t know was possible.',
    author: 'Lena Weber',
    role: 'Chief Marketing Officer',
    company: 'Drift Systems',
  },
];

export const processSteps: ProcessStep[] = [
  {
    number: '01',
    title: 'Discover',
    description: 'Deep immersion into your world — brand essence, audience behaviour, and competitive landscape.',
  },
  {
    number: '02',
    title: 'Design',
    description: 'Translating raw insight into visual language. Motion, form, and feeling crafted with intention.',
  },
  {
    number: '03',
    title: 'Build',
    description: 'Engineering the impossible. Every pixel rendered, every interaction finely tuned for the web.',
  },
  {
    number: '04',
    title: 'Launch',
    description: 'Deploying experiences that resonate, retain, and redefine what digital can feel like.',
  },
];
