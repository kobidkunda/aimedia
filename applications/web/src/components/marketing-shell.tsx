import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Menu } from "lucide-react";
import { Brand } from "./brand";
import { Button } from "./ui";

const nav = [
  ["Features", "/features"], ["Solutions", "/solutions"], ["Customers", "/customers"], ["Pricing", "/pricing"], ["Integrations", "/integrations"], ["Resources", "/resources"]
] as const;

export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <div className="marketingShell">
      <header className="marketingNav">
        <Link href="/"><Brand /></Link>
        <nav>{nav.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
        <div className="marketingActions"><Link href="/dashboard/overview" className="signIn">Sign in</Link><Link href="/contact"><Button>Start free <ArrowRight size={15}/></Button></Link></div>
        <button className="mobileMenu" aria-label="Open menu"><Menu/></button>
      </header>
      {children}
      <footer className="marketingFooter">
        <div><Brand /><p>Revenue operations, beautifully unified.</p></div>
        <div><strong>Product</strong><Link href="/features">Features</Link><Link href="/pricing">Pricing</Link><Link href="/integrations">Integrations</Link></div>
        <div><strong>Company</strong><Link href="/about">About</Link><Link href="/customers">Customers</Link><Link href="/contact">Contact</Link></div>
        <div><strong>Resources</strong><Link href="/resources">Guides</Link><Link href="/blog">Journal</Link><Link href="/dashboard/overview">Dashboard demo</Link></div>
      </footer>
    </div>
  );
}
