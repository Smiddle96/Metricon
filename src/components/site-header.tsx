import Link from "next/link";
import { Logo } from "./logo";
import { AccountLink } from "./account-link";
import { HoofdMenu, MobielMenu } from "./hoofd-menu";

export function SiteHeader() {
  return (
    <header className="op-donker print:hidden border-b border-lijn bg-diep sticky top-0 z-30">
      <div className="site-header-binnen mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4">
        <Link href="/" aria-label="Metricon, naar de startpagina">
          <Logo />
        </Link>
        <HoofdMenu />
        <div className="flex items-center gap-3 text-[15px]">
          <AccountLink />
          <Link
            href="/#offerte"
            className="rounded-md bg-accent px-4 py-2 font-medium text-inkt hover:bg-accent-licht"
          >
            <span className="sm:hidden">Offerte</span>
            <span className="hidden sm:inline">Offerte aanvragen</span>
          </Link>
        </div>
      </div>
      <MobielMenu />
    </header>
  );
}
