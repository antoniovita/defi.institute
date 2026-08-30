import { HttpError } from "@/lib/http/responses";
import type {
  ContentAdapter,
  ContentRecord,
  ContentUpdateFields,
  TranslationRecord,
} from "./content.types";

export type ContentDto = {
  id: string;
  title: string;
  subtitle: string | null;
  content: string;
  tag: string;
  cover: string;
  published: boolean;
  featured: boolean;
  wordCount: number;
  readingTimeMinutes: number;
  views: number;
  locale: string;
  defaultLocale: string;
  createdAt: Date;
  updatedAt: Date;
  author: { id: string; username: string; role: string };
};

function computeWordMetrics(content: string) {
  const words = content.trim().split(/\s+/g).filter(Boolean);
  const wordCount = words.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
  return { wordCount, readingTimeMinutes };
}

function pickTranslation(
  translations: TranslationRecord[],
  locale: string,
  defaultLocale: string
): TranslationRecord | undefined {
  return (
    translations.find((t) => t.locale === locale) ??
    translations.find((t) => t.locale === defaultLocale) ??
    translations[0]
  );
}

function toDto(record: ContentRecord, locale: string): ContentDto {
  const t = pickTranslation(record.translations, locale, record.defaultLocale);
  return {
    id: record.id,
    title: t?.title || "",
    subtitle: t?.subtitle ?? null,
    content: t?.content || "",
    wordCount: t?.wordCount || 0,
    readingTimeMinutes: t?.readingTimeMinutes || 0,
    tag: record.tag,
    cover: record.cover,
    published: record.published,
    featured: record.featured,
    views: record.views,
    locale: t?.locale || locale,
    defaultLocale: record.defaultLocale,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    author: record.author,
  };
}

export type ListParams = {
  id?: string | null;
  tag?: string | null;
  q?: string | null;
  authorId?: string | null;
  published?: boolean | null;
  featured?: boolean | null;
  order?: string;
  direction?: string;
  take: number;
  skip: number;
  locale: string;
};

export type CreateParams = {
  title: string;
  subtitle?: string | null;
  content: string;
  tag: string;
  cover: string;
  published: boolean;
  locale: string;
};

export type UpdateParams = {
  title?: string | null;
  subtitle?: string | null;
  content?: string | null;
  tag?: string | null;
  cover?: string | null;
  published?: boolean | null;
  featured?: boolean | null;
  incrementViews?: boolean;
  locale: string;
};

/**
 * Business logic shared by Articles and News — both models are
 * structurally identical (tag/cover/published/featured/views + locale
 * translations). Each route wires in its own ContentAdapter (a thin
 * Prisma binding for the concrete model) and gets pagination, locale
 * fallback, ownership checks, and DTO shaping for free.
 */
export class ContentService {
  constructor(
    private readonly adapter: ContentAdapter,
    private readonly notFoundMessage = "Not found"
  ) {}

  async getOne(id: string, locale: string): Promise<ContentDto> {
    const record = await this.adapter.findById(id);
    if (!record) throw new HttpError(this.notFoundMessage, 404);

    if (record.translations.length === 0) {
      const fallback = await this.adapter.findTranslationFallback(id);
      return toDto({ ...record, translations: fallback ? [fallback] : [] }, locale);
    }

    return toDto(record, locale);
  }

  async list(params: ListParams): Promise<{ items: ContentDto[]; total: number }> {
    const direction = params.direction === "asc" ? "asc" : "desc";
    const orderBy = params.order === "views" ? "views" : "createdAt";

    const filter = {
      tag: params.tag ?? undefined,
      authorId: params.authorId ?? undefined,
      published: params.published ?? undefined,
      featured: params.featured ?? undefined,
      searchQuery: params.q ?? undefined,
      searchLocale: params.q ? params.locale : undefined,
      orderBy: orderBy as "views" | "createdAt",
      direction: direction as "asc" | "desc",
      take: params.take,
      skip: params.skip,
    };

    const [records, total] = await Promise.all([
      this.adapter.findMany(filter),
      this.adapter.count(filter),
    ]);

    return { items: records.map((r) => toDto(r, params.locale)), total };
  }

  async create(params: CreateParams, authorId: string): Promise<ContentDto> {
    const { wordCount, readingTimeMinutes } = computeWordMetrics(params.content);
    const record = await this.adapter.create({
      tag: params.tag,
      cover: params.cover,
      published: params.published,
      authorId,
      locale: params.locale,
      title: params.title,
      subtitle: params.subtitle ?? undefined,
      content: params.content,
      wordCount,
      readingTimeMinutes,
    });
    return toDto(record, params.locale);
  }

  async update(id: string, params: UpdateParams, actor: { id: string; role: string }): Promise<ContentDto> {
    const authorId = await this.adapter.findAuthorId(id);
    if (authorId === null) throw new HttpError(this.notFoundMessage, 404);
    this.assertOwnerOrAdmin(actor, authorId);

    const fields: ContentUpdateFields = {};
    if (params.tag != null) fields.tag = params.tag;
    if (params.cover != null) fields.cover = params.cover;
    if (params.published != null) fields.published = params.published;
    if (params.featured != null) fields.featured = params.featured;
    if (params.incrementViews) fields.incrementViews = true;

    const wantsTranslationUpdate = params.title != null || params.subtitle != null || params.content != null;
    if (Object.keys(fields).length === 0 && !wantsTranslationUpdate) {
      throw new HttpError("No fields to update", 400);
    }

    if (!wantsTranslationUpdate) {
      const record = await this.adapter.update(id, fields);
      return toDto(record, params.locale);
    }

    const metrics = params.content != null ? computeWordMetrics(params.content) : null;
    const record = await this.adapter.update(id, fields, {
      locale: params.locale,
      ...(params.title != null ? { title: params.title } : {}),
      ...(params.subtitle != null ? { subtitle: params.subtitle } : {}),
      ...(params.content != null ? { content: params.content } : {}),
      ...(metrics ?? {}),
    });
    return toDto(record, params.locale);
  }

  async remove(id: string, actor: { id: string; role: string }): Promise<void> {
    const authorId = await this.adapter.findAuthorId(id);
    if (authorId === null) throw new HttpError(this.notFoundMessage, 404);
    this.assertOwnerOrAdmin(actor, authorId);
    await this.adapter.delete(id);
  }

  private assertOwnerOrAdmin(actor: { id: string; role: string }, resourceAuthorId: string) {
    if (actor.role === "ADMIN") return;
    if (actor.role === "CONTRIBUTOR" && resourceAuthorId === actor.id) return;
    throw new HttpError("Forbidden", 403);
  }
}
