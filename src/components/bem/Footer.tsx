import Link from "next/link";
import { B } from "../mairie";
import { Icon, T } from "../ui";
import { getSettings } from "@/lib/data/content";
import { MAIN_URL } from "@/lib/bem/config";

export async function BemFooter() {
  const s = await getSettings();
  return (
    <footer className="bm-foot">
      <div className="wrap bm-foot-grid">
        <div>
          <p className="bm-foot-title">BEM</p>
          <p><T fr="La plateforme en ligne du Bureau municipal de l'emploi de la Commune de Bangangté. Gratuite pour les jeunes, offres vérifiées avant publication." en="The online platform of the Bangangté council's municipal employment office. Free for young people, offers checked before they go live." /></p>
        </div>
        <div>
          <p className="bm-foot-title"><T fr="Nous trouver" en="Find us" /></p>
          <ul>
            <li><Icon name="pin" /><span><T fr="Bureau municipal de l'emploi, hôtel de ville de Bangangté" en="Municipal employment office, Bangangté town hall" /></span></li>
            <li><Icon name="clock" /><span><B fr={s.hours_fr} en={s.hours_en} /></span></li>
            <li><Icon name="phone" /><a href={`tel:${s.phone.replace(/\s+/g, "")}`}>{s.phone}</a></li>
          </ul>
        </div>
        <div>
          <p className="bm-foot-title"><T fr="Liens" en="Links" /></p>
          <ul>
            <li><a href={MAIN_URL}><T fr="Site de la commune de Bangangté" en="Bangangté council website" /></a></li>
            <li><a href={`${MAIN_URL}/emploi-jeunes`}><T fr="L'emploi des jeunes à la mairie" en="Youth employment at the council" /></a></li>
            <li><Link href="/employeurs"><T fr="Employeurs et organisateurs" en="Employers and organisers" /></Link></li>
            <li><Link href="/admin"><T fr="Espace agents du BEM" en="BEM staff area" /></Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap bm-foot-note"><T fr="Aucune somme n'est jamais demandée à un candidat. Si on vous en réclame, signalez-le au BEM." en="A candidate is never asked to pay anything. If someone asks you to, report it to the BEM." /></div>
    </footer>
  );
}
