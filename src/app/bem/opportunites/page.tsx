import Link from "next/link";
import { OppCard } from "@/components/bem/OppCard";
import { Icon, T } from "@/components/ui";
import { getOpportunities } from "@/lib/bem/data";
import { BEM_TYPES, type BemType } from "@/lib/bem/types";

export const metadata = { title: "Opportunités", other: { "title-fr": "Opportunités | BEM Bangangté", "title-en": "Opportunities | BEM Bangangté" } };

export default async function Opportunites({ searchParams }: { searchParams: Promise<{ q?: string; type?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const type = sp.type && sp.type in BEM_TYPES ? (sp.type as BemType) : undefined;
  const [{ items }, { items: all, live }] = await Promise.all([getOpportunities({ q, type }), getOpportunities()]);
  const counts = Object.fromEntries((Object.keys(BEM_TYPES) as BemType[]).map((k) => [k, all.filter((o) => o.type === k && o.status === "published").length])) as Record<BemType, number>;
  const href = (t?: string) => { const p = new URLSearchParams(); if (t) p.set("type", t); if (q) p.set("q", q); const s = p.toString(); return `/opportunites${s ? `?${s}` : ""}`; };
  return (
    <section className="sec bm-list">
      <div className="wrap">
        <p className="kicker"><T fr="Opportunités" en="Opportunities" /></p>
        <h1 className="bm-h1"><T fr="Trouvez votre prochaine étape" en="Find your next step" /></h1>
        <form className="bm-search bm-search-flat" action="/opportunites" method="get" role="search">
          <Icon name="search" />
          <input type="search" name="q" defaultValue={q} placeholder="Informatique, stage, couture…" aria-label="Rechercher / Search" />
          {type && <input type="hidden" name="type" value={type} />}
          <button className="btn btn-solid" type="submit"><T fr="Chercher" en="Search" /></button>
        </form>
        <nav className="cat-nav bm-filters" aria-label="Types">
          <Link href={href()} aria-current={!type ? "page" : undefined}><T fr="Toutes" en="All" /> <small>{all.filter((o) => o.status === "published").length}</small></Link>
          {(Object.keys(BEM_TYPES) as BemType[]).map((k) => <Link key={k} href={href(k)} aria-current={type === k ? "page" : undefined}><T fr={BEM_TYPES[k].fr} en={BEM_TYPES[k].en} /> <small>{counts[k]}</small></Link>)}
        </nav>
        <p className="bm-count" role="status"><T fr={`${items.length} résultat${items.length > 1 ? "s" : ""}${q ? ` pour « ${q} »` : ""}`} en={`${items.length} result${items.length > 1 ? "s" : ""}${q ? ` for “${q}”` : ""}`} /></p>
        {items.length ? (
          <div className="bm-grid">{items.map((o) => <OppCard key={o.id} o={o} />)}</div>
        ) : (
          <div className="bm-empty-card"><Icon name="search" /><div><h3><T fr="Aucune opportunité ne correspond" en="No opportunity matches" /></h3><p><T fr="Essayez un autre mot ou retirez le filtre. De nouvelles offres sont ajoutées régulièrement." en="Try another word or remove the filter. New offers are added regularly." /></p><Link className="btn btn-line" href="/opportunites"><T fr="Voir toutes les offres" en="See all offers" /></Link></div></div>
        )}
        {!live && <p className="bm-fine"><T fr="Les inscriptions en ligne ouvrent bientôt. En attendant, présentez-vous au Bureau municipal de l'emploi." en="Online sign-up opens soon. Meanwhile, visit the Municipal Employment Office." /></p>}
      </div>
    </section>
  );
}
