export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  CONTENT_ADMIN = 'CONTENT_ADMIN',
  GUEST = 'GUEST'
}

export interface SEOConfig {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl?: string;
  noIndex: boolean;
  
  // Open Graph (Facebook/LinkedIn)
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;

  // Twitter Card
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  
  // Advanced
  author?: string;
  jsonLd?: string;
}

export interface ContentPage {
  id: string;
  slug: string;
  title: string;
  content: string; // HTML or Markdown
  coverImage?: string; // Hero/OG Image
  isPublished: boolean;
  seo: SEOConfig;
  lastUpdated: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  publishDate: string;
  status: 'draft' | 'published';
  seo: SEOConfig;
  coverImage: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  approved: boolean;
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  name: string;
}

export interface FormSubmission {
  id: string;
  type: 'contact' | 'franchise';
  data: any;
  date: string;
  status: 'new' | 'read';
}