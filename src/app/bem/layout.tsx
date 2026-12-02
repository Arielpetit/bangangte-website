import type { Metadata } from "next";
import { Site } from "@/components/Site";
import { BemFooter } from "@/components/bem/Footer";
import { BemHeader } from "@/components/bem/Header";
import { MAIN_URL } from "@/lib/bem/config";
import "./bem.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: "BEM · Bureau municipal de l'emploi de Bangangté", template: "%s | BEM Bangangté" },
  description: "Emplois, stages, formations, programmes et séminaires pour les jeunes de Bangangté : la plateforme en ligne du Bureau municipal de l'emploi.",
  other: { "title-fr": "BEM · Bureau municipal de l'emploi de Bangangté", "title-en": "BEM · Bangangté municipal employment office" },
};

export default function BemLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bm">
      <a className="skip" href="#contenu">Aller au contenu / Skip to content</a>
      <BemHeader mainUrl={MAIN_URL} />
      <main id="contenu">{children}</main>
      <BemFooter />
      <Site />
    </div>
  );
}
