import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "./env";
import { isAllowedAdmin, isPublicPath, safeNextPath } from "@/app/lib/auth";

function copyCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });
  return to;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const { url, key } = getSupabasePublicEnv();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([header, value]) =>
          supabaseResponse.headers.set(header, value),
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const path = request.nextUrl.pathname;
  const publicRoute = isPublicPath(path);

  if (!claims && !publicRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    const next = safeNextPath(`${path}${request.nextUrl.search}`);
    if (next !== "/") loginUrl.searchParams.set("next", next);
    return copyCookies(supabaseResponse, NextResponse.redirect(loginUrl));
  }

  if (claims && publicRoute) {
    if (!isAllowedAdmin(claims)) {
      return supabaseResponse;
    }
    const next = safeNextPath(request.nextUrl.searchParams.get("next"));
    return copyCookies(
      supabaseResponse,
      NextResponse.redirect(new URL(next, request.url)),
    );
  }

  if (claims && !isAllowedAdmin(claims) && !publicRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("error", "unauthorized");
    return copyCookies(supabaseResponse, NextResponse.redirect(loginUrl));
  }

  return supabaseResponse;
}
