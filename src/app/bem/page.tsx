import Link from "next/link";
import { OppCard } from "@/components/bem/OppCard";
import { B } from "@/components/mairie";
import { Icon, Img, T } from "@/components/ui";
import { getOpportunities } from "@/lib/bem/data";
import { BEM_TYPES, type BemType } from "@/lib/bem/types";
import { getSettings } from "@/lib/data/content";

export const metadata = { title: { absolute: "BEM · Bureau municipal de l'emploi de Bangangté" } };

const STEPS = [
  { t: { fr: "Trouvez", en: "Find" }, d: { fr: "Parcourez les offres et filtrez par type : emploi, stage, formation, programme, séminaire.", en: "Browse the offers and filter by type: job, internship, training, programme, seminar." } },
  { t: { fr: "Inscrivez-vous", en: "Sign up" }, d: { fr: "Un formulaire de deux minutes, sans compte ni mot de passe. Un nom et un numéro de téléphone suffisent.", en: "A two-minute form, with no account or password. A name and a phone number are enough." } },
  { t: { fr: "Le BEM vous rappelle", en: "The BEM calls you" }, d: { fr: "Le Bureau municipal de l'emploi transmet votre dossier à l'organisateur et vous contacte.", en: "The Municipal Employment Office passes your file to the organiser and contacts you." } },
];
const QUICK = [
  { q: "informatique", fr: "Informatique", en: "IT" },
  { q: "stage", fr: "Stages", en: "Internships" },
  { q: "formation", fr: "Formations", en: "Training" },
  { q: "vacances", fr: "Vacances utiles", en: "Holiday jobs" },
];
const TRUST = [
  { icon: "check", t: { fr: "Gratuit pour les jeunes", en: "Free for young people" }, d: { fr: "Aucune somme n'est jamais demandée à un candidat.", en: "A candidate is never asked to pay anything." } },
  { icon: "shield", t: { fr: "Offres vérifiées", en: "Verified offers" }, d: { fr: "Chaque offre est contrôlée par le BEM avant d'apparaître ici.", en: "Every offer is checked by the BEM before it appears here." } },
  { icon: "lock", t: { fr: "Données protégées", en: "Protected data" }, d: { fr: "Votre dossier n'est lu que par l'équipe du BEM et l'organisateur concerné.", en: "Your file is only read by the BEM team and the organiser concerned." } },
];

