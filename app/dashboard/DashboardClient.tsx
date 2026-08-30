"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";

import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { AnimatedTileValue } from "@/components/AnimatedTileValue";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

type SavedArticle = {
  savedAt: string; id: string; title: string; tag: string; cover: string;
  views: number; wordCount: number; readingTimeMinutes: number; createdAt: string;
};

type SavedNews = {
  savedAt: string; id: string; title: string; tag: string; cover: string;
  views: number; createdAt: string;
};

type LatestNews = { id: string; tag: string; title: string; createdAt: string };

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_PORTFOLIO = {
  wallet: "0x71C7...F3d2",
  netWorth: "$24,810",
  netWorthChange: "+4.2%",
  dayPnl: "+$1,004",
  riskScore: 62,
  riskLabel: "Moderate",
  positions: [
    { protocol: "Aave V3",     type: "Lending",   asset: "ETH",   value: "$12,400", health: 1.82, risk: "low"    },
    { protocol: "Uniswap V3",  type: "LP",        asset: "ETH/USDC", value: "$6,200",  health: null, risk: "medium" },
    { protocol: "Morpho Blue", type: "Lending",   asset: "wstETH", value: "$4,100",  health: 2.41, risk: "low"    },
    { protocol: "GMX V2",      type: "Perp",      asset: "BTC",   value: "$2,110",  health: null, risk: "high"   },
  ],
};

const MOCK_MOVERS = [
  { label: "ETH",             value: "$3,412",  change: "+2.4%",  up: true  },
  { label: "BTC",             value: "$67,240", change: "+1.1%",  up: true  },
  { label: "DeFi TVL",        value: "$94.2B",  change: "-0.8%",  up: false },
  { label: "Aave util.",      value: "78%",     change: "+3pp",   up: false },
  { label: "ETH gas",         value: "12 gwei", change: "-4",     up: true  },
  { label: "stETH APY",       value: "3.8%",    change: "+0.2pp", up: true  },
];

const MOCK_NET_WORTH_SERIES = [
  { month: "Jan", value: 21400 },
  { month: "Feb", value: 21900 },
  { month: "Mar", value: 21650 },
  { month: "Apr", value: 22800 },
  { month: "May", value: 23100 },
  { month: "Jun", value: 22700 },
  { month: "Jul", value: 23600 },
  { month: "Aug", value: 24100 },
  { month: "Sep", value: 23800 },
  { month: "Oct", value: 24500 },
  { month: "Nov", value: 24200 },
  { month: "Dec", value: 24810 },
];

const MOCK_ALLOCATION = [
  { label: "Lending", value: "$16.5K", share: 66, color: "bg-emerald-400" },
  { label: "LP", value: "$6.2K", share: 25, color: "bg-sky-400" },
  { label: "Perps", value: "$2.1K", share: 9, color: "bg-amber-400" },
];

const MOCK_RISK_FACTORS = [
  { label: "Health factor", value: "1.82", tone: "text-amber-400" },
  { label: "Top protocol", value: "50%", tone: "text-neutral-200" },
  { label: "Stable buffer", value: "18%", tone: "text-emerald-400" },
];

