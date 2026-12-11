import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Paden waarvoor je ingelogd moet zijn.
const BEVEILIGD = ["/portaal", "/account", "/beheer"];

// Houdt de Supabase-sessie actueel en stuurt niet-ingelogde bezoekers
// van beveiligde pagina's naar /inloggen.
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Niets tussen createServerClient en getUser zetten: dit ververst de sessie.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pad = request.nextUrl.pathname;
  if (!user && BEVEILIGD.some((p) => pad === p || pad.startsWith(`${p}/`))) {
    const url = request.nextUrl.clone();
    url.pathname = "/inloggen";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Al ingelogd? Dan niet nog eens inloggen, maar naar de eigen omgeving.
  if (user && pad === "/inloggen") {
    const url = request.nextUrl.clone();
    url.pathname = "/portaal";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}