export default async function BemHome() {
  const [{ items, live }, settings] = await Promise.all([getOpportunities(), getSettings()]);
  const open = items.filter((o) => o.status === "published");
  const counts = Object.fromEntries((Object.keys(BEM_TYPES) as BemType[]).map((k) => [k, open.filter((o) => o.type === k).length])) as Record<BemType, number>;
  const featured = (open.filter((o) => o.featured).length ? open.filter((o) => o.featured) : open).slice(0, 6);
  const nowIso = new Date().toISOString();
  const events = open.filter((o) => o.type === "evenement" && (!o.starts_at || o.starts_at >= nowIso)).slice(0, 3);

  return (
    <>
      <section className="bm-hero">
        <div className="wrap bm-hero-in">
          <div>
            <p className="bm-kick fade-in"><T fr="Bureau municipal de l'emploi · Bangangté" en="Municipal employment office · Bangangté" /></p>
            <h1 className="fade-in" style={{ ["--d" as string]: ".1s" }}><T fr="Les opportunités des jeunes de Bangangté, au même endroit." en="Opportunities for the young people of Bangangté, in one place." /></h1>
            <p className="bm-lead fade-in" style={{ ["--d" as string]: ".2s" }}><T fr="Emplois, stages, formations, programmes et séminaires proposés par la mairie et ses partenaires. Inscrivez-vous en deux minutes, sans compte." en="Jobs, internships, training, programmes and seminars offered by the council and its partners. Sign up in two minutes, with no account." /></p>
            <form className="bm-search fade-in" action="/opportunites" method="get" role="search" style={{ ["--d" as string]: ".3s" }}>
              <Icon name="search" />
              <input type="search" name="q" placeholder="Informatique, stage, couture…" aria-label="Rechercher une opportunité / Search" />
              <select name="type" aria-label="Type d'opportunité / Type" defaultValue="">
                <option value="">Tout / All</option>
                {(Object.keys(BEM_TYPES) as BemType[]).map((k) => <option key={k} value={k}>{BEM_TYPES[k].fr}</option>)}
              </select>
              <button className="btn btn-gold" type="submit"><T fr="Chercher" en="Search" /></button>
            </form>
            <p className="bm-quick fade-in" style={{ ["--d" as string]: ".38s" }}>
              <span><T fr="Recherches fréquentes :" en="Popular searches:" /></span>
              {QUICK.map((q) => <Link key={q.q} href={`/opportunites?q=${encodeURIComponent(q.q)}`}><T fr={q.fr} en={q.en} /></Link>)}
            </p>
          </div>
          <div className="bm-hero-art fade-in" style={{ ["--d" as string]: ".4s" }}>
            <span className="bm-ring" aria-hidden="true" />
            <figure className="bm-arch"><Img k="udm5" w={960} priority /></figure>
            <figure className="bm-polaroid"><Img k="atelier_numerique" w={500} /></figure>
            <div className="bm-hero-stat"><b>{open.length}</b><span><T fr="opportunités ouvertes" en="open opportunities" /></span></div>
            <div className="bm-hero-tag"><Icon name="check" /><span><T fr="Gratuit · sans compte" en="Free · no account" /></span></div>
          </div>
        </div>
      </section>

      <section className="bm-ribbon" aria-label="BEM en chiffres">
        <div className="wrap bm-ribbon-in" data-stagger>
          <div><b>100 %</b><span><T fr="pour les jeunes de la commune" en="for the council's young people" /></span></div>
          <div><b>0 F</b><span><T fr="demandé aux candidats" en="charged to candidates" /></span></div>
          <div><b>2 min</b><span><T fr="pour s'inscrire" en="to sign up" /></span></div>
          <div><b>5</b><span><T fr="types d'opportunités" en="kinds of opportunity" /></span></div>
        </div>
      </section>

      <section className="sec bm-types-sec">
        <div className="wrap">
          <div className="bm-types" data-stagger>
            {(Object.keys(BEM_TYPES) as BemType[]).map((k) => (
              <Link key={k} className={`bm-type t-${k}`} href={`/opportunites?type=${k}`}>
                <span className="pi"><Icon name={BEM_TYPES[k].icon} /></span>
                <b><T fr={BEM_TYPES[k].fr} en={BEM_TYPES[k].en} /></b>
                <small><T fr={`${counts[k]} ouverte${counts[k] > 1 ? "s" : ""}`} en={`${counts[k]} open`} /></small>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="bm-head" data-reveal>
            <div>
              <p className="kicker"><T fr="À la une" en="Featured" /></p>
              <h2><T fr="Ouvertes en ce moment" en="Open right now" /></h2>
            </div>
            <Link className="link-arrow" href="/opportunites"><T fr="Toutes les opportunités" en="All opportunities" /><Icon name="arrow" /></Link>
          </div>
          {featured.length ? <div className="bm-grid" data-stagger>{featured.map((o) => <OppCard key={o.id} o={o} />)}</div> : <p className="bm-empty"><T fr="Les premières offres arrivent bientôt." en="The first offers are coming soon." /></p>}
          {!live && <p className="bm-fine" style={{ marginTop: "1rem" }}><T fr="Les inscriptions en ligne ouvrent bientôt : en attendant, présentez-vous au Bureau municipal de l'emploi, à l'hôtel de ville." en="Online sign-up opens soon: meanwhile, visit the Municipal Employment Office at the town hall." /></p>}
        </div>
      </section>

      <section className="sec sec-alt">
        <div className="wrap">
          <div className="bm-head" data-reveal>
            <div>
              <p className="kicker"><T fr="Séminaires et ateliers" en="Seminars and workshops" /></p>
              <h2><T fr="Les prochains rendez-vous" en="Coming up" /></h2>
            </div>
            <Link className="link-arrow" href="/opportunites?type=evenement"><T fr="Tous les séminaires" en="All seminars" /><Icon name="arrow" /></Link>
          </div>
          {events.length
            ? <div className="bm-grid" data-stagger>{events.map((o) => <OppCard key={o.id} o={o} />)}</div>
            : <div className="bm-empty-card" data-reveal><Icon name="calendar" /><div><h3><T fr="Aucun séminaire annoncé pour le moment" en="No seminar announced yet" /></h3><p><T fr="Vous organisez une formation, un atelier ou une journée de recrutement ? Proposez-le au BEM." en="Running a training, a workshop or a recruitment day? Submit it to the BEM." /></p><Link className="btn btn-line" href="/employeurs#proposer"><T fr="Proposer un séminaire" en="Submit a seminar" /></Link></div></div>}
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="bm-head" data-reveal><div><p className="kicker"><T fr="Une plateforme, deux publics" en="One platform, two audiences" /></p><h2><T fr="Qui peut s'en servir ?" en="Who is it for?" /></h2></div></div>
          <div className="bm-aud">
            <article className="bm-aud-card is-youth" data-reveal>
              <figure><Img k="udm1" w={960} /></figure>
              <div>
                <span className="pi"><Icon name="users" /></span>
                <h3><T fr="Pour les jeunes" en="For young people" /></h3>
                <p><T fr="Trouvez un emploi, un stage ou une formation près de chez vous. Un nom et un numéro suffisent, et le BEM vous rappelle." en="Find a job, an internship or training near you. A name and a number are enough, and the BEM calls you back." /></p>
                <Link className="btn btn-gold" href="/opportunites"><T fr="Voir les opportunités" en="Browse opportunities" /><Icon name="arrow" /></Link>
              </div>
            </article>
            <article className="bm-aud-card is-emp" data-reveal>
              <figure><Img k="marche2" w={960} /></figure>
              <div>
                <span className="pi"><Icon name="store" /></span>
                <h3><T fr="Pour les employeurs" en="For employers" /></h3>
                <p><T fr="Entreprise, association, centre de formation : publiez une offre, le BEM la vérifie et vous transmet les candidatures." en="Company, association or training centre: post an offer, the BEM checks it and passes you the applications." /></p>
                <Link className="btn btn-line" href="/employeurs#proposer"><T fr="Proposer une offre" en="Post an offer" /><Icon name="arrow" /></Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="sec sec-alt">
        <div className="wrap">
          <div className="bm-head" data-reveal><div><p className="kicker"><T fr="Comment ça marche" en="How it works" /></p><h2><T fr="Trois étapes" en="Three steps" /></h2></div></div>
          <ol className="bm-steps" data-stagger>
            {STEPS.map((s, i) => <li key={s.t.fr}><span className="n">{i + 1}</span><div><h3><T fr={s.t.fr} en={s.t.en} /></h3><p><T fr={s.d.fr} en={s.d.en} /></p></div></li>)}
          </ol>
          <div className="bm-trust" data-stagger>
            {TRUST.map((t) => <article key={t.t.fr}><span className="pi"><Icon name={t.icon} /></span><h3><T fr={t.t.fr} en={t.t.en} /></h3><p><T fr={t.d.fr} en={t.d.en} /></p></article>)}
          </div>
        </div>
      </section>

      <section className="sec sec-dark">
        <div className="wrap bm-split">
          <div>
            <p className="kicker" data-reveal><T fr="Employeurs et organisateurs" en="Employers and organisers" /></p>
            <h2 data-reveal><T fr="Vous avez une offre pour les jeunes de Bangangté ?" en="Have an offer for the young people of Bangangté?" /></h2>
            <p className="lead" data-reveal><T fr="Entreprise, association, établissement de formation ou institution : publiez un emploi, un stage, une formation ou un séminaire. Le BEM vérifie l'offre et vous transmet les candidatures." en="Company, association, training centre or institution: post a job, internship, training or seminar. The BEM checks the offer and passes you the applications." /></p>
            <Link className="btn btn-gold" href="/employeurs#proposer" data-reveal><T fr="Proposer une offre" en="Post an offer" /><Icon name="arrow" /></Link>
          </div>
          <div className="bm-contact-card" data-reveal="right">
            <h3><T fr="Le Bureau municipal de l'emploi" en="The Municipal Employment Office" /></h3>
            <ul>
              <li><Icon name="pin" /><span><T fr="Hôtel de ville de Bangangté" en="Bangangté town hall" /></span></li>
              <li><Icon name="clock" /><span><B fr={settings.hours_fr} en={settings.hours_en} /></span></li>
              <li><Icon name="phone" /><a href={`tel:${settings.phone.replace(/\s+/g, "")}`}>{settings.phone}</a></li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
