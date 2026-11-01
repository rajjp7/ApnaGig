import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionRole = request.cookies.get("apnagig_session_role")?.value;

  // Protect worker dashboard and settings
  if (pathname.startsWith("/dashboard") || pathname === "/settings") {
    if (sessionRole !== "worker") {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("role", "worker");
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect recruiter dashboard
  if (pathname.startsWith("/recruiter-dashboard")) {
    if (sessionRole !== "recruiter") {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("role", "recruiter");
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // If already logged in and visiting login or signup, redirect to respective dashboard
  if (pathname === "/login" || pathname === "/signup") {
    if (sessionRole === "worker") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    if (sessionRole === "recruiter") {
      return NextResponse.redirect(new URL("/recruiter-dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/recruiter-dashboard/:path*",
    "/settings",
    "/login",
    "/signup",
  ],
};

