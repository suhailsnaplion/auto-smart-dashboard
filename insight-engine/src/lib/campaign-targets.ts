/**
 * Campaign delivery targets — update monthly OR via the Admin UI at /admin/campaign-targets.
 * Last updated: May 2026
 *
 * This file is the STATIC FALLBACK. The live source of truth is the MongoDB
 * collection `campaign_targets` (managed via /admin/campaign-targets).
 * The API reads from MongoDB first; this file is used only for seeding.
 *
 * slugPatterns matching rules:
 *   "exact_slug"   → exact case-insensitive match
 *   "prefix*"      → starts-with match (trailing asterisk)
 *
 * matchField:
 *   "modelSlug" (default) → match against lms_leads_campaign_v4.modelSlugName
 *   "campaign"            → match against lms_leads_campaign_v4.campaign
 *
 * Bump CONFIG_VERSION whenever slugPatterns or matchField change.
 * The API will drop + re-seed the campaign_targets collection when it detects
 * a version mismatch, so stale DB data is never served.
 */

export interface TargetEntry {
  label: string;
  slugPatterns: string[];
  target: number;
  vehicleType: "CAR" | "BIKE" | "THREE WHEELER" | "BUS" | "TRUCK" | "OTHER";
  matchField?: "modelSlug" | "campaign";
}

/** Bump this whenever slugPatterns or matchField change on any entry. */
export const CONFIG_VERSION = 2;

export const CAMPAIGN_TARGETS: TargetEntry[] = [
  {
    label: "TVS IQube",
    // Match by campaign field — excludes 'Herofincorp TVS IQube' dealer campaign.
    // Actual campaign names: "tvs_iqubeelectric_nov-mar", "tvs_iqubeelectric - Dec_2026"
    slugPatterns: ["tvs_iqube*", "tvs_iqubeelectric*"],
    matchField: "campaign",
    target: 10000,
    vehicleType: "BIKE",
  },
  {
    label: "Mahindra Bolero",
    // modelSlugName for Bolero Neo / 7Xo campaigns = mahindra_boleroneo
    slugPatterns: ["mahindra_boleroneo"],
    target: 10000,
    vehicleType: "CAR",
  },
  {
    label: "Mahindra Bolero Classic",
    // modelSlugName for Classic is mahindra_bolero (same as plain Bolero).
    // Distinguish by campaign name — all Classic campaigns contain "Bolero Classic".
    slugPatterns: ["mahindra bolero classic*"],
    matchField: "campaign",
    target: 5000,
    vehicleType: "CAR",
  },
  {
    label: "Oben Electric – Rorr EZ Sigma",
    slugPatterns: ["oben_rorr*", "oben_ez*", "oben_sigma*"],
    target: 1100,
    vehicleType: "BIKE",
  },
  {
    label: "Mahindra LMM – E-Alfa",
    slugPatterns: ["mahindra_e-alfa*"],
    target: 15000,
    vehicleType: "THREE WHEELER",
  },
  {
    label: "Mahindra LMM – Treo Plus",
    // DB slug: mahindra_treo-plus
    slugPatterns: ["mahindra_treo-plus", "mahindra_treo*"],
    target: 30000,
    vehicleType: "THREE WHEELER",
  },
  {
    label: "Mahindra LMM – UDO",
    slugPatterns: ["mahindra_udo*"],
    target: 30000,
    vehicleType: "THREE WHEELER",
  },
  {
    label: "Mahindra LMM – Zeo",
    slugPatterns: ["mahindra_zeo*"],
    target: 10000,
    vehicleType: "THREE WHEELER",
  },
  {
    label: "Mahindra LMM – Jeeto Strong",
    // DB slug: mahindra_jeeto (covers all Jeeto campaigns incl. Jeeto Strong)
    slugPatterns: ["mahindra_jeeto"],
    target: 30000,
    vehicleType: "THREE WHEELER",
  },
  {
    label: "Volvo (XC60 / XC90 / XC30)",
    slugPatterns: ["volvo_xc*"],
    target: 400,
    vehicleType: "CAR",
  },
  {
    label: "Revolt (RV400 / Blazex / RV1 / RV400-BRZ)",
    // DB slugs: revoltmotors_rv1, revoltmotors_revoltrv400, revoltmotors_rv400-brz, revoltmotors_rv-blazex
    slugPatterns: ["revoltmotors_*"],
    target: 10000,
    vehicleType: "BIKE",
  },
  {
    label: "Hero Fincorp – Any model",
    // Herofincorp is a dealer identified by the campaign field prefix "Herofincorp".
    // campaign examples: "Herofincorp TVS IQube", "Herofincorp hero_xtreme-125r"
    slugPatterns: ["herofincorp*"],
    matchField: "campaign",
    target: 10000,
    vehicleType: "OTHER",
  },
];

/**
 * Returns true if slug matches any of the patterns.
 * Trailing * = starts-with; otherwise exact match.
 */
export function matchesPatterns(slug: string, patterns: string[]): boolean {
  const s = (slug ?? "").toLowerCase();
  return patterns.some((p) => {
    const pl = p.toLowerCase();
    if (pl.endsWith("*")) return s.startsWith(pl.slice(0, -1));
    return s === pl;
  });
}

export const TOTAL_TARGET = CAMPAIGN_TARGETS.reduce((acc, t) => acc + t.target, 0);
