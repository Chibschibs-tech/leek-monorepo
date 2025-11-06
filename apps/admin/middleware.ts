import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const role = req.cookies.get("role")?.value || "guest";
  const url = req.nextUrl;
  const protectedPaths = ["/products", "/orders", "/categories", "/payment-methods", "/promos", "/customers", "/team", "/landing"];

  if (protectedPaths.some((p) => url.pathname.startsWith(p))) {
    if (role === "guest") {
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}
