import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { UitlogKnop } from "./uitlog-knop";
import { OmgevingNav, OmgevingNavStatisch } from "./nav";

async function NavMetRechten() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_beheerder");
  return <OmgevingNav beheerder={data === true} />;
}

async function Account() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    <div className="flex items-center justify-between gap-3 lg:block">
      <p className="truncate text-sm text-zacht" title={user?.email ?? ""}>
        <span className="hidden lg:inline">Ingelogd als</span>
        <span className="block truncate text-tekst">{user?.email}</span>
      </p>
      <div className="shrink-0 lg:mt-3">
        <UitlogKnop />
      </div>
    </div>
  );
}

// Layout van de persoonlijke omgeving: zijbalk op desktop, menubalk op mobiel.
export function OmgevingShell({ children }: { children: ReactNode }) {
  return (
    <div data-omgeving className="w-full min-w-0 flex-1 lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="op-donker flex flex-col border-b border-lijn bg-diep print:hidden lg:sticky lg:top-[var(--kop-hoogte)] lg:h-[calc(100vh-var(--kop-hoogte))] lg:border-b-0 lg:border-r">
        <div className="px-6 pb-2 pt-5">
          <Link href="/portaal" className="text-sm font-medium text-zacht hover:text-tekst">
            Mijn omgeving
          </Link>
        </div>
        <Suspense fallback={<OmgevingNavStatisch />}>
          <NavMetRechten />
        </Suspense>
        <div className="border-t border-lijn px-6 py-3 lg:mt-auto lg:py-5">
          <Suspense fallback={<p className="text-sm text-zacht">Laden…</p>}>
            <Account />
          </Suspense>
        </div>
      </aside>
      <div className="min-w-0 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">{children}</div>
    </div>
  );
}
