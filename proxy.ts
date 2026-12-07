import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAdminEmail } from "@/lib/auth/admin-emails";
import {
  PARTICIPANT_SESSION_COOKIE,
  verifyParticipantToken,
} from "@/lib/auth/participant-token";

/**
 * Admin guard + Supabase Auth session refresh, plus the participant guard for
 * `/pick`.
 *
 * Next.js 16 calls this file `proxy.ts` (older versions called it
 * `middleware.ts`). Server Actions are also covered: they POST to the page
 * route, but every admin action additionally calls `requireAdmin()`.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/pick") {
    const secret = process.env.SESSION_SECRET?.trim();
    const token = request.cookies.get(PARTICIPANT_SESSION_COOKIE)?.value;
    const session =
      token && secret && secret.length >= 32
        ? await verifyParticipantToken(token, secret)
        : null;

    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      url.search = "";
      const redirectResponse = NextResponse.redirect(url);
      redirectResponse.cookies.delete(PARTICIPANT_SESSION_COOKIE);
      return redirectResponse;
    }

    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  let isAdmin = false;

  try {
    const { data } = await supabase.auth.getClaims();
    const email =
      typeof data?.claims?.email === "string" ? data.claims.email : null;
    isAdmin = isAdminEmail(email);
  } catch {
    // Missing/invalid Supabase env or network issue: treat as signed out.
    isAdmin = false;
  }

  const isLogin = pathname === "/admin/login";

  if (pathname.startsWith("/admin") && !isLogin && !isAdmin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (isLogin && isAdmin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/pick"],
};
