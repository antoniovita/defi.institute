import { HttpError } from "./responses";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getString(body: Record<string, unknown>, key: string) {
  const value = body[key];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export function getBoolean(body: Record<string, unknown>, key: string) {
  const value = body[key];
  return typeof value === "boolean" ? value : null;
}

export function toBool(value: string | null) {
  if (!value) return null;
  const v = value.toLowerCase();
  if (v === "true" || v === "1" || v === "yes") return true;
  if (v === "false" || v === "0" || v === "no") return false;
  return null;
}

export function toPositiveInt(value: string | null, fallback: number) {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export function getLocale(value: string | null) {
  const locale = (value || "").trim().toLowerCase();
  if (!locale) return "pt";
  if (!/^[a-z]{2}([-_][a-z]{2})?$/.test(locale)) return null;
  return locale.replace("_", "-");
}

export async function parseJsonBody(req: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new HttpError("Invalid JSON body", 400);
  }
  if (!isRecord(body)) throw new HttpError("Invalid body", 400);
  return body;
}

/**
 * Reads string fields from either a JSON or application/x-www-form-urlencoded
 * request body, returning `undefined` for any field that is missing or not a string.
 */
export async function readStringFields<K extends string>(
  request: Request,
  keys: readonly K[]
): Promise<Partial<Record<K, string>>> {
  const contentType = request.headers.get("content-type") ?? "";
  const result: Partial<Record<K, string>> = {};

  if (contentType.includes("application/json")) {
    const body = (await request.json()) as unknown;
    if (!isRecord(body)) return result;
    for (const key of keys) {
      const value = body[key];
      if (typeof value === "string") result[key] = value;
    }
    return result;
  }

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const form = await request.formData();
    for (const key of keys) {
      const value = form.get(key);
      if (typeof value === "string") result[key] = value;
    }
    return result;
  }

  return result;
}
