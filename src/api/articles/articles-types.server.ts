export type ArticleResponse = {
  id: string;
  slug: string;
  title: string;
  content: string;
  status: 'DRAFT' | 'PUBLISHED';
  coverImage: string | null;
  metaDescription: string | null;
  excerpt: string | null;
  author: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  comments: Comment[];
};

export type Comment = {
  id: string;
  articleId: string;
  userId: string;
  author: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateArticleDto = {
  title: string;
  slug: string;
  content: string;
  status?: 'DRAFT' | 'PUBLISHED';
  coverImage?: string | null;
  metaDescription?: string | null;
  excerpt?: string | null;
  author?: string | null;
  tags?: string[];
};

export type UpdateArticleDto = Partial<CreateArticleDto>;
