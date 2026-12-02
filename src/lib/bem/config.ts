// Adresses publiques : la plateforme BEM vit sur son propre sous-domaine, le site de la commune sur le sien.
export const BEM_URL = (process.env.NEXT_PUBLIC_BEM_URL ?? "https://bem.bangangte.skyengpro.site").replace(/\/$/, "");
export const MAIN_URL = (process.env.NEXT_PUBLIC_MAIN_URL ?? "https://bangangte.skyengpro.site").replace(/\/$/, "");
