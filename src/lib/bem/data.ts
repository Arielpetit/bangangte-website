import "server-only";
import { publicClient } from "@/lib/supabase/public";
import seed from "@/content/seed/bem_opportunities.json";
import type { BemType, Opportunity } from "./types";

// Colonnes lisibles par le public : les coordonnées privées de la personne qui propose une offre n'en font pas partie.
const COLS = "id,slug,type,title_fr,title_en,summary_fr,summary_en,description_fr,description_en,organization,location,eligibility_fr,eligibility_en,remuneration_fr,remuneration_en,deadline,starts_at,ends_at,places,apply_mode,apply_url,featured,source,status,created_at,updated_at";

const SEED: Opportunity[] = (seed as Omit<Opportunity, "id" | "created_at" | "updated_at">[]).map((o, i) => ({
  ...o,
  id: o.slug,
  created_at: new Date(Date.UTC(2026, 11, 1) - i * 86400000).toISOString(),
  updated_at: new Date(Date.UTC(2026, 11, 1)).toISOString(),
})) as Opportunity[];

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function order(rows: Opportunity[]) {
  return [...rows].sort((a, b) => {
    if (a.status !== b.status) return a.status === "published" ? -1 : 1;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    const da = a.deadline ?? "9999-12-31", db = b.deadline ?? "9999-12-31";
    if (da !== db) return da.localeCompare(db);
    return b.created_at.localeCompare(a.created_at);
  });
}

/** Offres publiées ou clôturées. `live` vaut false quand la base BEM n'est pas encore créée : les offres de départ s'affichent alors, sans inscription en ligne. */
export async function getOpportunities(opts: { type?: string; q?: string; limit?: number } = {}): Promise<{ items: Opportunity[]; live: boolean }> {
  let rows = SEED;
  let live = false;
  const sb = publicClient();
  if (sb) {
    const { data, error } = await sb.from("bem_opportunities").select(COLS).in("status", ["published", "closed"]).limit(300);
    if (!error && data) { rows = data as Opportunity[]; live = true; }
    else if (error && (error as { code?: string }).code !== "PGRST205") console.error("[bem] opportunities:", error);
  }
  if (opts.type && opts.type in { emploi: 1, stage: 1, formation: 1, programme: 1, evenement: 1 }) rows = rows.filter((o) => o.type === (opts.type as BemType));
  const terms = norm(opts.q ?? "").split(/\s+/).filter(Boolean);
  if (terms.length) {
    rows = rows.filter((o) => {
      const hay = norm([o.title_fr, o.title_en, o.summary_fr, o.organization, o.location, o.description_fr].join(" "));
      return terms.every((t) => hay.includes(t));
    });
  }
  const sorted = order(rows);
  return { items: opts.limit ? sorted.slice(0, opts.limit) : sorted, live };
}

export async function getOpportunity(slug: string): Promise<{ item: Opportunity | null; live: boolean }> {
  const sb = publicClient();
  if (sb) {
    const { data, error } = await sb.from("bem_opportunities").select(COLS).eq("slug", slug).in("status", ["published", "closed"]).maybeSingle();
    if (!error) return { item: (data as Opportunity | null) ?? null, live: true };
    if ((error as { code?: string }).code !== "PGRST205") console.error("[bem] opportunity:", error);
  }
  return { item: SEED.find((o) => o.slug === slug) ?? null, live: false };
}
