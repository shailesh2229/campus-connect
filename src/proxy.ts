import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Optimistic check only: real permission checks happen again on the server
// (getCurrentUser / requireUser) next to every data read and action.
const PROTECTED = ["/dashboard", "/lost-found", "/notes", "/events", "/messages", "/profile", "/admin", "/notifications"];
const GUEST_ONLY = ["/", "/login", "/signup"];

async function hasValidSession(req: NextRequest) {
  const token = req.cookies.get("cc_session")?.value;
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
    return true;
  } catch {
    return false;
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const loggedIn = await hasValidSession(req);

  if (!loggedIn && PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    const url = new URL("/login", req.url);
    return NextResponse.redirect(url);
  }
  if (loggedIn && GUEST_ONLY.includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
