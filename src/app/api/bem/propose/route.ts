import { NextResponse } from "next/server";
import { publicClient } from "@/lib/supabase/public";
import { BEM_TYPES } from "@/lib/bem/types";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70) || "offre";

/** Offre proposée par un employeur ou un organisateur : enregistrée « en attente », publiée seulement après vérification par le BEM. */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "invalid" }, { status: 400 }); }
  if (str(body.website, 10)) return NextResponse.json({ ok: true }); // pot de miel : robot

  const type = str(body.type, 20);
  const places = body.places === "" || body.places == null ? null : Math.round(Number(body.places));
  const deadline = str(body.deadline, 10);
  const row = {
    slug: `${slugify(str(body.title, 180))}-${Math.random().toString(36).slice(2, 6)}`,
    type: type in BEM_TYPES ? type : "emploi",
    title_fr: str(body.title, 180),
    summary_fr: str(body.summary, 400),
    description_fr: str(body.description, 6000),
    organization: str(body.organization, 160),
    location: str(body.location, 200) || null,
    eligibility_fr: str(body.eligibility, 600) || null,
    remuneration_fr: str(body.remuneration, 200) || null,
    deadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : null,
    places: places !== null && Number.isFinite(places) && places > 0 ? places : null,
    submitter_name: str(body.submitter_name, 120),
    submitter_phone: str(body.submitter_phone, 40),
    submitter_email: str(body.submitter_email, 160),
    source: "employer",
    status: "pending",
    featured: false,
  };
  if (!row.title_fr || !row.summary_fr || !row.description_fr || !row.organization || !row.submitter_name || row.submitter_phone.replace(/\D/g, "").length < 6 || body.consent !== true) {
    return NextResponse.json({ error: "missing" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.submitter_email)) return NextResponse.json({ error: "email" }, { status: 400 });

  const sb = publicClient();
  if (!sb) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  const { error } = await sb.from("bem_opportunities").insert(row);
  if (error) {
    if ((error as { code?: string }).code === "PGRST205") return NextResponse.json({ error: "unavailable" }, { status: 503 });
    console.error("[bem propose]", error);
    return NextResponse.json({ error: "db" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
