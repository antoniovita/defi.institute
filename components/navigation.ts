export type AppNavItem = {
  href: string;
  label: string;
  match: string;
};

export const PUBLIC_NAV_ITEMS: AppNavItem[] = [
  { href: "/", label: "Home", match: "/" },
  { href: "/articles", label: "Research", match: "/articles" },
  { href: "/markets", label: "Markets", match: "/markets" },
  { href: "/portfolio", label: "Portfolio", match: "/portfolio" },
];

export const AUTH_NAV_ITEMS: AppNavItem[] = [
  { href: "/dashboard", label: "Dashboard", match: "/dashboard" },
  { href: "/portfolio/dashboard", label: "Portfolio", match: "/portfolio" },
  { href: "/markets", label: "Markets", match: "/markets" },
  { href: "/articles", label: "Articles", match: "/articles" },
  { href: "/news", label: "News", match: "/news" },
];

export const ADMIN_NAV_ITEM: AppNavItem = {
  href: "/console",
  label: "Console",
  match: "/console",
};

export function isActivePath(pathname: string, match: string) {
  if (match === "/") return pathname === "/";
  return pathname === match || pathname.startsWith(`${match}/`);
}
