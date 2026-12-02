"use client";

import { useState, type FormEvent } from "react";
import { Icon, T } from "../ui";
import { useLang } from "@/lib/useLang";
import { BEM_TYPES, EDUCATION_LEVELS } from "@/lib/bem/types";

type Status = { ok: boolean; fr: string; en: string } | null;

async function send(url: string, data: Record<string, unknown>): Promise<Status> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const json = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, fr: "", en: "" };
    if (json.error === "unavailable") return { ok: false, fr: "Les inscriptions en ligne ouvrent bientôt. En attendant, présentez-vous au Bureau municipal de l'emploi, à l'hôtel de ville.", en: "Online sign-up opens soon. Meanwhile, visit the Municipal Employment Office at the town hall." };
    if (json.error === "closed") return { ok: false, fr: "Cette offre n'accepte plus de candidatures.", en: "This offer no longer accepts applications." };
    if (json.error === "email") return { ok: false, fr: "L'adresse e-mail n'est pas valide.", en: "The email address is not valid." };
    if (json.error === "missing" || json.error === "age") return { ok: false, fr: "Merci de vérifier les champs obligatoires.", en: "Please check the required fields." };
    return { ok: false, fr: "L'envoi n'a pas abouti. Réessayez ou passez au Bureau municipal de l'emploi.", en: "Sending failed. Please try again or visit the Municipal Employment Office." };
  } catch {
    return { ok: false, fr: "Pas de connexion. Vérifiez votre réseau et réessayez.", en: "No connection. Check your network and try again." };
  }
}

function Notice({ s }: { s: Status }) {
  if (!s || s.ok) return null;
  return <p className="form-status err" role="alert"><Icon name="alert" /><T fr={s.fr} en={s.en} /></p>;
}

/** Inscription ou candidature : sans compte, un nom et un numéro de téléphone suffisent. */
export function ApplyForm({ opportunityId, isEvent }: { opportunityId: string; isEvent: boolean }) {
  const lang = useLang();
  const [status, setStatus] = useState<Status>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    setBusy(true); setStatus(null);
    const f = Object.fromEntries(new FormData(form).entries());
    const res = await send("/api/bem/apply", { ...f, opportunity_id: opportunityId, consent: f.consent === "on" });
    setBusy(false);
    if (res?.ok) { setDone(true); form.reset(); } else setStatus(res);
  };

  if (done) {
    return (
      <div className="bm-done" role="status">
        <Icon name="check" />
        <h3><T fr={isEvent ? "Inscription enregistrée" : "Candidature envoyée"} en={isEvent ? "Registration received" : "Application sent"} /></h3>
        <p><T fr="Le Bureau municipal de l'emploi vous contactera par téléphone. Pensez à garder votre téléphone allumé." en="The Municipal Employment Office will contact you by phone. Keep your phone on." /></p>
      </div>
    );
  }
  return (
    <form className="form bm-form" noValidate onSubmit={submit}>
      <label className="hp" aria-hidden="true">Site<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      <label><T fr="Nom complet *" en="Full name *" /><input type="text" name="full_name" autoComplete="name" required maxLength={120} /></label>
      <label><T fr="Téléphone ou WhatsApp *" en="Phone or WhatsApp *" /><input type="tel" name="phone" autoComplete="tel" required maxLength={40} placeholder="6XX XX XX XX" /></label>
      <div className="row">
        <label><T fr="Âge" en="Age" /><input type="number" name="age" min={10} max={80} inputMode="numeric" /></label>
        <label><T fr="Quartier ou village" en="Neighbourhood or village" /><input type="text" name="quartier" maxLength={120} /></label>
      </div>
      <label><T fr="Niveau d'études" en="Education level" />
        <select name="education" defaultValue="">
          <option value="">{lang === "fr" ? "Choisir" : "Choose"}</option>
          {EDUCATION_LEVELS.map((l) => <option key={l.v} value={l.v}>{l[lang]}</option>)}
        </select>
      </label>
      <label><T fr="E-mail (facultatif)" en="Email (optional)" /><input type="email" name="email" autoComplete="email" maxLength={160} /></label>
      <label><T fr="Message (facultatif)" en="Message (optional)" /><textarea name="message" maxLength={2000} rows={4} placeholder={lang === "fr" ? "Parlez en deux lignes de votre parcours ou de votre motivation." : "Tell us in a couple of lines about your background or motivation."} /></label>
      <label className="bm-check"><input type="checkbox" name="consent" required /><span><T fr="J'accepte que le Bureau municipal de l'emploi conserve ces informations et les transmette à l'organisateur de l'offre. *" en="I agree that the Municipal Employment Office keeps this information and passes it to the offer's organiser. *" /></span></label>
      <Notice s={status} />
      <button className="btn btn-solid" type="submit" disabled={busy}>{busy ? <T fr="Envoi…" en="Sending…" /> : <T fr={isEvent ? "Je m'inscris" : "Je postule"} en={isEvent ? "Sign me up" : "Apply"} />}</button>
      <p className="bm-fine"><T fr="Gratuit. On ne vous demandera jamais d'argent." en="Free. You will never be asked for money." /></p>
    </form>
  );
}

