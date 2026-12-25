import Image from "next/image";
import Link from "next/link";
import { AccountLink } from "./AccountLink";

/** Marco de las páginas con dirección propia (/products). */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="zentux-site">
      <header className="z-header">
        <div className="z-wrap z-header-row">
          <Link href="/" className="z-brand">
            <Image src="/carrete.webp" alt="" width={26} height={31} priority />
            Zentux
          </Link>
          <nav className="z-shell-nav" aria-label="Principal">
            <Link href="/products">Productos</Link>
          </nav>
          <div className="z-header-end">
            <AccountLink />
          </div>
        </div>
      </header>
      <div className="z-wrap z-page">{children}</div>
    </main>
  );
}
