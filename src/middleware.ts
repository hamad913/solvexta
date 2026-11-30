import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { CURRENCY_COOKIE, countryFromHeaders, currencyForCountry } from "@/lib/pricing/currency";

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser(); // also refreshes the session

  const path = req.nextUrl.pathname;
  if (!user && path.startsWith("/admin") && path !== "/admin/sign-in") {
    const url = req.nextUrl.clone(); url.pathname = "/admin/sign-in"; url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  if (!user && path.startsWith("/dashboard")) {
    const url = req.nextUrl.clone(); url.pathname = "/login"; url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  // Geolocation only sets the initial default; the visitor's own choice always wins.
  if (!req.cookies.get(CURRENCY_COOKIE)) {
    res.cookies.set(CURRENCY_COOKIE, currencyForCountry(countryFromHeaders(req.headers)), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 365, path: "/",
    });
  }
  return res;
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|api/webhooks).*)"] };
