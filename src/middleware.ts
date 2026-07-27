import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/admin",
  "/manager",
  "/customer",
  "/deliveryman",
  "/receiver",
  "/dashboard",
];
const AUTH_ROUTES = ["/login"];

function homeForRole(role?: string) {
  if (role === "SUPER_ADMIN") return "/admin";
  if (role === "MANAGER") return "/manager";
  if (role === "CUSTOMER") return "/customer";
  if (role === "DELIVERY_MAN") return "/deliveryman";
  if (role === "RECEIVER") return "/receiver";
  return "/dashboard";
}

function roleForPath(pathname: string) {
  if (pathname.startsWith("/admin")) return "SUPER_ADMIN";
  if (pathname.startsWith("/manager")) return "MANAGER";
  if (pathname.startsWith("/customer")) return "CUSTOMER";
  if (pathname.startsWith("/deliveryman")) return "DELIVERY_MAN";
  if (pathname.startsWith("/receiver")) return "RECEIVER";
  return null;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthenticated = request.cookies.get("pm_authenticated")?.value === "1";
  const role = request.cookies.get("pm_role")?.value;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const requiredRole = roleForPath(pathname);
  if (requiredRole && isAuthenticated && role && role !== requiredRole) {
    return NextResponse.redirect(new URL(homeForRole(role), request.url));
  }

  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL(homeForRole(role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/manager/:path*",
    "/customer/:path*",
    "/deliveryman/:path*",
    "/receiver/:path*",
    "/dashboard/:path*",
    "/login",
  ],
};
