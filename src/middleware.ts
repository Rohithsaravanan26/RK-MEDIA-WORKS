import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Country-aware root routing:
 * - Direct links to /india and /global ALWAYS preserve their selected currency/region.
 * - Visiting / redirects based on server-side geo headers (x-vercel-ip-country / cf-ipcountry),
 *   falling back cleanly to /india if local/unspecified.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    const country =
      request.headers.get("x-vercel-ip-country") ||
      request.headers.get("cf-ipcountry") ||
      "IN";
    const targetRegion = country.toUpperCase() === "IN" ? "/india" : "/global";
    const url = request.nextUrl.clone();
    url.pathname = targetRegion;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};
