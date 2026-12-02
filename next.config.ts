import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Next.js exécuté sur Cloudflare Workers via OpenNext (voir open-next.config.ts et wrangler.jsonc).
// La plateforme BEM (src/app/bem) répond sur son propre sous-domaine : les adresses y sont sans préfixe (/opportunites).
const bemHost = { type: "host" as const, value: "bem\\..*" };
const bemUrl = (process.env.NEXT_PUBLIC_BEM_URL ?? "https://bem.bangangte.skyengpro.site").replace(/\/$/, "");

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  allowedDevOrigins: ["bem.localhost"],
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", has: [bemHost], destination: "/bem" },
        { source: "/opportunites", has: [bemHost], destination: "/bem/opportunites" },
        { source: "/opportunites/:slug", has: [bemHost], destination: "/bem/opportunites/:slug" },
        { source: "/employeurs", has: [bemHost], destination: "/bem/employeurs" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    // Les pages BEM n'existent qu'à l'adresse du sous-domaine : on y renvoie toute visite sur /bem depuis le site de la commune.
    if (process.env.NODE_ENV !== "production") return [];
    return [{ source: "/bem/:path*", missing: [bemHost], destination: `${bemUrl}/:path*`, permanent: false }];
  },
};

export default nextConfig;

initOpenNextCloudflareForDev();
