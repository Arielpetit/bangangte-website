export const BEM_TYPES = {
  emploi: { fr: "Emploi", en: "Job", icon: "briefcase" },
  stage: { fr: "Stage", en: "Internship", icon: "file" },
  formation: { fr: "Formation", en: "Training", icon: "book" },
  programme: { fr: "Programme", en: "Programme", icon: "layers" },
  evenement: { fr: "Séminaire et atelier", en: "Seminar and workshop", icon: "calendar" },
} as const;
export type BemType = keyof typeof BEM_TYPES;

export const BEM_STATUS = {
  pending: { fr: "En attente de vérification", en: "Awaiting review" },
  published: { fr: "Publiée", en: "Published" },
  closed: { fr: "Clôturée", en: "Closed" },
  rejected: { fr: "Refusée", en: "Rejected" },
} as const;

export const EDUCATION_LEVELS = [
  { v: "cep", fr: "CEP / primaire", en: "Primary school" },
  { v: "bepc", fr: "BEPC / premier cycle", en: "Lower secondary (BEPC)" },
  { v: "probatoire", fr: "Probatoire", en: "Probatoire" },
  { v: "bac", fr: "Baccalauréat", en: "Baccalaureate" },
  { v: "bts", fr: "BTS / DUT", en: "BTS / DUT" },
  { v: "licence", fr: "Licence", en: "Bachelor's degree" },
  { v: "master", fr: "Master ou plus", en: "Master's or higher" },
  { v: "formation_pro", fr: "Formation professionnelle", en: "Vocational training" },
  { v: "autre", fr: "Autre", en: "Other" },
] as const;

export type Opportunity = {
  id: string;
  slug: string;
  type: BemType;
  title_fr: string;
  title_en: string | null;
  summary_fr: string;
  summary_en: string | null;
  description_fr: string;
  description_en: string | null;
  organization: string;
  location: string | null;
  eligibility_fr: string | null;
  eligibility_en: string | null;
  remuneration_fr: string | null;
  remuneration_en: string | null;
  deadline: string | null;
  starts_at: string | null;
  ends_at: string | null;
  places: number | null;
  apply_mode: "bem" | "external";
  apply_url: string | null;
  featured: boolean;
  source: "bem" | "employer";
  status: "pending" | "published" | "closed" | "rejected";
  created_at: string;
  updated_at: string;
};

export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
