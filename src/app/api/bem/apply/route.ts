import { NextResponse } from "next/server";
import { publicClient } from "@/lib/supabase/public";
import { EDUCATION_LEVELS, isUuid } from "@/lib/bem/types";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Candidature ou inscription à une offre publiée. Insertion publique autorisée par les règles RLS, lecture réservée aux agents du BEM. */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "invalid" }, { status: 400 }); }
  if (str(body.website, 10)) return NextResponse.json({ ok: true }); // pot de miel : robot

  const opportunity_id = str(body.opportunity_id, 60);
  const age = body.age === "" || body.age == null ? null : Number(body.age);
  const education = str(body.education, 60);
  const row = {
    opportunity_id,
    full_name: str(body.full_name, 120),
    phone: str(body.phone, 40),
    email: str(body.email, 160) || null,
    quartier: str(body.quartier, 120) || null,
    age: age !== null && Number.isFinite(age) ? Math.round(age) : null,
    education: EDUCATION_LEVELS.some((e) => e.v === education) ? education : null,
    message: str(body.message, 2000) || null,
    consent: body.consent === true,
  };
  if (!isUuid(opportunity_id) || !row.full_name || row.phone.replace(/\D/g, "").length < 6 || !row.consent) return NextResponse.json({ error: "missing" }, { status: 400 });
  if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) return NextResponse.json({ error: "email" }, { status: 400 });
  if (row.age !== null && (row.age < 10 || row.age > 80)) return NextResponse.json({ error: "age" }, { status: 400 });

  const sb = publicClient();
  if (!sb) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  const { error } = await sb.from("bem_applications").insert(row);
  if (error) {
    const code = (error as { code?: string }).code;
    if (code === "PGRST205") return NextResponse.json({ error: "unavailable" }, { status: 503 });
    if (code === "42501") return NextResponse.json({ error: "closed" }, { status: 409 }); // offre non publiée ou clôturée
    console.error("[bem apply]", error);
    return NextResponse.json({ error: "db" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
