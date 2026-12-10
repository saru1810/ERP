import { NextResponse, type NextRequest } from "next/server";
import { DEV_SKIP_AUTH, SESSION_COOKIE } from "@/lib/auth/constants";

// A cheap "does a session cookie exist?" gate. This is NOT authorization:
// every page, action and route handler re-checks the real session and role.
export function proxy(request: NextRequest) {
  if (DEV_SKIP_AUTH) return NextResponse.next(); // local development only
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: ["/portal/:path*", "/api/students/:path*"],
};
