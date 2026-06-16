export type PostStatus = "draft" | "published";

export type SectionType = "heading" | "paragraph" | "quote" | "image" | "checklist";

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface ContentSection {
  id: string;
  type: SectionType;
  text?: string;
  level?: 1 | 2 | 3;
  imageData?: string;
  imageAlt?: string;
  items?: ChecklistItem[];
}

export interface ReferenceLink {
  id: string;
  label: string;
  url: string;
}

export interface BlogPost {
  id: string;
  userId: string;
  title: string;
  slug: string;
  author: string;
  category: string;
  tags: string[];
  excerpt: string;
  coverImage?: string;
  coverAlt?: string;
  sections: ContentSection[];
  links: ReferenceLink[];
  status: PostStatus;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  password: string; // simulated, frontend-only
  avatar?: string;
  bio?: string;
  website?: string;
  createdAt: string;
}

export type Theme = "light" | "dark" | "system";
