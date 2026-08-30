export type RecentScan = {
  address: string;
  label?: string;
  totalValue: string;
  score: number;
  scannedAt: string;
};

const KEY = "recent_scans";
const MAX = 6;

export function getRecentScans(): RecentScan[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as RecentScan[]) : [];
  } catch {
    return [];
  }
}

export function pushRecentScan(scan: Omit<RecentScan, "scannedAt">) {
  if (typeof window === "undefined") return;
  try {
    const existing = getRecentScans().filter(
      (s) => s.address.toLowerCase() !== scan.address.toLowerCase()
    );
    const next = [{ ...scan, scannedAt: new Date().toISOString() }, ...existing].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore quota / serialization errors
  }
}
