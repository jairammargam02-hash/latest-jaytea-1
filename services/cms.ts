import { ContentPage, BlogPost, SEOConfig } from '../types';
import { INITIAL_PAGES, INITIAL_BLOGS, INITIAL_SEO_DEFAULTS } from '../constants';

// Keys for LocalStorage
const STORAGE_KEYS = {
  PAGES: 'jaytea_pages',
  BLOGS: 'jaytea_blogs',
  REVIEWS: 'jaytea_reviews'
};

// Helper to initialize storage if empty
const initStorage = () => {
  if (!localStorage.getItem(STORAGE_KEYS.PAGES)) {
    localStorage.setItem(STORAGE_KEYS.PAGES, JSON.stringify(INITIAL_PAGES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BLOGS)) {
    localStorage.setItem(STORAGE_KEYS.BLOGS, JSON.stringify(INITIAL_BLOGS));
  }
};

export const CMSService = {
  // --- Pages ---
  getAllPages: (): ContentPage[] => {
    initStorage();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PAGES) || '[]');
  },

  getPageBySlug: (slug: string): ContentPage | undefined => {
    const pages = CMSService.getAllPages();
    return pages.find(p => p.slug === slug);
  },

  savePage: (page: ContentPage): void => {
    const pages = CMSService.getAllPages();
    const index = pages.findIndex(p => p.id === page.id);
    if (index >= 0) {
      // Update existing
      pages[index] = { ...page, lastUpdated: new Date().toISOString() };
    } else {
      // Create new
      pages.push({ ...page, lastUpdated: new Date().toISOString() });
    }
    localStorage.setItem(STORAGE_KEYS.PAGES, JSON.stringify(pages));
  },

  deletePage: (pageId: string): void => {
    let pages = CMSService.getAllPages();
    pages = pages.filter(p => p.id !== pageId);
    localStorage.setItem(STORAGE_KEYS.PAGES, JSON.stringify(pages));
  },

  createEmptyPage: (): ContentPage => {
    return {
      id: `p-${Date.now()}`,
      slug: '/new-page',
      title: 'Untitled Page',
      content: '<h1>New Page</h1><p>Start editing content...</p>',
      coverImage: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80',
      isPublished: false,
      lastUpdated: new Date().toISOString(),
      seo: { ...INITIAL_SEO_DEFAULTS, title: "New Page | JAYTEA" }
    };
  },

  updatePageSEO: (pageId: string, seo: SEOConfig): void => {
    const pages = CMSService.getAllPages();
    const index = pages.findIndex(p => p.id === pageId);
    if (index >= 0) {
      pages[index].seo = seo;
      localStorage.setItem(STORAGE_KEYS.PAGES, JSON.stringify(pages));
    }
  },

  // --- Blogs ---
  getAllBlogs: (includeDrafts = false): BlogPost[] => {
    initStorage();
    const blogs: BlogPost[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.BLOGS) || '[]');
    return includeDrafts ? blogs : blogs.filter(b => b.status === 'published');
  },

  getBlogBySlug: (slug: string): BlogPost | undefined => {
    const blogs = CMSService.getAllBlogs(true);
    return blogs.find(b => b.slug === slug);
  },

  saveBlog: (post: BlogPost): void => {
    const blogs = CMSService.getAllBlogs(true);
    const index = blogs.findIndex(b => b.id === post.id);
    if (index >= 0) {
      blogs[index] = post;
    } else {
      blogs.push(post);
    }
    localStorage.setItem(STORAGE_KEYS.BLOGS, JSON.stringify(blogs));
  },

  deleteBlog: (id: string): void => {
    let blogs = CMSService.getAllBlogs(true);
    blogs = blogs.filter(b => b.id !== id);
    localStorage.setItem(STORAGE_KEYS.BLOGS, JSON.stringify(blogs));
  },

  createEmptyBlog: (): BlogPost => {
    return {
      id: `b-${Date.now()}`,
      slug: 'new-blog-post',
      title: 'New Blog Post',
      excerpt: 'A short summary of the post...',
      content: '<p>Write your article here...</p>',
      category: 'Uncategorized',
      author: 'Admin',
      publishDate: new Date().toISOString(),
      status: 'draft',
      seo: { ...INITIAL_SEO_DEFAULTS, title: "New Post | JAYTEA Blog" },
      coverImage: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80'
    };
  }
};