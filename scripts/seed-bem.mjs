// Charge uniquement les offres de départ de BEM (ne touche à aucune autre table).
// À lancer après supabase/migrations/20261203000000_bem.sql : node --env-file=.env.local scripts/seed-bem.mjs
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis (.env.local).");
const sb = createClient(url, key, { auth: { persistSession: false } });
const rows = JSON.parse(readFileSync(new URL("../src/content/seed/bem_opportunities.json", import.meta.url), "utf8"));
const { data, error } = await sb.from("bem_opportunities").upsert(rows, { onConflict: "slug" }).select("slug");
if (error) throw new Error(error.message);
console.log(`${data.length} offres chargées :`, data.map((r) => r.slug).join(", "));
