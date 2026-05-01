import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Edge middleware: defense in depth alongside `next.config` headers.
 * Keep logic minimal for latency; heavy auth will live here later (JWT/session cookie checks).
 */
export function middleware(_: NextRequest) {
  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
