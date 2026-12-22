import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "wellness_session";

async function validSession(token?: string) {
  const value = process.env.AUTH_SECRET;
  if (!token || !value || value.length < 32) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(value));
    return typeof payload.sub === "string";
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!(await validSession(token))) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/journal/:path*", "/analytics/:path*", "/planner/:path*"],
};
