import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/Resume") {
    return NextResponse.redirect(new URL("/resume", request.url), 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/Resume", "/resume"],
};
