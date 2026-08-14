import createMiddleware from "next-intl/middleware";
import { hasLocale } from "next-intl";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/auth.edge";
import { routing } from "@/i18n/routing";

const intlMiddleware = createMiddleware(routing);

const MEMBER_PROTECTED_PREFIXES = ["/dashboard", "/inquiries", "/projects"];
const ADMIN_PROTECTED_PREFIX = "/admin";
const ADMIN_ROLES = ["MASTER", "ADMIN", "STAFF"];

// Best-effort IP geolocation for first-visit locale selection.
// KR -> Korean, CN/HK/TW/MO -> Chinese, everything else -> English.
function detectLocaleFromGeo(request: NextRequest): (typeof routing.locales)[number] {
  const country =
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    request.headers.get("x-country-code") ??
    "";

  if (country === "KR") return "ko";
  if (["CN", "HK", "TW", "MO"].includes(country)) return "zh";
  if (country) return "en";
  return routing.defaultLocale;
}

export default auth((req) => {
  const { nextUrl } = req;
  const pathname = nextUrl.pathname;

  const localeMatch = pathname.match(/^\/(ko|zh|en)(\/|$)/);

  // No locale prefix yet: pick one (saved preference > geo IP > default) and redirect.
  if (!localeMatch) {
    const cookieLocale = req.cookies.get("NEXT_LOCALE")?.value;
    const locale = hasLocale(routing.locales, cookieLocale)
      ? cookieLocale
      : detectLocaleFromGeo(req);

    const url = nextUrl.clone();
    url.pathname = `/${locale}${pathname}`;
    const response = NextResponse.redirect(url);
    if (!cookieLocale) {
      response.cookies.set("NEXT_LOCALE", locale, { maxAge: 60 * 60 * 24 * 365 });
    }
    return response;
  }

  const locale = localeMatch[1];
  const rest = pathname.slice(locale.length + 1) || "/";

  const session = req.auth;
  const role = session?.user?.role;

  const isMemberProtected = MEMBER_PROTECTED_PREFIXES.some((p) => rest.startsWith(p));
  const isAdminProtected = rest.startsWith(ADMIN_PROTECTED_PREFIX);

  // Guests: no session, trying to reach a protected area -> send to login.
  if ((isMemberProtected || isAdminProtected) && !session) {
    const url = nextUrl.clone();
    url.pathname = `/${locale}/login`;
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  // A member trying to reach the admin workspace -> back to their dashboard.
  if (isAdminProtected && role && !ADMIN_ROLES.includes(role)) {
    const url = nextUrl.clone();
    url.pathname = `/${locale}/dashboard`;
    return NextResponse.redirect(url);
  }

  // Staff/admin/master always land in the admin workspace, not the client portal.
  if (isMemberProtected && role && ADMIN_ROLES.includes(role)) {
    const url = nextUrl.clone();
    url.pathname = `/${locale}/admin`;
    return NextResponse.redirect(url);
  }

  return intlMiddleware(req);
});

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
