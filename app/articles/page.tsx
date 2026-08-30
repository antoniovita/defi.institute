"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, PenLine, Search, SlidersHorizontal, X } from "lucide-react";
import { motion } from "motion/react";

import { Badge } from "@/components/ui/Badge";
import { Dropdown, DropdownItem, DropdownLabel } from "@/components/ui/Dropdown";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;

type ApiAuthor = {
  id: string;
  username: string;
  role: "ADMIN" | "USER" | "CONTRIBUTOR";
};

type ViewerRole = ApiAuthor["role"] | null;

type ApiArticle = {
  id: string;
  title: string;
  content: string;
  tag: string;
  cover: string;
  published: boolean;
  featured: boolean;
  wordCount: number;
  readingTimeMinutes: number;
  views: number;
  createdAt: string;
  updatedAt: string;
  author: ApiAuthor;
};

type ArticleCard = {
  id: string;
  featured: boolean;
  title: string;
  excerpt: string;
  date: string;
  tag: string;
  readTime: string;
  views: string;
  image: string;
};

const MOCK_ARTICLES: ArticleCard[] = [
  {
    id: "a-1",
    featured: false,
    title: "Por que entender DeFi muda sua forma de operar",
    excerpt: "DEXs, lending, stablecoins e os riscos que você precisa mapear antes de colocar capital em jogo.",
    date: "Mar 20, 2026",
    tag: "Fundamentos",
    readTime: "6 min",
    views: "10.7K",
    image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=900&q=80",
  },
  {
    id: "a-2",
    featured: false,
    title: "AMMs: preço, slippage e o custo real do swap",
    excerpt: "Produto constante, impacto no preço, taxas e como avaliar quando uma rota é realmente eficiente.",
    date: "Mar 16, 2026",
    tag: "Mecânicas",
    readTime: "8 min",
    views: "5K",
    image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=900&q=80",
  },
  {
    id: "a-3",
    featured: false,
    title: "Checklist de segurança antes de interagir com um protocolo",
    excerpt: "Permissões, approvals, chaves administrativas, oráculos e sinais de alerta em 5 minutos.",
    date: "Mar 10, 2026",
    tag: "Segurança",
    readTime: "7 min",
    views: "5.9K",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=900&q=80",
  },
  {
    id: "a-4",
    featured: true,
    title: "Stablecoins: o que observar em momentos de estresse",
    excerpt: "Colateral, mecanismos de resgate, riscos de contraparte e onde o peg costuma falhar primeiro.",
    date: "Mar 05, 2026",
    tag: "Mercado",
    readTime: "9 min",
    views: "12.4K",
    image: "https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=900&q=80",
  },
  {
    id: "a-5",
    featured: true,
    title: "Lending sem sustos: health factor e liquidações",
    excerpt: "Buffers, taxas variáveis, colateralização e como evitar cascatas de liquidação em volatilidade.",
    date: "Feb 28, 2026",
    tag: "Mecânicas",
    readTime: "10 min",
    views: "8.1K",
    image: "https://images.unsplash.com/photo-1559526324-593bc073d938?w=900&q=80",
  },
  {
    id: "a-6",
    featured: true,
    title: "Auditoria rápida: um framework para avaliar protocolos",
    excerpt: "Superfícies de ataque, pausas, upgrades e pontos de centralização para checar antes de confiar.",
    date: "Feb 18, 2026",
    tag: "Segurança",
    readTime: "8 min",
    views: "6.6K",
    image: "https://images.unsplash.com/photo-1556157382-97eda2d62296?w=900&q=80",
  },
];

function formatDateShort(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric" }).format(date);
}

function formatCompactNumber(value: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact", compactDisplay: "short", maximumFractionDigits: 1 }).format(value);
}

function stripMarkdown(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ").replace(/`([^`]+)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "").replace(/^>\s+/gm, "")
    .replace(/^[-*]\s+/gm, "").replace(/^\d+\.\s+/gm, "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1").replace(/\s+/g, " ").trim();
}

function makeExcerpt(content: string, maxLen = 160) {
  const plain = stripMarkdown(content);
  if (plain.length <= maxLen) return plain;
  return `${plain.slice(0, maxLen).replace(/\s+\S*$/, "").trim()}…`;
}

