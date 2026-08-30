"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Globe, Pencil, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";

type ContentItem = {
  id: string;
  title: string;
  tag: string;
  published: boolean;
  views: number;
  createdAt: string;
  author: { username: string };
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

type Resource = "articles" | "news";

const LABELS: Record<Resource, { plural: string; empty: string }> = {
  articles: { plural: "articles", empty: "No articles yet." },
  news: { plural: "news", empty: "No news yet." },
};

export function ConsoleContentList({ resource }: { resource: Resource }) {
  const apiUrl = `/api/${resource}`;
  const basePath = `/console/${resource}`;
  const { plural, empty } = LABELS[resource];

  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetch(`${apiUrl}?take=50&locale=pt`, { credentials: "include" })
      .then(async (r) => {
        const data = (await r.json()) as { items?: ContentItem[] } | ContentItem[];
        const list = Array.isArray(data) ? data : data.items ?? [];
        setItems(list);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource]);

  const remove = async (id: string) => {
    if (!confirm(`Delete this ${resource === "articles" ? "article" : "news item"}?`)) return;
    setDeleting(id);
    await fetch(`${apiUrl}?id=${encodeURIComponent(id)}`, { method: "DELETE", credentials: "include" });
    setDeleting(null);
    load();
  };

  const togglePublish = async (item: ContentItem) => {
    await fetch(apiUrl, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, published: !item.published }),
    });
    load();
  };

  return (
    <main className="flex-1 bg-[#0f0f0f] text-white">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Card className="min-h-40 p-5">
          <CardHeader
            label={`All ${plural}${items.length > 0 ? ` · ${items.length}` : ""}`}
            action={(
              <Link
                href={`${basePath}/new`}
                className="flex items-center gap-1.5 text-[11px] text-neutral-500 transition-colors hover:text-neutral-200"
              >
                <Plus size={12} /> New
              </Link>
            )}
          />

          {loading ? (
            <div className="mt-4 space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse h-16 rounded-lg bg-white/4" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="mt-8 pb-4 text-center text-neutral-600">{empty}</div>
          ) : (
          <div className="mt-4 divide-y divide-white/[0.05] rounded-xl border border-white/6 overflow-hidden">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/2 transition-colors">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "h-1.5 w-1.5 rounded-full shrink-0",
                      item.published ? "bg-emerald-400" : "bg-neutral-600"
                    )} />
                    <span className="truncate text-[14px] font-medium text-white">{item.title}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-3 text-[11px] text-neutral-600">
                    <Badge variant="tag">{item.tag}</Badge>
                    <span>@{item.author.username}</span>
                    <span className="flex items-center gap-0.5"><Eye size={9} />{fmt(item.views)}</span>
                    <span>{new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => togglePublish(item)}
                    title={item.published ? "Unpublish" : "Publish"}
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-lg transition-colors",
                      item.published ? "text-emerald-400 hover:bg-emerald-500/10" : "text-neutral-600 hover:text-white hover:bg-white/6"
                    )}
                  >
                    <Globe size={13} />
                  </button>
                  <Link
                    href={`${basePath}/${item.id}`}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-white/6 hover:text-white"
                  >
                    <Pencil size={13} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    disabled={deleting === item.id}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}
        </Card>
      </div>
    </main>
  );
}
