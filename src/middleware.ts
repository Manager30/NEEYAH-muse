import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

// Protect account and admin paths early; pages and API handlers still verify access server-side.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (pathname.startsWith("/admin")) {
    const role = token?.role as string | undefined;
    if (role !== "admin") {
      const url = req.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  if (pathname.startsWith("/control-room")) {
    const url = req.nextUrl.clone();
    if (token?.role === "admin") {
      url.pathname = "/admin";
      return NextResponse.redirect(url);
    }
    url.pathname = "/auth/signin";
    url.searchParams.set("mode", "admin");
    url.searchParams.set("callbackUrl", "/admin");
    return NextResponse.redirect(url);
  }

  if ((pathname.startsWith("/account") || pathname.startsWith("/dashboard")) && !token) {
    const url = req.nextUrl.clone();
    url.pathname = "/auth/signin";
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/checkout") && !token) {
    const url = req.nextUrl.clone();
    url.pathname = "/signup";
    url.searchParams.set("callbackUrl", "/checkout");
    url.searchParams.set("notice", "checkout");
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/dashboard") && token?.role === "admin") {
    const url = req.nextUrl.clone();
    url.pathname = "/admin";
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/wishlist") && !token) {
    const url = req.nextUrl.clone();
    url.pathname = "/auth/signin";
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/control-room/:path*", "/account/:path*", "/dashboard/:path*", "/wishlist/:path*", "/checkout", "/checkout/:path*"],
};