function toCard(a: ApiArticle): ArticleCard {
  return {
    id: a.id,
    featured: Boolean(a.featured),
    title: a.title,
    excerpt: makeExcerpt(a.content),
    date: formatDateShort(a.createdAt),
    tag: a.tag,
    readTime: `${Math.max(1, Math.round((a.wordCount || 0) / 200))} min`,
    views: formatCompactNumber(a.views || 0),
    image: a.cover,
  };
}

export default function ArticlesPage() {
  const [items, setItems] = useState<ArticleCard[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [activeTag, setActiveTag] = useState("All");
  const [search, setSearch] = useState("");
  const [useApi, setUseApi] = useState(false);
  const [viewerRole, setViewerRole] = useState<ViewerRole>(null);

  const fetchPage = useCallback(async (pageIndex: number, tag: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        published: "true",
        locale: "en",
        order: "createdAt",
        direction: "desc",
        take: String(PAGE_SIZE),
        skip: String(pageIndex * PAGE_SIZE),
      });
      if (tag !== "All") params.set("tag", tag);

      const res = await fetch(`/api/articles?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as unknown;
      const obj = Array.isArray(data) ? { items: data as ApiArticle[], total: (data as ApiArticle[]).length } : (data as { items: ApiArticle[]; total: number });

      const cards = (obj.items ?? []).map(toCard);
      setTotal(obj.total ?? cards.length);
      setUseApi(true);

      if (pageIndex === 0) {
        setItems(cards);
      } else {
        setItems((prev) => [...prev, ...cards]);
      }
    } catch {
      if (pageIndex === 0) setItems(MOCK_ARTICLES);
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    setPage(0);
    void fetchPage(0, activeTag);
  }, [activeTag, fetchPage]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    void fetchPage(next, activeTag);
  };

  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of items) counts.set(a.tag, (counts.get(a.tag) || 0) + 1);
    return Array.from(counts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);
  }, [items]);

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((a) => {
      if (!useApi && activeTag !== "All" && a.tag !== activeTag) return false;
      if (!q) return true;
      return a.title.toLowerCase().includes(q) || a.tag.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q);
    });
  }, [items, activeTag, useApi, search]);

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const res = await fetch("/api/check", { method: "GET", credentials: "include", cache: "no-store" });
        if (!active || !res.ok) return;
        const body = (await res.json().catch(() => null)) as { allowed?: boolean; user?: { role?: ApiAuthor["role"] } } | null;
        if (active && body?.allowed && body.user?.role) setViewerRole(body.user.role);
      } catch { /* ignore */ }
    };
    void check();
    window.addEventListener("focus", check);
    window.addEventListener("auth-changed", check);
    return () => { active = false; window.removeEventListener("focus", check); window.removeEventListener("auth-changed", check); };
  }, []);

  const hasMore = useApi ? items.length < total : false;
  const featuredItem = visibleItems.find((a) => a.featured) ?? visibleItems[0] ?? null;
  const listItems = visibleItems.filter((a) => a.id !== featuredItem?.id);

  return (
    <main className="flex-1 bg-[#0f0f0f] text-white">
      <section className="mx-auto max-w-6xl px-6 pt-14 pb-14">
        {/* Featured hero */}
        {featuredItem && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <Link
              href={`/articles/${featuredItem.id}`}
              className="group relative mb-10 flex h-65 w-full overflow-hidden rounded-2xl sm:h-75"
            >
              <Image
                src={featuredItem.image}
                alt={featuredItem.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-black/10" />
              <div className="absolute inset-0 flex flex-col justify-end p-8 sm:p-10">
                <div className="flex items-center gap-2">
                  <Badge variant="tag">{featuredItem.tag}</Badge>
                  {featuredItem.featured && (
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-white/70 backdrop-blur-sm">
                      Featured
                    </span>
                  )}
                </div>
                <h2 className="mt-3 max-w-2xl text-[1.75rem] font-semibold leading-[1.1] tracking-tight text-white sm:text-[2.2rem]">
                  {featuredItem.title}
                </h2>
                <p className="mt-2 max-w-xl text-[14px] leading-[1.6] text-white/60 line-clamp-2">
                  {featuredItem.excerpt}
                </p>
                <div className="mt-4 flex items-center gap-4 text-[12px] text-white/50">
                  <span>{featuredItem.date}</span>
                  <span className="text-white/20">·</span>
                  <span>{featuredItem.readTime} read</span>
                  <span className="text-white/20">·</span>
                  <span className="flex items-center gap-1"><Eye size={12} />{featuredItem.views}</span>
                </div>
              </div>
            </Link>
          </motion.div>
        )}

        <div className="flex items-center justify-between border-b border-white/6 pb-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-600" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search…"
                className="h-8 w-44 rounded-full border border-white/10 bg-white/4 pl-8 pr-7 text-[12px] text-neutral-300 placeholder:text-neutral-600 outline-none transition-colors focus:border-white/20 focus:bg-white/6 focus:text-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-300"
                >
                  <X size={12} />
                </button>
              )}
            </div>
            <span className="text-[13px] text-neutral-500">
              {loaded && useApi ? `${total} item${total !== 1 ? "s" : ""}` : ""}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {(viewerRole === "CONTRIBUTOR" || viewerRole === "ADMIN") ? (
              <Link
                href="/articles/create"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/4 px-3 py-1.5 text-[12px] text-neutral-300 transition-colors hover:bg-white/8 hover:text-white"
              >
                <PenLine size={14} className="text-neutral-400" />
                Create
              </Link>
            ) : null}

            <Dropdown
              width="w-56"
              trigger={(open) => (
                <button
                  type="button"
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/4 px-3 py-1.5 text-[12px] text-neutral-300 transition-colors hover:bg-white/8",
                    open && "bg-white/8"
                  )}
                >
                  <SlidersHorizontal size={14} className="text-neutral-400" />
                  {activeTag === "All" ? "Filter" : activeTag}
                </button>
              )}
            >
              <DropdownLabel>Topics</DropdownLabel>
              {[{ tag: "All", count: items.length }, ...tagCounts].map(({ tag, count }) => (
                <DropdownItem
                  key={tag}
                  active={tag === activeTag}
                  onClick={() => setActiveTag(tag)}
                >
                  <span className="truncate">{tag}</span>
                  <span className="ml-auto text-[12px] text-neutral-500">{count}</span>
                </DropdownItem>
              ))}
            </Dropdown>
          </div>
        </div>

        {/* Grid */}
        {!loaded && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-white/6 bg-white/2 p-5">
                <div className="h-32 rounded-xl bg-white/6" />
                <div className="mt-4 space-y-2">
                  <div className="h-3 w-16 rounded-full bg-white/6" />
                  <div className="h-4 w-4/5 rounded-full bg-white/5" />
                  <div className="h-4 w-3/5 rounded-full bg-white/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {loaded && visibleItems.length === 0 && (
          <div className="rounded-2xl border border-white/[0.07] bg-white/2 p-8">
            <div className="text-[12px] uppercase tracking-[0.2em] text-neutral-500">No results</div>
            <p className="mt-3 text-[14px] leading-7 text-neutral-400">
              {search ? `No results for "${search}".` : "No articles found with this filter."}
            </p>
          </div>
        )}

        {loaded && listItems.length > 0 && (
          <motion.div
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }}
          >
            {listItems.map((article) => (
              <motion.div
                key={article.id}
                variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] } } }}
              >
                <Link
                  href={`/articles/${article.id}`}
                  className="group flex h-full flex-col rounded-2xl border border-white/[0.07] bg-white/2 overflow-hidden transition-all hover:border-white/12 hover:bg-white/4"
                >
                  <div className="relative h-36 w-full shrink-0 overflow-hidden">
                    <Image
                      src={article.image}
                      alt={article.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-black/20" />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex h-4 items-center gap-2">
                      <Badge variant="tag">{article.tag}</Badge>
                      {article.featured && (
                        <span className="text-[9px] uppercase tracking-wider text-neutral-600">Featured</span>
                      )}
                    </div>
                    <h3 className="mt-3 h-12 text-[15px] font-semibold leading-snug tracking-tight text-white line-clamp-3 group-hover:text-neutral-100">
                      {article.title}
                    </h3>
                    <div className="mt-auto pt-4 flex items-center gap-3 text-[12px] text-neutral-600">
                      <span>{article.date}</span>
                      <span className="text-neutral-800">·</span>
                      <span>{article.readTime}</span>
                      <span className="text-neutral-800">·</span>
                      <span className="flex items-center gap-1"><Eye size={11} />{article.views}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={loadMore}
              disabled={loading}
              className="rounded-full border border-white/10 bg-white/4 px-6 py-2.5 text-[13px] text-neutral-300 transition-colors hover:bg-white/8 hover:text-white disabled:opacity-50"
            >
              {loading ? "Loading…" : "Load more"}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
