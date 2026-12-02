import { ProposeForm } from "@/components/bem/Forms";
import { Icon, T } from "@/components/ui";

export const metadata = { title: "Employeurs et organisateurs", other: { "title-fr": "Employeurs et organisateurs | BEM Bangangté", "title-en": "Employers and organisers | BEM Bangangté" } };

const POINTS = [
  { icon: "file", t: { fr: "Vous décrivez votre offre", en: "You describe your offer" }, d: { fr: "Emploi, stage, formation, programme ou séminaire : remplissez le formulaire ci-dessous, il prend dix minutes.", en: "Job, internship, training, programme or seminar: fill in the form below, it takes ten minutes." } },
  { icon: "shield", t: { fr: "Le BEM la vérifie", en: "The BEM checks it" }, d: { fr: "L'équipe vous appelle, contrôle que l'offre est réelle et gratuite pour les candidats, puis la publie.", en: "The team calls you, checks the offer is genuine and free for candidates, then publishes it." } },
  { icon: "users", t: { fr: "Vous recevez les candidatures", en: "You receive the applications" }, d: { fr: "Le BEM vous transmet les dossiers reçus et peut présélectionner les candidats avec vous.", en: "The BEM passes you the files received and can shortlist candidates with you." } },
];
const RULES = [
  { fr: "L'offre ne doit demander aucun paiement aux candidats : ni frais de dossier, ni caution, ni formation payante déguisée.", en: "The offer must not ask candidates for any payment: no application fee, deposit or disguised paid training." },
  { fr: "Les informations doivent être exactes : lieu, conditions, rémunération, date limite.", en: "Information must be accurate: place, conditions, pay, deadline." },
  { fr: "Le BEM peut refuser ou retirer une offre qui ne respecte pas ces règles.", en: "The BEM may refuse or withdraw an offer that breaks these rules." },
];

export default function Employeurs() {
  return (
    <>
      <section className="sec bm-emp-hero">
        <div className="wrap">
          <p className="kicker"><T fr="Employeurs et organisateurs" en="Employers and organisers" /></p>
          <h1 className="bm-h1"><T fr="Publiez une offre pour les jeunes de Bangangté" en="Post an offer for the young people of Bangangté" /></h1>
          <p className="bm-lead-d"><T fr="Entreprises, associations, établissements de formation, institutions : atteignez les jeunes de la commune, et recevez des candidatures qui ont été présentées par le Bureau municipal de l'emploi." en="Companies, associations, training centres, institutions: reach the young people of the council area and receive applications presented by the Municipal Employment Office." /></p>
          <ol className="bm-steps" data-stagger>
            {POINTS.map((p, i) => <li key={p.t.fr}><span className="n">{i + 1}</span><div><h3><T fr={p.t.fr} en={p.t.en} /></h3><p><T fr={p.d.fr} en={p.d.en} /></p></div></li>)}
          </ol>
        </div>
      </section>
      <section className="sec sec-alt" id="proposer">
        <div className="wrap bm-split-form">
          <div>
            <h2><T fr="Proposer une offre" en="Post an offer" /></h2>
            <p className="lead"><T fr="Votre offre n'est publiée qu'après vérification par le BEM. Vos coordonnées restent privées." en="Your offer is only published after the BEM checks it. Your contact details stay private." /></p>
            <h3 className="bm-rules-t"><T fr="Les règles" en="The rules" /></h3>
            <ul className="list-check">{RULES.map((r) => <li key={r.fr}><T fr={r.fr} en={r.en} /></li>)}</ul>
            <p className="bm-fine"><Icon name="shield" /><T fr="Une offre qui réclame de l'argent aux candidats est refusée." en="An offer that asks candidates for money is refused." /></p>
          </div>
          <div className="panel"><ProposeForm /></div>
        </div>
      </section>
    </>
  );
}
