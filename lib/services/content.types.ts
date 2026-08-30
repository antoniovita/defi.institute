export type TranslationRecord = {
  locale: string;
  title: string;
  subtitle?: string | null;
  content: string;
  wordCount: number;
  readingTimeMinutes: number;
};

export type ContentAuthor = { id: string; username: string; role: string };

export type ContentRecord = {
  id: string;
  tag: string;
  cover: string;
  published: boolean;
  featured: boolean;
  views: number;
  defaultLocale: string;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
  author: ContentAuthor;
  translations: TranslationRecord[];
};

export type ContentListFilter = {
  tag?: string;
  authorId?: string;
  published?: boolean;
  featured?: boolean;
  searchQuery?: string;
  searchLocale?: string;
  orderBy: "views" | "createdAt";
  direction: "asc" | "desc";
  take: number;
  skip: number;
};

export type ContentCreateInput = {
  tag: string;
  cover: string;
  published: boolean;
  authorId: string;
  locale: string;
  title: string;
  subtitle?: string;
  content: string;
  wordCount: number;
  readingTimeMinutes: number;
};

export type ContentUpdateFields = {
  tag?: string;
  cover?: string;
  published?: boolean;
  featured?: boolean;
  incrementViews?: boolean;
};

export type ContentTranslationUpsert = {
  locale: string;
  title?: string;
  subtitle?: string;
  content?: string;
  wordCount?: number;
  readingTimeMinutes?: number;
};

/**
 * Adapts a specific Prisma model (Article or News) to the shape the
 * generic ContentService operates on. One adapter per content type lives
 * next to its route — the service itself never imports Prisma directly.
 */
export type ContentAdapter = {
  findMany(filter: ContentListFilter): Promise<ContentRecord[]>;
  count(filter: Pick<ContentListFilter, "tag" | "authorId" | "published" | "featured" | "searchQuery" | "searchLocale">): Promise<number>;
  findById(id: string): Promise<ContentRecord | null>;
  findTranslationFallback(id: string): Promise<TranslationRecord | null>;
  create(input: ContentCreateInput): Promise<ContentRecord>;
  update(id: string, fields: ContentUpdateFields, translation?: ContentTranslationUpsert): Promise<ContentRecord>;
  delete(id: string): Promise<void>;
  findAuthorId(id: string): Promise<string | null>;
};
