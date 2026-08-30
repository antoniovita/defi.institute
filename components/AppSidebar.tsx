"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  BriefcaseBusiness,
  ChevronsUpDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Plus,
  Terminal,
  TrendingUp,
  UserCircle,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { ADMIN_NAV_ITEM, AUTH_NAV_ITEMS, isActivePath, type AppNavItem } from "@/components/navigation";
import { ConnectWalletModal } from "@/components/ConnectWalletModal";

type SidebarUser = {
  username: string;
  role: string;
};

type Props = {
  user: SidebarUser;
};

// single source of truth for the sidebar's horizontal margin — header,
// nav, and footer all inherit this instead of each declaring their own px-*
const SIDEBAR_INSET = "px-4";

const NAV_ICONS: Record<string, LucideIcon> = {
  "/dashboard": LayoutDashboard,
  "/portfolio/dashboard": BriefcaseBusiness,
  "/portfolio": BriefcaseBusiness,
  "/markets": TrendingUp,
  "/articles": BookOpen,
  "/news": Newspaper,
  "/account": UserCircle,
  "/console": Terminal,
};

// mock — replace with the user's real connected wallets
type SidebarWallet = { address: string; label: string };

const MOCK_WALLETS: SidebarWallet[] = [
  { address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", label: "Main" },
  { address: "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B", label: "Degen" },
  { address: "0x50EC05ADe8280758E2077fcBC08D878D4aef79C3", label: "Cold" },
];

function shortAddress(addr: string) {
  if (!addr || addr.length < 10) return addr;
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function NavItem({ item, active, onNavigate }: { item: AppNavItem; active: boolean; onNavigate?: () => void }) {
  const Icon = NAV_ICONS[item.href] ?? LayoutDashboard;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={cn(
        "group relative flex items-center gap-3 rounded-lg py-2 pl-3 pr-3 text-[13.5px] transition-colors",
        active
          ? "bg-white/6 font-medium text-white"
          : "font-normal text-neutral-500 hover:bg-white/3 hover:text-neutral-200"
      )}
    >
      <Icon
        size={16}
        strokeWidth={1.75}
        className={cn(
          "shrink-0 transition-colors",
          active ? "text-neutral-100" : "text-neutral-600 group-hover:text-neutral-300"
        )}
      />
      {item.label}
    </Link>
  );
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="pb-2 pl-3 text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-700">
      {children}
    </div>
  );
}

function WalletSwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const [active, setActive] = useState<SidebarWallet>(MOCK_WALLETS[0]);
  const [open, setOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (!open) return;
      if (ref.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-full left-0 right-0 mb-2 overflow-hidden rounded-xl border border-white/[0.07] bg-[#161616] p-1.5 shadow-[0_16px_50px_rgba(0,0,0,0.6)]"
          >
            {MOCK_WALLETS.map((w) => (
              <button
                key={w.address}
                type="button"
                onClick={() => {
                  setActive(w);
                  setOpen(false);
                  router.push(`/portfolio/report/${w.address}`);
                  onNavigate?.();
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors",
                  w.address === active.address
                    ? "bg-white/6 text-white"
                    : "text-neutral-300 hover:bg-white/6 hover:text-white"
                )}
              >
                <Wallet size={14} className="shrink-0 text-neutral-500" />
                <span className="min-w-0 flex-1 truncate">{w.label}</span>
                <span className="shrink-0 font-mono text-[11px] text-neutral-600">{shortAddress(w.address)}</span>
              </button>
            ))}
            <div className="my-1 border-t border-white/6" />
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setConnectOpen(true);
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-neutral-300 transition-colors hover:bg-white/6 hover:text-white"
            >
              <Plus size={14} className="text-neutral-500" /> Add wallet
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-white/3"
      >
        <Wallet size={16} className="shrink-0 text-neutral-500" />
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-medium text-neutral-200">{active.label}</div>
          <div className="font-mono text-[11px] text-neutral-600">{shortAddress(active.address)}</div>
        </div>
        <ChevronsUpDown size={14} className="shrink-0 text-neutral-700 transition-colors group-hover:text-neutral-400" />
      </button>

      <AnimatePresence>
        {connectOpen && <ConnectWalletModal onClose={() => setConnectOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}

function ProfileCard({ user }: { user: SidebarUser }) {
  const signOut = async () => {
    await fetch("/api/logout", { method: "POST", credentials: "include" });
    window.dispatchEvent(new Event("auth-changed"));
    window.location.href = "/";
  };

  const initial = user.username.charAt(0).toUpperCase();

  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-white/6 bg-white/2 px-3 py-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/8 text-[12px] font-semibold text-neutral-200">
        {initial}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-medium text-neutral-200">{user.username}</div>
        <div className="mt-0.5 text-[10px] uppercase tracking-wider text-neutral-600">{user.role}</div>
      </div>
      <button
        type="button"
        aria-label="Sign out"
        onClick={signOut}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-white/6 hover:text-neutral-200"
      >
        <LogOut size={14} />
      </button>
    </div>
  );
}

function SidebarContent({ user, onNavigate }: Props & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const platform = AUTH_NAV_ITEMS.slice(0, 3);
  const content = AUTH_NAV_ITEMS.slice(3, 5);
  const showConsole = user.role === "ADMIN";

  return (
    <div className="flex h-full flex-col bg-linear-to-b from-[#111111] to-[#0d0d0d]">
      <div className={cn("flex h-16 items-center", SIDEBAR_INSET)}>
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="text-[18px] font-bold tracking-tight text-white transition-opacity hover:opacity-80"
          style={{ fontFamily: '"Georgia Pro", Georgia, serif' }}
        >
          Cofano
        </Link>
      </div>

      <nav aria-label="Primary" className={cn("flex-1 space-y-6 overflow-y-auto py-3", SIDEBAR_INSET)}>
        <div>
          <GroupLabel>Platform</GroupLabel>
          <div className="space-y-1">
            {platform.map((item) => (
              <NavItem key={item.href} item={item} active={isActivePath(pathname, item.match)} onNavigate={onNavigate} />
            ))}
          </div>
        </div>

        <div>
          <GroupLabel>Content</GroupLabel>
          <div className="space-y-1">
            {content.map((item) => (
              <NavItem key={item.href} item={item} active={isActivePath(pathname, item.match)} onNavigate={onNavigate} />
            ))}
          </div>
        </div>

        {showConsole && (
          <div>
            <GroupLabel>Admin</GroupLabel>
            <NavItem item={ADMIN_NAV_ITEM} active={isActivePath(pathname, ADMIN_NAV_ITEM.match)} onNavigate={onNavigate} />
          </div>
        )}
      </nav>

      <div className={cn("space-y-3 py-4", SIDEBAR_INSET)}>
        <WalletSwitcher onNavigate={onNavigate} />
        <div className="h-px bg-white/6" />
        <ProfileCard user={user} />
      </div>
    </div>
  );
}

export function AppSidebar({ user }: Props) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    queueMicrotask(() => setMobileOpen(false));
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <>
      <aside className="hidden h-screen w-60 shrink-0 border-r border-white/6 lg:sticky lg:top-0 lg:block">
        <SidebarContent user={user} />
      </aside>

      <header className="sticky top-0 z-50 hidden h-14 items-center justify-between border-b border-white/6 bg-[#0f0f0f]/90 px-4 backdrop-blur-md max-lg:flex">
        <span
          className="text-[17px] font-bold tracking-tight text-white"
          style={{ fontFamily: '"Georgia Pro", Georgia, serif' }}
        >
          Cofano
        </span>
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileOpen((v) => !v)}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.07] bg-white/2 text-neutral-400 transition-colors hover:text-white"
        >
          {mobileOpen ? <X size={15} /> : <Menu size={15} />}
        </button>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden!" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="absolute left-0 top-0 h-full w-72 border-r border-white/6"
            onClick={(event) => event.stopPropagation()}
          >
            <SidebarContent user={user} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}
    </>
  );
}
