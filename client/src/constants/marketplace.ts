import type { LucideIcon } from 'lucide-react';
import {
  Globe, Server, Brain, ShieldCheck, Smartphone, Palette,
  Cloud, Container, Cpu, Code2,
  BarChart3, Wifi,
} from 'lucide-react';

// ─── Category Types ───────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: LucideIcon;
  projectCount: number;
  gradient: string;
}

export const CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'MERN Stack', slug: 'mern-stack', description: 'Full-stack web apps with MongoDB, Express, React & Node.js', icon: Globe, projectCount: 0, gradient: 'from-blue-500 to-cyan-400' },
  { id: 'cat-2', name: 'Java', slug: 'java', description: 'Enterprise-grade applications with Java & Spring Boot', icon: Code2, projectCount: 0, gradient: 'from-orange-500 to-red-500' },
  { id: 'cat-3', name: 'Python', slug: 'python', description: 'Data-driven projects with Django, Flask & FastAPI', icon: Code2, projectCount: 0, gradient: 'from-yellow-400 to-blue-500' },
  { id: 'cat-4', name: 'PHP', slug: 'php', description: 'Dynamic web solutions with Laravel & CodeIgniter', icon: Server, projectCount: 0, gradient: 'from-indigo-500 to-purple-500' },
  { id: 'cat-5', name: 'Artificial Intelligence', slug: 'ai', description: 'Intelligent systems with deep learning & NLP', icon: Brain, projectCount: 0, gradient: 'from-violet-500 to-fuchsia-500' },
  { id: 'cat-6', name: 'Machine Learning', slug: 'ml', description: 'Predictive models with scikit-learn & TensorFlow', icon: Cpu, projectCount: 0, gradient: 'from-pink-500 to-rose-500' },
  { id: 'cat-7', name: 'Data Science', slug: 'data-science', description: 'Analytics & visualisation with Pandas & Matplotlib', icon: BarChart3, projectCount: 0, gradient: 'from-emerald-500 to-teal-500' },
  { id: 'cat-8', name: 'Cyber Security', slug: 'cyber-security', description: 'Security tools, penetration testing & encryption', icon: ShieldCheck, projectCount: 0, gradient: 'from-red-500 to-orange-500' },
  { id: 'cat-9', name: 'Android', slug: 'android', description: 'Native Android apps with Kotlin & Java', icon: Smartphone, projectCount: 0, gradient: 'from-green-500 to-emerald-500' },
  { id: 'cat-10', name: 'Flutter', slug: 'flutter', description: 'Cross-platform mobile apps with Dart', icon: Smartphone, projectCount: 0, gradient: 'from-sky-400 to-blue-600' },
  { id: 'cat-11', name: 'React', slug: 'react', description: 'Modern SPAs with React 19 & Next.js', icon: Globe, projectCount: 0, gradient: 'from-cyan-400 to-blue-500' },
  { id: 'cat-12', name: 'Node.js', slug: 'nodejs', description: 'Scalable backend APIs with Express & NestJS', icon: Server, projectCount: 0, gradient: 'from-green-500 to-lime-400' },
  { id: 'cat-13', name: 'UI/UX', slug: 'ui-ux', description: 'Design systems, prototypes & responsive layouts', icon: Palette, projectCount: 0, gradient: 'from-fuchsia-500 to-pink-500' },
  { id: 'cat-14', name: 'Cloud Computing', slug: 'cloud-computing', description: 'AWS, Azure & GCP based cloud architectures', icon: Cloud, projectCount: 0, gradient: 'from-blue-500 to-indigo-500' },
  { id: 'cat-15', name: 'DevOps', slug: 'devops', description: 'CI/CD pipelines, Docker & Kubernetes workflows', icon: Container, projectCount: 0, gradient: 'from-slate-500 to-gray-700' },
  { id: 'cat-16', name: 'Internet of Things', slug: 'iot', description: 'IoT devices, sensors & embedded systems', icon: Wifi, projectCount: 0, gradient: 'from-teal-500 to-cyan-500' },
];

// ─── Project Types ────────────────────────────────────────────

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnail: string;
  technologies: string[];
  course: string;
  difficulty: Difficulty;
  features: string[];
  rating: number;
  reviewCount: number;
  price: number;
  discountPrice: number | null;
  isFeatured: boolean;
  isTrending: boolean;
  isNew: boolean;
  downloads: number;
  purchaseCount: number;
  developer: { name: string; avatar: string };
  createdAt: string;
}

// ─── Technology Showcase Types ────────────────────────────────

export interface TechShowcaseItem {
  name: string;
  gradient: string;
  textColor: string;
}

export const TECH_SHOWCASE: TechShowcaseItem[] = [
  { name: 'React', gradient: 'from-cyan-500 to-blue-500', textColor: 'text-cyan-400' },
  { name: 'TypeScript', gradient: 'from-blue-500 to-blue-700', textColor: 'text-blue-400' },
  { name: 'Node.js', gradient: 'from-green-500 to-emerald-600', textColor: 'text-green-400' },
  { name: 'Express', gradient: 'from-gray-400 to-gray-600', textColor: 'text-gray-300' },
  { name: 'MongoDB', gradient: 'from-green-400 to-green-600', textColor: 'text-green-400' },
  { name: 'Python', gradient: 'from-yellow-400 to-blue-500', textColor: 'text-yellow-400' },
  { name: 'Java', gradient: 'from-orange-500 to-red-600', textColor: 'text-orange-400' },
  { name: 'PHP', gradient: 'from-indigo-400 to-purple-600', textColor: 'text-indigo-400' },
  { name: 'Flutter', gradient: 'from-sky-400 to-blue-600', textColor: 'text-sky-400' },
  { name: 'Android', gradient: 'from-green-400 to-teal-500', textColor: 'text-green-400' },
  { name: 'AI', gradient: 'from-violet-500 to-purple-600', textColor: 'text-violet-400' },
  { name: 'ML', gradient: 'from-pink-500 to-rose-600', textColor: 'text-pink-400' },
  { name: 'Data Science', gradient: 'from-teal-400 to-emerald-600', textColor: 'text-teal-400' },
  { name: 'Cloud', gradient: 'from-blue-400 to-indigo-600', textColor: 'text-blue-400' },
  { name: 'Docker', gradient: 'from-blue-400 to-cyan-600', textColor: 'text-blue-400' },
  { name: 'Git', gradient: 'from-orange-500 to-red-500', textColor: 'text-orange-400' },
  { name: 'Tailwind CSS', gradient: 'from-teal-400 to-cyan-500', textColor: 'text-teal-400' },
];

// Helper for generating placeholder gradient thumbnails
export function getProjectGradient(index: number): string {
  const gradients = [
    'from-slate-900 via-slate-950 to-slate-900 border-b border-slate-800',
    'from-slate-850 via-slate-900 to-slate-850 border-b border-slate-800',
    'from-slate-900 to-slate-950 border-b border-slate-800',
    'from-slate-950 to-slate-900 border-b border-slate-800',
    'from-slate-800 via-slate-900 to-slate-950 border-b border-slate-800',
    'from-slate-900 to-slate-850 border-b border-slate-800',
    'from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800',
    'from-slate-900 via-slate-850 to-slate-900 border-b border-slate-800',
  ];
  return gradients[index % gradients.length];
}
