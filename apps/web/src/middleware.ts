import { NextRequest, NextResponse } from "next/server";
import { getCookie, deleteCookie } from "./lib/cookie-helper";
import { verifyJWT } from "./lib/jwt";

export async function middleware(req: NextRequest) {
  const isProduction = process.env.NODE_ENV === "production";
  const token = await getCookie("token");
  const sesionToken = await getCookie(
    isProduction
      ? "__Secure-next-auth.session-token"
      : "next-auth.session-token"
  );

  if (!token || !sesionToken) {
    await deleteCookie("token");
    return NextResponse.redirect(new URL("/", req.url));
  }
  const user = await verifyJWT(token as string);

  if (!user) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (user.role === "USER") {
    return NextResponse.redirect(new URL("/home", req.url));
  }

  if (user.role === "AGENT" && req.nextUrl.pathname === "/report") {
    return NextResponse.redirect(new URL("/chat", req.url));
  }

  if (
    user.role === "AGENT" &&
    !user.phoneNumber &&
    req.nextUrl.pathname !== "/phone"
  ) {
    return NextResponse.redirect(new URL("/phone", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/chat",
    "/chat/:path*",
    "/call",
    "/call-requests",
    "/phone",
    "/report",
  ],
};
