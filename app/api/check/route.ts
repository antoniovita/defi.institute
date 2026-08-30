import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/currentUser";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ allowed: false }, { status: 401 });
    }
    return NextResponse.json({ allowed: true, user }, { status: 200 });
  } catch {
    return NextResponse.json({ allowed: false }, { status: 500 });
  }
}