const MOCK_ALLOCATION_SUMMARY = [
  { label: "Top bucket", value: "66%" },
  { label: "Assets", value: "5" },
  { label: "Largest", value: "ETH" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function riskColor(r: string) {
  if (r === "high")   return "text-red-400";
  if (r === "medium") return "text-amber-400";
  return "text-emerald-400";
}

function NetWorthChart() {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={MOCK_NET_WORTH_SERIES} margin={{ top: 10, right: 4, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="netWorthGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="month"
          tick={{ fill: "#525252", fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
          dy={8}
        />
        <YAxis domain={["dataMin - 600", "dataMax + 600"]} hide />
        <Tooltip
          cursor={{ stroke: "rgba(255,255,255,0.08)", strokeWidth: 1 }}
          contentStyle={{ background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: "#737373" }}
          itemStyle={{ color: "#34d399" }}
          formatter={(value) => [`$${Number(value).toLocaleString("en-US")}`, "Net worth"]}
        />
        <ReferenceLine y={24000} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#34d399"
          strokeWidth={2}
          fill="url(#netWorthGrad)"
          dot={false}
          activeDot={{ r: 4, fill: "#34d399", stroke: "#0f0f0f", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function HeroCard() {
  return (
    <Card className="p-6 sm:p-7">
      <div className="text-[11px] uppercase tracking-[0.18em] text-neutral-500">Net worth</div>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <span
          className="font-mono font-semibold leading-none tracking-tight text-white"
          style={{ fontSize: "clamp(1.5rem, 8vw, 2.0rem)" }}
        >
          <AnimatedTileValue raw={MOCK_PORTFOLIO.netWorth} />
        </span>
        <span className="flex items-center gap-1 text-[13px] font-medium text-emerald-400">
          <TrendingUp size={13} /> {MOCK_PORTFOLIO.netWorthChange} / {MOCK_PORTFOLIO.dayPnl}
        </span>
      </div>
      <div className="">
        <NetWorthChart />
      </div>
    </Card>
  );
}

// ─── Risk score ───────────────────────────────────────────────────────────────

function RiskScoreCard() {
  const score = MOCK_PORTFOLIO.riskScore;
  const scoreColor = score >= 70 ? "text-red-400" : score >= 45 ? "text-amber-400" : "text-emerald-400";
  const scoreBg   = score >= 70 ? "bg-red-500"   : score >= 45 ? "bg-amber-500"   : "bg-emerald-500";

  return (
    <Card className="flex flex-col justify-between p-5">
      <div>
        <CardHeader label="Risk score" href="/portfolio" />
        <div className="mt-3 flex items-baseline gap-2">
          <span className={cn("font-mono text-[2rem] font-semibold leading-none tracking-tight", scoreColor)}>{score}</span>
          <span className={cn("text-[12px] font-medium", scoreColor)}>{MOCK_PORTFOLIO.riskLabel}</span>
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/6">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
            className={cn("h-full rounded-full", scoreBg)}
          />
        </div>
      </div>


      <div className="mt-auto flex items-end justify-between gap-4 border-t border-white/6 pt-4">
        {MOCK_RISK_FACTORS.map((factor) => (
          <div key={factor.label} className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-neutral-600">{factor.label}</div>
            <div className={cn("font-mono text-[13px] font-semibold", factor.tone)}>{factor.value}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ─── Positions ────────────────────────────────────────────────────────────────

function PositionsCard() {
  return (
    <Card className="p-5">
      <CardHeader label="Positions" href="/portfolio" />
      <div className="mt-3 space-y-2">
        {MOCK_PORTFOLIO.positions.map((pos, i) => (
          <div
            key={pos.protocol + pos.asset}
            className="flex items-center justify-between rounded-lg border border-white/5 bg-white/2 px-3 py-2.5 transition-colors hover:border-white/10 hover:bg-white/[0.035]"
          >
            <div className="min-w-0">
              <div className="text-[13px] font-medium text-neutral-200">{pos.asset}</div>
              <div className="text-[11px] text-neutral-600">
                {pos.protocol} · {pos.type}
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="font-mono text-[13px] text-white">
                <AnimatedTileValue raw={pos.value} delay={i * 60} />
              </div>
              {pos.health !== null ? (
                <div className="text-[11px] text-neutral-600">
                  HF{" "}
                  <span className={pos.health < 1.5 ? "text-red-400" : pos.health < 2 ? "text-amber-400" : "text-emerald-400"}>
                    {pos.health}
                  </span>
                </div>
              ) : (
                <div className={cn("text-[11px]", riskColor(pos.risk))}>
                  {pos.risk === "low" ? "OK" : "Review"}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ─── Allocation ───────────────────────────────────────────────────────────────

function AllocationCard() {
  return (
    <Card className="p-5">
      <CardHeader label="Allocation" href="/portfolio" />
      <div className="mt-4 space-y-3">
        {MOCK_ALLOCATION.map((item) => (
          <div key={item.label}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-[12px]">
              <span className="text-neutral-300">{item.label}</span>
              <span className="font-mono text-neutral-200">{item.value}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/6">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.share}%` }}
                  transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
                  className={cn("h-full rounded-full", item.color)}
                />
              </div>
              <span className="w-8 text-right font-mono text-[11px] text-neutral-500">{item.share}%</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 border-t border-white/6 pt-4">
        {MOCK_ALLOCATION_SUMMARY.map((item) => (
          <div key={item.label} className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-neutral-600">{item.label}</div>
            <div className="font-mono text-[13px] font-semibold text-neutral-200">{item.value}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ─── Market movers ────────────────────────────────────────────────────────────

function MarketMoversCard() {
  return (
    <Card className="p-5">
      <CardHeader label="Market movers" href="/markets" />
      <div className="mt-3 grid grid-cols-2 gap-2">
        {MOCK_MOVERS.map((m) => (
          <div
            key={m.label}
            className="rounded-lg border border-white/5 bg-white/2 px-3 py-2.5 transition-colors hover:border-white/10 hover:bg-white/[0.035]"
          >
            <div className="text-[10px] text-neutral-600">{m.label}</div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-[14px] font-semibold text-white">{m.value}</span>
              <span className={cn("flex items-center gap-0.5 text-[10px]", m.up ? "text-emerald-400" : "text-red-400")}>
                {m.up ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
                {m.change}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ─── Reading ──────────────────────────────────────────────────────────────────

function ReadingCard({ articles, loading }: {
  articles: SavedArticle[];
  loading: boolean;
}) {
  return (
    <Card className="p-5">
      <CardHeader label="Reading" href="/articles" />

      <div className="mt-3 space-y-2">
        {loading ? (
          <CompactSkeleton />
        ) : articles.length === 0 ? (
          <p className="text-[12px] text-neutral-600">No saved articles.</p>
        ) : (
          <AnimatePresence mode="popLayout">
            {articles.slice(0, 4).map((a) => (
              <SavedArticleRow key={a.id} article={a} />
            ))}
          </AnimatePresence>
        )}
      </div>
    </Card>
  );
}

function SavedArticleRow({ article }: { article: SavedArticle }) {
  return (
    <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
      <Link
        href={`/articles/${article.id}`}
        className="group block rounded-lg border border-white/5 bg-white/2 px-3 py-2.5 transition-colors hover:border-white/10 hover:bg-white/[0.035]"
      >
        <div className="flex items-center gap-2">
          <span className="text-[9px] uppercase tracking-wider text-neutral-600">{article.tag}</span>
          <span className="text-[10px] text-neutral-700">·</span>
          <span className="text-[10px] text-neutral-600">{article.readingTimeMinutes} min read</span>
        </div>
        <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-neutral-300 transition-colors group-hover:text-white">
          {article.title}
        </p>
      </Link>
    </motion.div>
  );
}

// ─── News ─────────────────────────────────────────────────────────────────────

function NewsCard({ latest, saved, loading, onUnsave }: {
  latest: LatestNews[];
  saved: SavedNews[];
  loading: boolean;
  onUnsave: (id: string) => void;
}) {
  return (
    <Card className="p-5">
      <CardHeader label="News" href="/news" />

      <div className="mt-3 space-y-0.5">
        {latest.slice(0, 2).map((n) => (
          <Link key={n.id} href={`/news/${n.id}`} className="group block py-1.5 transition-colors">
            <span className="text-[9px] uppercase tracking-wider text-neutral-600">{n.tag}</span>
            <p className="text-[12px] leading-snug text-neutral-300 line-clamp-1 group-hover:text-white transition-colors">{n.title}</p>
          </Link>
        ))}
      </div>

      <div className="mt-3 border-t border-white/6 pt-3">
        <div className="text-[10px] uppercase tracking-wider text-neutral-600">
          Saved{saved.length > 0 ? ` · ${saved.length}` : ""}
        </div>
        <div className="mt-1.5 space-y-0.5">
          {loading ? (
            <CompactSkeleton />
          ) : saved.length === 0 ? (
            <p className="text-[12px] text-neutral-600">No saved news.</p>
          ) : (
            <AnimatePresence mode="popLayout">
              {saved.slice(0, 3).map((n) => (
                <CompactRow key={n.id} title={n.title} href={`/news/${n.id}`} onUnsave={() => onUnsave(n.id)} />
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </Card>
  );
}

// ─── Shared compact row ───────────────────────────────────────────────────────

function CompactRow({ title, href, onUnsave }: { title: string; href: string; onUnsave: () => void }) {
  const [removing, setRemoving] = useState(false);
  const unsave = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (removing) return;
    setRemoving(true);
    onUnsave();
  };
  return (
    <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
      <Link href={href} className="group flex items-center justify-between gap-2 py-1.5">
        <p className="min-w-0 flex-1 truncate text-[12px] text-neutral-300 group-hover:text-white transition-colors">{title}</p>
        <button
          type="button"
          onClick={unsave}
          disabled={removing}
          className="shrink-0 text-neutral-700 opacity-0 transition-opacity hover:text-neutral-400 group-hover:opacity-100 disabled:opacity-40"
        >
          <X size={12} />
        </button>
      </Link>
    </motion.div>
  );
}

function CompactSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2].map((i) => (
        <div key={i} className="animate-pulse h-3 w-4/5 rounded-full bg-white/6" />
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function DashboardClient({}: { username?: string }) {
  const [articles, setArticles] = useState<SavedArticle[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [news, setNews] = useState<SavedNews[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [latestNews, setLatestNews] = useState<LatestNews[]>([]);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    let active = true;

    fetch("/api/articles/saved", { credentials: "include" })
      .then(async (r) => { if (!active || !r.ok) return; setArticles((await r.json()) as SavedArticle[]); })
      .catch(() => {}).finally(() => { if (active) setLoadingArticles(false); });

    fetch("/api/news/saved", { credentials: "include" })
      .then(async (r) => { if (!active || !r.ok) return; setNews((await r.json()) as SavedNews[]); })
      .catch(() => {}).finally(() => { if (active) setLoadingNews(false); });

    fetch("/api/news?published=true&order=createdAt&take=3")
      .then(async (r) => { if (!active || !r.ok) return; const { items } = await r.json() as { items: LatestNews[] }; setLatestNews(items); })
      .catch(() => {});

    return () => { active = false; };
  }, []);

  return (
    <main className="flex-1 bg-[#0f0f0f] text-white">
      <section className="mx-auto max-w-6xl px-6 py-10">
        <HeroCard />

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <PositionsCard />
          <ReadingCard
            articles={articles}
            loading={loadingArticles}
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <AllocationCard />
          <MarketMoversCard />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <RiskScoreCard />
          <NewsCard
            latest={latestNews}
            saved={news}
            loading={loadingNews}
            onUnsave={(id) => setNews((p) => p.filter((x) => x.id !== id))}
          />
        </div>
      </section>
    </main>
  );
}
