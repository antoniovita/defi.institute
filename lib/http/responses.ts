import { NextResponse } from "next/server";

export class HttpError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function handleRouteError(error: unknown, fallbackMessage: string) {
  if (error instanceof HttpError) return jsonError(error.message, error.status);
  console.error(error);
  return jsonError(fallbackMessage, 500);
}
