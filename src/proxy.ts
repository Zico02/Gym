import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Early exit for visitors without a session. The real check is requireAdmin() on the server.
  if (pathname.startsWith("/admin")) {
    if (pathname !== "/admin/login" && !request.cookies.has("gym_admin")) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  // "/" goes to the visitor's language, French by default.
  const wanted = (request.headers.get("accept-language") ?? "").toLowerCase().split(",").map((l) => l.trim().slice(0, 2));
  const lang = wanted.find((l) => ["fr", "en", "ar"].includes(l)) ?? "fr";
  const response = NextResponse.redirect(new URL(`/${lang}`, request.url));
  response.headers.set("Vary", "Accept-Language");
  return response;
}

export const config = { matcher: ["/", "/admin/:path*"] };