/** Proposition d'une offre par un employeur ou un organisateur : examinée par le BEM avant publication. */
export function ProposeForm() {
  const lang = useLang();
  const [status, setStatus] = useState<Status>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    setBusy(true); setStatus(null);
    const f = Object.fromEntries(new FormData(form).entries());
    const res = await send("/api/bem/propose", { ...f, consent: f.consent === "on" });
    setBusy(false);
    if (res?.ok) { setDone(true); form.reset(); } else setStatus(res);
  };

  if (done) {
    return (
      <div className="bm-done" role="status">
        <Icon name="check" />
        <h3><T fr="Offre reçue" en="Offer received" /></h3>
        <p><T fr="Le Bureau municipal de l'emploi vérifie votre offre et vous appelle avant de la publier. Comptez quelques jours ouvrés." en="The Municipal Employment Office checks your offer and calls you before publishing it. Allow a few working days." /></p>
      </div>
    );
  }
  return (
    <form className="form bm-form" noValidate onSubmit={submit}>
      <label className="hp" aria-hidden="true">Site<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className="row">
        <label><T fr="Organisation *" en="Organisation *" /><input type="text" name="organization" required maxLength={160} autoComplete="organization" /></label>
        <label><T fr="Type d'offre *" en="Offer type *" />
          <select name="type" defaultValue="emploi" required>
            {(Object.keys(BEM_TYPES) as (keyof typeof BEM_TYPES)[]).map((k) => <option key={k} value={k}>{BEM_TYPES[k][lang]}</option>)}
          </select>
        </label>
      </div>
      <label><T fr="Titre de l'offre *" en="Offer title *" /><input type="text" name="title" required maxLength={180} /></label>
      <label><T fr="En deux phrases *" en="In two sentences *" /><textarea name="summary" required maxLength={400} rows={3} /></label>
      <label><T fr="Description complète *" en="Full description *" /><textarea name="description" required maxLength={6000} rows={7} placeholder={lang === "fr" ? "Missions, conditions, comment se déroule la sélection, ce que le candidat doit apporter." : "Duties, conditions, how selection works, what the candidate must bring."} /></label>
      <div className="row">
        <label><T fr="Lieu *" en="Place *" /><input type="text" name="location" required maxLength={200} /></label>
        <label><T fr="Date limite" en="Deadline" /><input type="date" name="deadline" /></label>
      </div>
      <div className="row">
        <label><T fr="Profil recherché" en="Profile wanted" /><input type="text" name="eligibility" maxLength={600} /></label>
        <label><T fr="Rémunération" en="Pay" /><input type="text" name="remuneration" maxLength={200} /></label>
      </div>
      <label><T fr="Nombre de places" en="Number of places" /><input type="number" name="places" min={1} inputMode="numeric" /></label>
      <fieldset className="bm-contact">
        <legend><T fr="Qui joindre au BEM (non publié)" en="Who the BEM should contact (not published)" /></legend>
        <div className="row">
          <label><T fr="Votre nom *" en="Your name *" /><input type="text" name="submitter_name" required maxLength={120} autoComplete="name" /></label>
          <label><T fr="Téléphone *" en="Phone *" /><input type="tel" name="submitter_phone" required maxLength={40} autoComplete="tel" /></label>
        </div>
        <label><T fr="E-mail *" en="Email *" /><input type="email" name="submitter_email" required maxLength={160} autoComplete="email" /></label>
      </fieldset>
      <label className="bm-check"><input type="checkbox" name="consent" required /><span><T fr="Je confirme que l'offre est réelle, qu'elle est gratuite pour les candidats, et j'accepte qu'elle soit vérifiée avant publication. *" en="I confirm the offer is genuine, free for candidates, and I accept that it is checked before publication. *" /></span></label>
      <Notice s={status} />
      <button className="btn btn-solid" type="submit" disabled={busy}>{busy ? <T fr="Envoi…" en="Sending…" /> : <T fr="Envoyer pour vérification" en="Send for review" />}</button>
    </form>
  );
}
