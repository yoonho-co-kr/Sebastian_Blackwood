export type Localized = { en: string; me: string };
export type PlayerCountMode = 5 | 6 | 7;
export type DossierKey = "identity" | "connection" | "wanted" | "secret" | "night" | "claim" | "lie" | "guilty" | "knowledge" | "guard" | "objective";
export type Character = { id: string; slug: string; optional?: boolean; availableIn?: PlayerCountMode[]; name: Localized; role: Localized; sections: Record<DossierKey, Localized> };
export type Evidence = { id: string; code: string; type: "COMMON" | "PRIVATE" | "CONDITIONAL"; title: Localized; body: Localized; category: Localized; targetSlug?: string; order: number };
