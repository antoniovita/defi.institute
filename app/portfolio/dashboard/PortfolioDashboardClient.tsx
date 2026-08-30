"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { TrendingDown, TrendingUp } from "lucide-react";

import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";
import { AnimatedTileValue } from "@/components/AnimatedTileValue";
import { cn } from "@/lib/utils";

type RiskLevel = "ok" | "warn" | "danger";

const MOCK_AGGREGATE = {
  totalValue: "$41,280",
  change: "+3.1%",
  pnl30d: "+$3,144",
  netApy: "2.4%",
  claimable: "$310.70",
  score: 62,
  scoreLabel: "Moderate",
};

type Wallet = {
  address: string;
  label: string;
  value: string;
  score: number;
  change: number;
};

const MOCK_WALLETS: Wallet[] = [
  { address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", label: "Main", value: "$15,470", score: 68, change: 2.41 },
  { address: "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B", label: "Degen", value: "$18,920", score: 74, change: -1.08 },
  { address: "0x50EC05ADe8280758E2077fcBC08D878D4aef79C3", label: "Cold", value: "$6,890", score: 34, change: 0.62 },
];

const MOCK_ALLOCATION = [
  { label: "Lending", value: "$21.4K", share: 52, color: "bg-emerald-400" },
  { label: "Staking", value: "$11.8K", share: 29, color: "bg-sky-400" },
  { label: "LP", value: "$5.2K", share: 13, color: "bg-amber-400" },
  { label: "Perps", value: "$2.5K", share: 6, color: "bg-red-400" },
];

const MOCK_CHAINS = [
  { label: "Ethereum", value: "$33.1K", share: 80, color: "bg-neutral-300" },
  { label: "Arbitrum", value: "$5.4K", share: 13, color: "bg-blue-400" },
  { label: "Base", value: "$2.8K", share: 7, color: "bg-indigo-400" },
];

const MOCK_RISK_FACTORS = [
  { label: "Health factor", value: "1.31", tone: "text-amber-400" },
  { label: "Top protocol", value: "58%", tone: "text-neutral-200" },
  { label: "Stable buffer", value: "22%", tone: "text-emerald-400" },
];

const MOCK_ALERTS = [
  { level: "warn" as RiskLevel, wallet: "Degen", title: "Health factor below safe threshold", description: "1.31 on Aave v3 — a 15% ETH drop could trigger liquidation." },
  { level: "warn" as RiskLevel, wallet: "Main", title: "High concentration in single asset", description: "71% of collateral in ETH. Consider diversifying." },
  { level: "ok" as RiskLevel, wallet: "Main", title: "Claimable rewards accumulating", description: "$262.50 in pending rewards sitting idle." },
];

const riskLevelColor: Record<RiskLevel, string> = {
  ok: "text-emerald-400",
  warn: "text-amber-400",
  danger: "text-red-400",
};

function scoreColor(score: number) {
  if (score >= 70) return "text-red-400";
  if (score >= 45) return "text-amber-400";
  return "text-emerald-400";
}

function scoreDot(score: number) {
  if (score >= 70) return "bg-red-400";
  if (score >= 45) return "bg-amber-400";
  return "bg-emerald-400";
}

function shortAddress(addr: string) {
  if (!addr || addr.length < 10) return addr;
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

function BarRow({ label, value, share, color }: { label: string; value: string; share: number; color: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3 text-[12px]">
        <span className="text-neutral-300">{label}</span>
        <span className="font-mono text-neutral-200">{value}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/6">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${share}%` }}
            transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
            className={cn("h-full rounded-full", color)}
          />
        </div>
        <span className="w-8 text-right font-mono text-[11px] text-neutral-500">{share}%</span>
      </div>
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function HeroCard() {
  const score = MOCK_AGGREGATE.score;
  const barColor = score >= 70 ? "bg-red-500" : score >= 45 ? "bg-amber-500" : "bg-emerald-500";
  return (
    <Card className="p-6 sm:p-7">
      <div className="text-[11px] uppercase tracking-[0.18em] text-neutral-500">Portfolio risk score</div>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <span
          className={"font-mono font-semibold leading-none tracking-tight text-white"}
          style={{ fontSize: "clamp(2.25rem, 10vw, 3.2rem)" }}
        >
          {score}
        </span>
        <span className={cn("text-[15px] font-medium", scoreColor(score))}>{MOCK_AGGREGATE.scoreLabel}</span>
      </div>

      <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/6">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          className={cn("h-full rounded-full", barColor)}
        />
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-neutral-700">
        <span>Low risk</span>
        <span>High risk</span>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/6 pt-5">
        {MOCK_RISK_FACTORS.map((f) => (
          <div key={f.label} className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-neutral-600">{f.label}</div>
            <div className={cn("mt-0.5 font-mono text-[15px] font-semibold", f.tone)}>{f.value}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ─── Wallets ──────────────────────────────────────────────────────────────────

function WalletsCard() {
  const router = useRouter();
  return (
    <Card className="p-5">
      <CardHeader label={`Wallets · ${MOCK_WALLETS.length}`} />
      <div className="mt-3 space-y-2">
        {MOCK_WALLETS.map((w, i) => (
          <button
            key={w.address}
            type="button"
            onClick={() => router.push(`/portfolio/report/${w.address}`)}
            className="group flex w-full items-center justify-between gap-4 rounded-lg border border-white/5 bg-white/2 px-3 py-2.5 text-left transition-colors hover:border-white/10 hover:bg-white/[0.035]"
          >
            <div className="flex items-center gap-2.5">
              <span className={cn("h-2 w-2 shrink-0 rounded-full", scoreDot(w.score))} />
              <div>
                <div className="text-[13px] font-medium text-neutral-200">{w.label}</div>
                <div className="font-mono text-[11px] text-neutral-600">{shortAddress(w.address)}</div>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <div className="text-right">
                <div className="font-mono text-[13px] text-white">
                  <AnimatedTileValue raw={w.value} delay={i * 60} />
                </div>
                <div className={cn("flex items-center justify-end gap-0.5 text-[11px]", w.change >= 0 ? "text-emerald-400" : "text-red-400")}>
                  {w.change >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {w.change >= 0 ? "+" : ""}{w.change}%
                </div>
              </div>
              <div className="w-9 text-right">
                <div className={cn("font-mono text-[15px] font-semibold", scoreColor(w.score))}>{w.score}</div>
                <div className="text-[9px] uppercase tracking-wider text-neutral-600">score</div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </Card>
  );
}

// ─── Alerts ───────────────────────────────────────────────────────────────────

function AlertsCard() {
  return (
    <Card className="p-5">
      <CardHeader label={`Alerts · ${MOCK_ALERTS.length}`} />
      <div className="mt-3 space-y-2.5">
        {MOCK_ALERTS.map((alert) => (
          <div
            key={alert.title}
            className="rounded-lg border border-white/5 bg-white/2 px-3 py-2.5"
          >
            <div className="flex items-start gap-2.5">
              <div className={cn("mt-1 h-1.5 w-1.5 shrink-0 rounded-full", scoreDot(alert.level === "warn" ? 50 : 30))} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className={cn("text-[13px] font-medium", riskLevelColor[alert.level])}>{alert.title}</p>
                  <span className="shrink-0 rounded-full border border-white/8 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-neutral-500">
                    {alert.wallet}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-5 text-neutral-500">{alert.description}</p>
              </div>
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
      <CardHeader label="Allocation" />
      <div className="mt-4 space-y-3">
        {MOCK_ALLOCATION.map((item) => (
          <BarRow key={item.label} {...item} />
        ))}
      </div>
    </Card>
  );
}

// ─── Chain exposure ───────────────────────────────────────────────────────────

function ChainExposureCard() {
  return (
    <Card className="p-5">
      <CardHeader label="Chain exposure" />
      <div className="mt-4 space-y-3">
        {MOCK_CHAINS.map((item) => (
          <BarRow key={item.label} {...item} />
        ))}
      </div>
    </Card>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function PortfolioDashboardClient() {
  return (
    <main className="flex-1 bg-[#0f0f0f] text-white">
      <section className="mx-auto max-w-6xl px-6 py-10">

        <HeroCard />

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <WalletsCard />
          <AlertsCard />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <AllocationCard />
          <ChainExposureCard />
        </div>
      </section>
    </main>
  );
}
