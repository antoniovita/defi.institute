import { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import type { ContentAdapter, ContentListFilter } from "./content.types";

const AUTHOR_SELECT = { id: true, username: true, role: true } as const;
const TRANSLATION_SELECT = {
  locale: true,
  title: true,
  content: true,
  wordCount: true,
  readingTimeMinutes: true,
} as const;

function buildWhere(filter: Pick<ContentListFilter, "tag" | "authorId" | "published" | "featured" | "searchQuery" | "searchLocale">): Prisma.ArticleWhereInput {
  const where: Prisma.ArticleWhereInput = {};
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

export const articleAdapter: ContentAdapter = {
  async findMany(filter) {
    const prisma = getPrisma();
    const articles = await prisma.article.findMany({
      where: buildWhere(filter),
      orderBy: { [filter.orderBy]: filter.direction },
      take: filter.take,
      skip: filter.skip,
      include: {
        author: { select: AUTHOR_SELECT },
        translations: { select: TRANSLATION_SELECT },
      },
    });
    return articles;
  },

  async count(filter) {
    const prisma = getPrisma();
    return prisma.article.count({ where: buildWhere(filter) });
  },

  async findById(id) {
    const prisma = getPrisma();
    return prisma.article.findUnique({
      where: { id },
      include: {
        author: { select: AUTHOR_SELECT },
        translations: { select: TRANSLATION_SELECT },
      },
    });
  },

  async findTranslationFallback(id) {
    const prisma = getPrisma();
    return prisma.articleTranslation.findFirst({
      where: { articleId: id },
      orderBy: { createdAt: "asc" },
      select: TRANSLATION_SELECT,
    });
  },

  async create(input) {
    const prisma = getPrisma();
    return prisma.article.create({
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
    const data: Prisma.ArticleUpdateInput = {};
    if (fields.tag !== undefined) data.tag = fields.tag;
    if (fields.cover !== undefined) data.cover = fields.cover;
    if (fields.published !== undefined) data.published = fields.published;
    if (fields.featured !== undefined) data.featured = fields.featured;
    if (fields.incrementViews) data.views = { increment: 1 };

    if (translation) {
      const existing = await prisma.articleTranslation.findUnique({
        where: { articleId_locale: { articleId: id, locale: translation.locale } },
        select: { id: true },
      });

      if (existing) {
        data.translations = {
          update: {
            where: { articleId_locale: { articleId: id, locale: translation.locale } },
            data: {
              ...(translation.title !== undefined ? { title: translation.title } : {}),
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
            content: translation.content ?? "",
            wordCount: translation.wordCount ?? 0,
            readingTimeMinutes: translation.readingTimeMinutes ?? 0,
          },
        };
      }
    }

    return prisma.article.update({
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
    await prisma.article.delete({ where: { id } });
  },

  async findAuthorId(id) {
    const prisma = getPrisma();
    const article = await prisma.article.findUnique({ where: { id }, select: { authorId: true } });
    return article?.authorId ?? null;
  },
};
