import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplyForm } from "@/components/bem/Forms";
import { TypeChip } from "@/components/bem/OppCard";
import { B } from "@/components/mairie";
import { Icon, T } from "@/components/ui";
import { BEM_URL } from "@/lib/bem/config";
import { getOpportunity } from "@/lib/bem/data";
import { fmtDate } from "@/lib/bem/format";
import { isUuid } from "@/lib/bem/types";
import { getSettings } from "@/lib/data/content";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { item } = await getOpportunity((await params).slug);
  return item ? { title: item.title_fr, description: item.summary_fr } : { title: "Opportunité" };
}

const paras = (s: string | null | undefined) => (s ?? "").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

export default async function Opportunite({ params }: Params) {
  const { slug } = await params;
  const [{ item: o, live }, settings] = await Promise.all([getOpportunity(slug), getSettings()]);
  if (!o) notFound();
  const closed = o.status === "closed";
  const canApplyOnline = live && isUuid(o.id) && o.status === "published" && o.apply_mode === "bem";
  const isEvent = o.type === "evenement";
  const share = `https://wa.me/?text=${encodeURIComponent(`${o.title_fr} : ${BEM_URL}/opportunites/${o.slug}`)}`;
  const fr = paras(o.description_fr), en = paras(o.description_en);
  const facts: { icon: string; k: { fr: string; en: string }; v: React.ReactNode }[] = [
    o.organization ? { icon: "users", k: { fr: "Organisé par", en: "Organised by" }, v: o.organization } : null,
    o.location ? { icon: "pin", k: { fr: "Lieu", en: "Place" }, v: o.location } : null,
    o.starts_at ? { icon: "calendar", k: { fr: "Date", en: "Date" }, v: <T fr={fmtDate(o.starts_at, "fr")} en={fmtDate(o.starts_at, "en")} /> } : null,
    o.deadline ? { icon: "clock", k: { fr: "Date limite", en: "Deadline" }, v: <T fr={fmtDate(o.deadline, "fr")} en={fmtDate(o.deadline, "en")} /> } : null,
    o.places ? { icon: "check", k: { fr: "Places", en: "Places" }, v: String(o.places) } : null,
    o.remuneration_fr ? { icon: "briefcase", k: { fr: "Rémunération", en: "Pay" }, v: <B fr={o.remuneration_fr} en={o.remuneration_en} /> } : null,
  ].filter(Boolean) as { icon: string; k: { fr: string; en: string }; v: React.ReactNode }[];

  return (
    <section className="sec bm-detail">
      <div className="wrap">
        <p className="bm-crumb"><Link href="/opportunites"><T fr="Opportunités" en="Opportunities" /></Link> <span aria-hidden="true">/</span> <span><B fr={o.title_fr} en={o.title_en} /></span></p>
        <div className="bm-detail-grid">
          <article>
            <div className="bm-card-top"><TypeChip type={o.type} />{closed && <span className="bm-chip off"><T fr="Clôturée" en="Closed" /></span>}</div>
            <h1 className="bm-h1"><B fr={o.title_fr} en={o.title_en} /></h1>
            <p className="bm-lead-d"><B fr={o.summary_fr} en={o.summary_en} /></p>
            {facts.length > 0 && <dl className="bm-facts">{facts.map((f) => <div key={f.k.fr}><dt><Icon name={f.icon} /><T fr={f.k.fr} en={f.k.en} /></dt><dd>{f.v}</dd></div>)}</dl>}
            <div className="bm-body">
              <h2><T fr="Description" en="Description" /></h2>
              <div data-l="fr">{fr.map((p) => <p key={p}>{p}</p>)}</div>
              <div data-l="en">{(en.length ? en : fr).map((p) => <p key={p}>{p}</p>)}</div>
              {(o.eligibility_fr || o.eligibility_en) && (<><h2><T fr="Profil recherché" en="Who can apply" /></h2><p><B fr={o.eligibility_fr} en={o.eligibility_en} /></p></>)}
            </div>
            <a className="btn btn-line bm-share" href={share} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" /><T fr="Partager sur WhatsApp" en="Share on WhatsApp" /></a>
          </article>
          <aside className="bm-apply" id="postuler">
            {closed ? (
              <div className="bm-done off"><Icon name="clock" /><h3><T fr="Offre clôturée" en="Offer closed" /></h3><p><T fr="Cette offre n'accepte plus de candidatures. D'autres sont ouvertes." en="This offer no longer accepts applications. Others are open." /></p><Link className="btn btn-solid" href="/opportunites"><T fr="Voir les offres ouvertes" en="See open offers" /></Link></div>
            ) : canApplyOnline ? (
              <>
                <h2><T fr={isEvent ? "Je m'inscris" : "Je postule"} en={isEvent ? "Sign up" : "Apply"} /></h2>
                <ApplyForm opportunityId={o.id} isEvent={isEvent} />
              </>
            ) : o.apply_mode === "external" && o.apply_url ? (
              <>
                <h2><T fr="Postuler" en="Apply" /></h2>
                <p><T fr="Cette offre se candidate sur le site de l'organisateur." en="Applications for this offer are made on the organiser's site." /></p>
                <a className="btn btn-solid" href={o.apply_url} target="_blank" rel="noopener noreferrer nofollow"><T fr="Aller sur le site" en="Go to the site" /><Icon name="external" /></a>
              </>
            ) : (
              <>
                <h2><T fr="S'inscrire au BEM" en="Register at the BEM" /></h2>
                <p><T fr="Présentez-vous au Bureau municipal de l'emploi avec votre carte nationale d'identité et votre CV ou vos diplômes. C'est gratuit." en="Visit the Municipal Employment Office with your national ID card and your CV or qualifications. It is free." /></p>
                <ul className="bm-aside-list">
                  <li><Icon name="pin" /><span><T fr="Hôtel de ville de Bangangté" en="Bangangté town hall" /></span></li>
                  <li><Icon name="clock" /><span><B fr={settings.hours_fr} en={settings.hours_en} /></span></li>
                  <li><Icon name="phone" /><a href={`tel:${settings.phone.replace(/\s+/g, "")}`}>{settings.phone}</a></li>
                </ul>
                <p className="bm-fine"><T fr="L'inscription en ligne ouvre bientôt." en="Online sign-up opens soon." /></p>
              </>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
