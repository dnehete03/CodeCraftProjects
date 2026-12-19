export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  projectCount?: number;
}

export interface ProjectUser {
  _id?: string;
  name?: string;
  fullName?: string;
  avatar?: string;
}

export interface Project {
  _id: string;
  id?: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  thumbnail?: string;
  images?: string[];
  zipFile?: string;
  technologies: string[];
  features?: string[];
  requirements?: string[];
  price: number;
  discountPrice?: number | null;
  status?: 'Draft' | 'Published';
  featured?: boolean;
  isTrending?: boolean;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  course?: string;
  views?: number;
  downloads?: number;
  purchaseCount?: number;
  rating?: number;
  reviewCount?: number;
  category: Category | string;
  createdBy?: ProjectUser | string;
  version?: string;
  releaseNotes?: string;
  releaseDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectQueryParams {
  q?: string;
  category?: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  tech?: string;
  minPrice?: number;
  maxPrice?: number;
  priceStatus?: 'free' | 'paid';
  isFeatured?: boolean;
  isTrending?: boolean;
  sort?:
    | 'newest'
    | 'oldest'
    | 'price-low'
    | 'price-high'
    | 'rating'
    | 'popular'
    | 'best-selling'
    | 'highest-rated'
    | 'most-downloaded'
    | 'recently-updated';
  limit?: number;
  page?: number;
}

export interface ProjectListResponse {
  projects: Project[];
  total: number;
  pages: number;
  currentPage: number;
}

