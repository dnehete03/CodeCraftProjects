import { api } from '../services/api';

export interface AIGeneratedResult<T = any> {
  success: boolean;
  data: T;
  provider: 'gemini' | 'openai' | 'fallback' | 'cache';
  cached: boolean;
}

export interface AIDescriptionResult {
  shortDescription: string;
  description: string;
}

export interface AISummaryResult {
  summary: string;
  highlights: string[];
  learningOutcomes: string[];
  skillsCovered: string[];
}

export interface AISeoResult {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  ogTitle: string;
  ogDescription: string;
  twitterCard: string;
}

export interface AICategoryResult {
  category: string;
  subCategory: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Enterprise';
  reasoning: string;
}

export interface AITechStackResult {
  technologies: string[];
  programmingLanguage: string[];
  frameworks: string[];
  database: string[];
  cloudPlatform: string[];
  tools: string[];
}

export interface AIFeaturesResult {
  features: string[];
  requirements: string[];
  futureScope: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export interface AIDocumentationResult {
  apiDocumentationSummary: string;
  databaseSummary: string;
  architectureSummary: string;
  deploymentNotes: string;
  changelogTemplate: string;
}

export interface AICompletePackageResult {
  title: string;
  shortDescription: string;
  description: string;
  category: string;
  subCategory: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Enterprise';
  technologies: string[];
  features: string[];
  requirements: string[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  tags: string[];
  readme: string;
  learningOutcomes: string[];
  skillsCovered: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export const AIAPI = {
  generateDescription: async (payload: { title: string; technologies?: string[]; rawDetails?: string; projectId?: string }) => {
    const res = await api.post<AIGeneratedResult<AIDescriptionResult>>('/ai/project/description', payload);
    return res.data;
  },

  generateSummary: async (payload: { title: string; description?: string; projectId?: string }) => {
    const res = await api.post<AIGeneratedResult<AISummaryResult>>('/ai/project/summary', payload);
    return res.data;
  },

  generateReadme: async (payload: { title: string; technologies?: string[]; description?: string; projectId?: string }) => {
    const res = await api.post<AIGeneratedResult<string>>('/ai/project/readme', payload);
    return res.data;
  },

  generateSeo: async (payload: { title: string; shortDescription?: string; category?: string; projectId?: string }) => {
    const res = await api.post<AIGeneratedResult<AISeoResult>>('/ai/project/seo', payload);
    return res.data;
  },

  generateTags: async (payload: { title: string; technologies?: string[]; category?: string; projectId?: string }) => {
    const res = await api.post<AIGeneratedResult<{ tags: string[] }>>('/ai/project/tags', payload);
    return res.data;
  },

  generateCategory: async (payload: { title: string; technologies?: string[]; description?: string; projectId?: string }) => {
    const res = await api.post<AIGeneratedResult<AICategoryResult>>('/ai/project/category', payload);
    return res.data;
  },

  generateTechStack: async (payload: { title: string; rawInput?: string; projectId?: string }) => {
    const res = await api.post<AIGeneratedResult<AITechStackResult>>('/ai/project/techstack', payload);
    return res.data;
  },

  generateFeatures: async (payload: { title: string; technologies?: string[]; rawDetails?: string; projectId?: string }) => {
    const res = await api.post<AIGeneratedResult<AIFeaturesResult>>('/ai/project/features', payload);
    return res.data;
  },

  generateDocumentation: async (payload: { title: string; technologies?: string[]; projectId?: string }) => {
    const res = await api.post<AIGeneratedResult<AIDocumentationResult>>('/ai/project/documentation', payload);
    return res.data;
  },

  generateCompletePackage: async (payload: { title: string; technologies?: string[]; category?: string; details?: string; projectId?: string }) => {
    const res = await api.post<AIGeneratedResult<AICompletePackageResult>>('/ai/project/complete', payload);
    return res.data;
  },

  getHistory: async (limit?: number) => {
    const res = await api.get('/ai/history', { params: { limit } });
    return res.data.data;
  },
};
