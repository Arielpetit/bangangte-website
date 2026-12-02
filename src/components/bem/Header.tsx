"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, T } from "../ui";
import { setLang, toggleTheme } from "../Site";

const NAV = [
  { href: "/opportunites", fr: "Opportunités", en: "Opportunities", match: "/opportunites" },
  { href: "/opportunites?type=evenement", fr: "Séminaires et ateliers", en: "Seminars and workshops", match: "type=evenement" },
  { href: "/employeurs", fr: "Employeurs", en: "Employers", match: "/employeurs" },
];

export function BemHeader({ mainUrl }: { mainUrl: string }) {
  const pathname = usePathname();
  const active = (m: string) => (m.startsWith("/") ? pathname.includes(m) && !(typeof window !== "undefined" && window.location.search.includes("type=evenement") && m === "/opportunites") : typeof window !== "undefined" && window.location.search.includes(m));
  return (
    <header className="bm-top">
      <div className="wrap bm-top-in">
        <Link className="bm-brand" href="/">
          <span className="bm-mark" aria-hidden="true">BEM</span>
          <span><b>BEM</b><small><T fr="Bureau municipal de l'emploi · Bangangté" en="Municipal employment office · Bangangté" /></small></span>
        </Link>
        <nav className="bm-nav" aria-label="Navigation principale">
          {NAV.map((n) => <Link key={n.href} href={n.href} aria-current={active(n.match) ? "page" : undefined}><T fr={n.fr} en={n.en} /></Link>)}
          <a href={mainUrl} className="bm-ext"><T fr="Site de la commune" en="Council website" /><Icon name="external" /></a>
        </nav>
        <div className="bm-tools">
          <button className="tool tool-lang" type="button" onClick={() => setLang()} aria-label="Changer de langue / Change language"><Icon name="globe" /><span data-l="fr">EN</span><span data-l="en">FR</span></button>
          <button className="tool tool-theme" type="button" onClick={toggleTheme} aria-label="Changer de thème / Change theme"><Icon name="moon" className="icon moon" /><Icon name="sun" className="icon sun" /></button>
          <Link className="btn btn-gold btn-sm bm-cta" href="/employeurs#proposer"><T fr="Proposer une offre" en="Post an offer" /></Link>
        </div>
      </div>
    </header>
  );
}
