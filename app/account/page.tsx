"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Bell,
  CreditCard,
  Fingerprint,
  Languages,
  Laptop,
  LogOut,
  Moon,
  Shield,
  Sun,
  UserCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { CardHeader } from "@/components/ui/CardHeader";

type ApiUser = {
  id: string;
  username: string;
  role: "ADMIN" | "USER" | "CONTRIBUTOR";
  locale: string;
  theme: "DARK" | "LIGHT";
};

type LoadState =
  | { status: "loading" }
  | { status: "unauthorized" }
  | { status: "ready"; user: ApiUser }
  | { status: "error" };

type AccountSection =
  | "profile"
  | "security"
  | "sessions"
  | "notifications"
  | "billing"
  | "theme-language";

type ThemeMode = "dark" | "light";
type LanguageOption = { code: string; label: string; name: string };

const LANGUAGES: LanguageOption[] = [
  { code: "en", label: "EN", name: "English" },
  { code: "pt", label: "PT", name: "Português" },
  { code: "es", label: "ES", name: "Español" },
  { code: "fr", label: "FR", name: "Français" },
];

function applyTheme(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle("theme-light", theme === "light");
}

function RoleBadge({ role }: { role: ApiUser["role"] }) {
  const style =
    role === "ADMIN"
      ? "border-amber-500/20 bg-amber-500/10 text-amber-200"
      : role === "CONTRIBUTOR"
        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-200"
        : "border-white/10 bg-white/4 text-neutral-200";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] uppercase tracking-[0.18em]",
        style
      )}
    >
      {role}
    </span>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [section, setSection] = useState<AccountSection>("profile");
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [language, setLanguage] = useState<LanguageOption>(LANGUAGES[0]);

  const loginHref = useMemo(
    () => `/login?next=${encodeURIComponent("/account")}`,
    []
  );

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const res = await fetch("/api/me", {
          method: "GET",
          credentials: "include",
        });
        if (!active) return;

        if (res.status === 401) {
          setState({ status: "unauthorized" });
          return;
        }

        if (!res.ok) {
          setState({ status: "error" });
          return;
        }

        const body = (await res.json().catch(() => null)) as
          | { ok?: boolean; user?: ApiUser }
          | null;

        if (!body?.user) {
          setState({ status: "error" });
          return;
        }

        const u = body.user;
        setState({ status: "ready", user: u });

        // seed theme/locale from DB, falling back to localStorage
        const dbTheme: ThemeMode = u.theme === "LIGHT" ? "light" : "dark";
        setTheme(dbTheme);
        applyTheme(dbTheme);
        try { window.localStorage.setItem("theme", dbTheme); } catch {}

        const dbLocale = u.locale ?? "en";
        const found = LANGUAGES.find((l) => l.code === dbLocale) ?? LANGUAGES[0];
        setLanguage(found);
        try { window.localStorage.setItem("language", found.code); } catch {}
      } catch {
        if (!active) return;
        setState({ status: "error" });
      }
    };

    void run();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    const key = hash.replace(/^#/, "");
    if (
      key === "profile" ||
      key === "security" ||
      key === "sessions" ||
      key === "notifications" ||
      key === "billing" ||
      key === "theme-language"
    ) {
      setSection(key);
    }
  }, []);

  const savePreference = async (patch: { theme?: ThemeMode; locale?: string }) => {
    try {
      await fetch("/api/me/preferences", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(patch.theme ? { theme: patch.theme } : {}),
          ...(patch.locale ? { locale: patch.locale } : {}),
        }),
      });
    } catch {}
  };

  const onLogout = async () => {
    if (logoutBusy) return;
    setLogoutBusy(true);
    try {
      await fetch("/api/logout", { method: "POST", credentials: "include" });
    } finally {
      setLogoutBusy(false);
      router.refresh();
      router.replace("/");
    }
  };

  const navItems: Array<{
    key: AccountSection;
    label: string;
    icon: React.ReactNode;
  }> = [
    { key: "profile", label: "Profile", icon: <UserCircle size={16} /> },
    { key: "security", label: "Security", icon: <Fingerprint size={16} /> },
    { key: "sessions", label: "Sessions", icon: <Laptop size={16} /> },
    { key: "notifications", label: "Notifications", icon: <Bell size={16} /> },
    { key: "billing", label: "Billing", icon: <CreditCard size={16} /> },
    { key: "theme-language", label: "Theme & language", icon: <Languages size={16} /> },
  ];

  return (
    <main className="flex-1 bg-[#0f0f0f] text-white">
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="grid gap-10 lg:grid-cols-[260px_1fr] lg:items-start">
          <aside className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-white/[0.07] bg-white/2 p-4">
              <div className="px-3 py-2">
                <div className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">
                  Account
                </div>
                <div className="mt-2 flex items-center gap-2 text-[14px] font-medium">
                  <UserCircle size={16} className="text-neutral-400" />
                  <span className="text-white">
                    @
                    {state.status === "ready"
                      ? state.user.username
                      : "admin"}
                  </span>
                </div>
                {state.status === "ready" ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-neutral-500">
                    <RoleBadge role={state.user.role} />
                    <span className="text-neutral-700">·</span>
                    <span className="truncate">ID {state.user.id}</span>
                  </div>
                ) : null}
              </div>

              <nav className="mt-2 flex flex-col gap-0.5">
                {navItems.map((item) => {
                  const active = item.key === section;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setSection(item.key);
                        if (typeof window !== "undefined") window.location.hash = item.key;
                      }}
                      className={cn(
                        "flex items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors",
                        active
                          ? "text-white bg-white/8"
                          : "text-neutral-500 hover:text-neutral-200 hover:bg-white/4"
                      )}
                    >
                      <span className="text-neutral-400">{item.icon}</span>
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              <div className="mt-3 border-t border-white/6 pt-3 px-3">
                {state.status === "ready" ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    disabled={logoutBusy}
                    className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/4 px-3 py-2.5 text-[13px] text-neutral-300 transition-colors hover:bg-white/6 hover:text-white disabled:pointer-events-none disabled:opacity-50"
                  >
                    <span className="flex items-center gap-2">
                      <LogOut size={16} className="text-neutral-400" />
                      Sign out
                    </span>
                    <span className="text-neutral-700">→</span>
                  </button>
                ) : (
                  <Link
                    href={loginHref}
                    className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/4 px-3 py-2.5 text-[13px] text-neutral-300 transition-colors hover:bg-white/6 hover:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <Shield size={16} className="text-neutral-400" />
                      Sign in
                    </span>
                    <span className="text-neutral-700">→</span>
                  </Link>
                )}
              </div>
            </div>
          </aside>

          <div>
            {state.status === "loading" ? (
              <Card className="p-5">
                <div className="h-5 w-40 rounded bg-white/10" />
                <div className="mt-4 grid gap-2">
                  <div className="h-4 w-72 rounded bg-white/10" />
                  <div className="h-4 w-56 rounded bg-white/10" />
                </div>
              </Card>
            ) : null}

            {state.status === "unauthorized" ? (
              <Card className="p-5">
                <div className="flex items-start gap-3">
                  <Shield size={18} className="mt-0.5 text-neutral-400" />
                  <div>
                    <div className="text-[13px] font-medium text-white">
                      Restricted area
                    </div>
                    <p className="mt-2 text-[13px] leading-6 text-neutral-400">
                      Sign in to access your account.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link
                        href={loginHref}
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-white/[0.10] bg-white/8 px-4 text-[13px] font-medium text-white transition-colors hover:bg-white/10 active:translate-y-px"
                      >
                        Sign in
                      </Link>
                      <Link
                        href="/articles"
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/2 px-4 text-[13px] text-neutral-300 transition-colors hover:bg-white/6 hover:text-white active:translate-y-px"
                      >
                        Browse articles
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            ) : null}

            {state.status === "error" ? (
              <Card className="border-red-500/20 bg-red-500/10 p-5">
                <div className="text-[13px] font-medium text-red-100">
                  Couldn&apos;t load your account
                </div>
                <p className="mt-2 text-[13px] leading-6 text-red-200/80">
                  Try reloading the page.
                </p>
              </Card>
            ) : null}

            {state.status === "ready" ? (
              <div>
                {section === "profile" ? (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <Card className="p-5">
                      <CardHeader label="Profile" />
                      <div className="mt-4 flex items-start gap-3">
                        <UserCircle size={18} className="mt-0.5 text-neutral-400" />
                        <div>
                          <div className="text-[18px] font-semibold tracking-tight text-white">
                            @{state.user.username}
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-neutral-500">
                            <RoleBadge role={state.user.role} />
                            <span className="text-neutral-700">·</span>
                            <span className="truncate">ID {state.user.id}</span>
                          </div>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-5">
                      <CardHeader label="Session" />
                      <div className="mt-4 flex items-start gap-3">
                        <BadgeCheck size={18} className="mt-0.5 text-neutral-400" />
                        <p className="text-[14px] leading-7 text-neutral-400">
                          Session via httpOnly cookie. Coming soon: active sessions and history.
                        </p>
                      </div>
                    </Card>
                  </div>
                ) : null}

                {section === "security" ? (
                  <Card className="p-5">
                    <CardHeader label="Security" />
                    <div className="mt-4 flex items-start gap-3">
                      <Fingerprint size={18} className="mt-0.5 text-neutral-400" />
                      <p className="text-[14px] leading-7 text-neutral-400">
                        Coming soon: password change, recommendations and advanced controls.
                      </p>
                    </div>
                  </Card>
                ) : null}

                {section === "sessions" ? (
                  <Card className="p-5">
                    <CardHeader label="Sessions" />
                    <div className="mt-4 flex items-start gap-3">
                      <Laptop size={18} className="mt-0.5 text-neutral-400" />
                      <p className="text-[14px] leading-7 text-neutral-400">
                        Coming soon: active sessions per device with the option to sign them out.
                      </p>
                    </div>
                  </Card>
                ) : null}

                {section === "notifications" ? (
                  <Card className="p-5">
                    <CardHeader label="Notifications" />
                    <div className="mt-4 flex items-start gap-3">
                      <Bell size={18} className="mt-0.5 text-neutral-400" />
                      <p className="text-[14px] leading-7 text-neutral-400">
                        Coming soon: alert, announcement and newsletter preferences.
                      </p>
                    </div>
                  </Card>
                ) : null}

                {section === "billing" ? (
                  <Card className="p-5">
                    <CardHeader label="Billing" />
                    <div className="mt-4 flex items-start gap-3">
                      <CreditCard size={18} className="mt-0.5 text-neutral-400" />
                      <p className="text-[14px] leading-7 text-neutral-400">
                        Coming soon: plan, invoices and payment methods.
                      </p>
                    </div>
                  </Card>
                ) : null}

                {section === "theme-language" ? (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <Card className="p-5">
                      <CardHeader label="Theme" />
                      <div className="mt-4 flex items-start gap-3">
                        {theme === "dark" ? (
                          <Sun size={18} className="mt-0.5 text-neutral-400" />
                        ) : (
                          <Moon size={18} className="mt-0.5 text-neutral-400" />
                        )}
                        <div className="flex-1">
                          <p className="text-[14px] leading-7 text-neutral-400">
                            Choose between dark and light mode.
                          </p>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {(["dark", "light"] as ThemeMode[]).map((opt) => {
                              const active = opt === theme;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => {
                                    setTheme(opt);
                                    applyTheme(opt);
                                    try { window.localStorage.setItem("theme", opt); } catch {}
                                    void savePreference({ theme: opt });
                                  }}
                                  className={cn(
                                    "inline-flex h-10 items-center justify-center rounded-xl border px-4 text-[13px] transition-colors",
                                    active
                                      ? "border-white/10 bg-white/8 text-white"
                                      : "border-white/10 bg-white/4 text-neutral-300 hover:bg-white/6 hover:text-white"
                                  )}
                                >
                                  {opt === "dark" ? "Dark" : "Light"}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-5">
                      <CardHeader label="Language" />
                      <div className="mt-4 flex items-start gap-3">
                        <Languages size={18} className="mt-0.5 text-neutral-400" />
                        <div className="flex-1">
                          <p className="text-[14px] leading-7 text-neutral-400">
                            Adjusts labels and app preferences.
                          </p>
                          <div className="mt-4 grid gap-2 sm:grid-cols-2">
                            {LANGUAGES.map((opt) => {
                              const active = opt.code === language.code;
                              return (
                                <button
                                  key={opt.code}
                                  type="button"
                                  onClick={() => {
                                    setLanguage(opt);
                                    try { window.localStorage.setItem("language", opt.code); } catch {}
                                    void savePreference({ locale: opt.code });
                                  }}
                                  className={cn(
                                    "flex items-center justify-between rounded-xl border px-4 py-3 text-[13px] transition-colors",
                                    active
                                      ? "border-white/10 bg-white/8 text-white"
                                      : "border-white/10 bg-white/4 text-neutral-300 hover:bg-white/6 hover:text-white"
                                  )}
                                >
                                  <span className="truncate">{opt.name}</span>
                                  <span className="text-[11px] uppercase tracking-[0.18em] text-neutral-500">
                                    {opt.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
