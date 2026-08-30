import { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import type { ContentAdapter, ContentListFilter } from "./content.types";

const AUTHOR_SELECT = { id: true, username: true, role: true } as const;
const TRANSLATION_SELECT = {
  locale: true,
  title: true,
  subtitle: true,
  content: true,
  wordCount: true,
  readingTimeMinutes: true,
} as const;

function buildWhere(filter: Pick<ContentListFilter, "tag" | "authorId" | "published" | "featured" | "searchQuery" | "searchLocale">): Prisma.NewsWhereInput {
  const where: Prisma.NewsWhereInput = {};
  if (filter.tag) where.tag = filter.tag;
  if (filter.authorId) where.authorId = filter.authorId;
  if (filter.published !== undefined) where.published = filter.published;
  if (filter.featured !== undefined) where.featured = filter.featured;
  if (filter.searchQuery && filter.searchLocale) {
    where.translations = {
      some: {
        locale: filter.searchLocale,
        OR: [
          { title: { contains: filter.searchQuery, mode: "insensitive" } },
          { content: { contains: filter.searchQuery, mode: "insensitive" } },
        ],
      },
    };
  }
  return where;
}

export const newsAdapter: ContentAdapter = {
  async findMany(filter) {
    const prisma = getPrisma();
    const news = await prisma.news.findMany({
      where: buildWhere(filter),
      orderBy: { [filter.orderBy]: filter.direction },
      take: filter.take,
      skip: filter.skip,
      include: {
        author: { select: AUTHOR_SELECT },
        translations: { select: TRANSLATION_SELECT },
      },
    });
    return news;
  },

  async count(filter) {
    const prisma = getPrisma();
    return prisma.news.count({ where: buildWhere(filter) });
  },

  async findById(id) {
    const prisma = getPrisma();
    return prisma.news.findUnique({
      where: { id },
      include: {
        author: { select: AUTHOR_SELECT },
        translations: { select: TRANSLATION_SELECT },
      },
    });
  },

  async findTranslationFallback(id) {
    const prisma = getPrisma();
    return prisma.newsTranslation.findFirst({
      where: { newsId: id },
      orderBy: { createdAt: "asc" },
      select: TRANSLATION_SELECT,
    });
  },

  async create(input) {
    const prisma = getPrisma();
    return prisma.news.create({
      data: {
        tag: input.tag,
        cover: input.cover,
        published: input.published,
        views: 0,
        featured: false,
        authorId: input.authorId,
        defaultLocale: input.locale,
        translations: {
          create: {
            locale: input.locale,
            title: input.title,
            subtitle: input.subtitle ?? null,
            content: input.content,
            wordCount: input.wordCount,
            readingTimeMinutes: input.readingTimeMinutes,
          },
        },
      },
      include: {
        author: { select: AUTHOR_SELECT },
        translations: { select: TRANSLATION_SELECT },
      },
    });
  },

  async update(id, fields, translation) {
    const prisma = getPrisma();
    const data: Prisma.NewsUpdateInput = {};
    if (fields.tag !== undefined) data.tag = fields.tag;
    if (fields.cover !== undefined) data.cover = fields.cover;
    if (fields.published !== undefined) data.published = fields.published;
    if (fields.featured !== undefined) data.featured = fields.featured;
    if (fields.incrementViews) data.views = { increment: 1 };

    if (translation) {
      const existing = await prisma.newsTranslation.findUnique({
        where: { newsId_locale: { newsId: id, locale: translation.locale } },
        select: { id: true },
      });

      if (existing) {
        data.translations = {
          update: {
            where: { newsId_locale: { newsId: id, locale: translation.locale } },
            data: {
              ...(translation.title !== undefined ? { title: translation.title } : {}),
              ...(translation.subtitle !== undefined ? { subtitle: translation.subtitle } : {}),
              ...(translation.content !== undefined ? { content: translation.content } : {}),
              ...(translation.wordCount !== undefined ? { wordCount: translation.wordCount } : {}),
              ...(translation.readingTimeMinutes !== undefined
                ? { readingTimeMinutes: translation.readingTimeMinutes }
                : {}),
            },
          },
        };
      } else {
        data.translations = {
          create: {
            locale: translation.locale,
            title: translation.title ?? "",
            subtitle: translation.subtitle ?? null,
            content: translation.content ?? "",
            wordCount: translation.wordCount ?? 0,
            readingTimeMinutes: translation.readingTimeMinutes ?? 0,
          },
        };
      }
    }

    return prisma.news.update({
      where: { id },
      data,
      include: {
        author: { select: AUTHOR_SELECT },
        translations: { select: TRANSLATION_SELECT },
      },
    });
  },

  async delete(id) {
    const prisma = getPrisma();
    await prisma.news.delete({ where: { id } });
  },

  async findAuthorId(id) {
    const prisma = getPrisma();
    const news = await prisma.news.findUnique({ where: { id }, select: { authorId: true } });
    return news?.authorId ?? null;
  },
};
