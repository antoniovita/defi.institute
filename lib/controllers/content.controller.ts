import { NextResponse } from "next/server";

import { handleRouteError } from "@/lib/http/responses";
import { getBoolean, getLocale, getString, parseJsonBody, toBool, toPositiveInt } from "@/lib/http/parsing";
import { requireRole, requireUser } from "@/lib/http/guards";
import { ContentService } from "@/lib/services/content.service";

/**
 * Thin request-parsing layer shared by Articles and News. It never talks
 * to Prisma — it extracts/validates params from the Request, delegates
 * business logic to the ContentService, and maps the result to a
 * NextResponse. One instance per resource (see app/api/articles/route.ts
 * and app/api/news/route.ts).
 */
export function createContentController(service: ContentService, resourceLabel: string) {
  return {
    async get(req: Request) {
      try {
        const { searchParams } = new URL(req.url);
        const locale = getLocale(searchParams.get("locale"));
        if (!locale) return NextResponse.json({ error: "Invalid locale" }, { status: 400 });

        const id = searchParams.get("id")?.trim() || null;
        if (id) {
          const dto = await service.getOne(id, locale);
          return NextResponse.json(dto);
        }

        const take = Math.min(50, Math.max(1, toPositiveInt(searchParams.get("take"), 20)));
        const { items, total } = await service.list({
          tag: searchParams.get("tag")?.trim() || null,
          q: searchParams.get("q")?.trim() || null,
          authorId: searchParams.get("authorId")?.trim() || null,
          published: toBool(searchParams.get("published")),
          featured: toBool(searchParams.get("featured")),
          order: searchParams.get("order") || "createdAt",
          direction: searchParams.get("direction") || "desc",
          take,
          skip: toPositiveInt(searchParams.get("skip"), 0),
          locale,
        });

        return NextResponse.json({ items, total });
      } catch (error) {
        return handleRouteError(error, `Erro ao buscar ${resourceLabel}`);
      }
    },

    async post(req: Request) {
      try {
        const user = await requireRole(["ADMIN", "CONTRIBUTOR"]);
        const body = await parseJsonBody(req);

        const locale = getLocale(typeof body["locale"] === "string" ? body["locale"] : null);
        if (!locale) return NextResponse.json({ error: "Invalid locale" }, { status: 400 });

        const title = getString(body, "title");
        const subtitle = getString(body, "subtitle");
        const content = getString(body, "content");
        const tag = getString(body, "tag");
        const cover = getString(body, "cover");
        const published = getBoolean(body, "published");

        if (!title) return NextResponse.json({ error: "title is required" }, { status: 400 });
        if (!content) return NextResponse.json({ error: "content is required" }, { status: 400 });
        if (!tag) return NextResponse.json({ error: "tag is required" }, { status: 400 });
        if (!cover) return NextResponse.json({ error: "cover is required" }, { status: 400 });

        const dto = await service.create({ title, subtitle, content, tag, cover, published: published ?? false, locale }, user.id);
        return NextResponse.json(dto, { status: 201 });
      } catch (error) {
        return handleRouteError(error, `Erro ao criar ${resourceLabel}`);
      }
    },

    async patch(req: Request) {
      try {
        const user = await requireUser();
        const { searchParams } = new URL(req.url);
        const body = await parseJsonBody(req);

        const idFromQuery = searchParams.get("id")?.trim() || null;
        const idFromBody = getString(body, "id");
        const id = idFromQuery ?? idFromBody;
        if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

        const localeParam = searchParams.get("locale") ?? (typeof body["locale"] === "string" ? body["locale"] : null);
        const locale = getLocale(localeParam) ?? "pt";

        const dto = await service.update(
          id,
          {
            title: getString(body, "title"),
            subtitle: getString(body, "subtitle"),
            content: getString(body, "content"),
            tag: getString(body, "tag"),
            cover: getString(body, "cover"),
            published: getBoolean(body, "published"),
            featured: getBoolean(body, "featured"),
            incrementViews: body["incrementViews"] === true,
            locale,
          },
          user
        );

        return NextResponse.json(dto);
      } catch (error) {
        return handleRouteError(error, `Erro ao atualizar ${resourceLabel}`);
      }
    },

    async delete(req: Request) {
      try {
        const user = await requireUser();
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id")?.trim() || null;
        if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

        await service.remove(id, user);
        return NextResponse.json({ ok: true });
      } catch (error) {
        return handleRouteError(error, `Erro ao deletar ${resourceLabel}`);
      }
    },
  };
}
