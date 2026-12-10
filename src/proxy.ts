import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Alleen waar de sessie ertoe doet; statische bestanden en de rest blijven snel.
  matcher: ["/portaal/:path*", "/account/:path*", "/beheer/:path*", "/inloggen", "/auth/:path*"],
};
