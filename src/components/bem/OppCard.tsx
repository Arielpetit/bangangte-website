import Link from "next/link";
import { B } from "../mairie";
import { Icon, T } from "../ui";
import { BEM_TYPES, type Opportunity } from "@/lib/bem/types";
import { fmtDate } from "@/lib/bem/format";

export function TypeChip({ type }: { type: Opportunity["type"] }) {
  const t = BEM_TYPES[type] ?? BEM_TYPES.programme;
  return <span className={`bm-chip t-${type}`}><Icon name={t.icon} /><T fr={t.fr} en={t.en} /></span>;
}

export function OppCard({ o }: { o: Opportunity }) {
  const closed = o.status === "closed";
  return (
    <Link className={`bm-card t-${o.type}${closed ? " is-closed" : ""}`} href={`/opportunites/${o.slug}`}>
      <div className="bm-card-top"><TypeChip type={o.type} />{closed && <span className="bm-chip off"><T fr="Clôturée" en="Closed" /></span>}</div>
      <h3><B fr={o.title_fr} en={o.title_en} /></h3>
      {o.organization && <p className="bm-org">{o.organization}</p>}
      <p className="bm-sum"><B fr={o.summary_fr} en={o.summary_en} /></p>
      <ul className="bm-meta">
        {o.location && <li><Icon name="pin" />{o.location}</li>}
        {o.starts_at && <li><Icon name="calendar" /><T fr={fmtDate(o.starts_at, "fr")} en={fmtDate(o.starts_at, "en")} /></li>}
        {o.deadline && !closed && <li><Icon name="clock" /><T fr={`Avant le ${fmtDate(o.deadline, "fr")}`} en={`By ${fmtDate(o.deadline, "en")}`} /></li>}
        {(o.remuneration_fr || o.remuneration_en) && <li><Icon name="check" /><B fr={o.remuneration_fr} en={o.remuneration_en} /></li>}
      </ul>
      <span className="bm-more"><T fr="Voir l'offre" en="See the offer" /><Icon name="arrow" /></span>
    </Link>
  );
}
