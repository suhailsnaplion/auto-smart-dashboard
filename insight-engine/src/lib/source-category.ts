/**
 * Source + Medium → Category mapping
 * Derived from the HT Auto lead classification spreadsheet.
 *
 * Categories:
 *  - "WhatsApp"         → WhatsApp-originated leads
 *  - "Paid"             → Paid social / performance marketing
 *  - "Organic"          → Direct / owned channel leads
 *  - "Cross sell core"  → Cross-sell leads from paid/partner channels
 *  - "Cross sell organic"→ Cross-sell leads from organic channels
 *  - "Other"            → Referral, third-party, unclassified
 */

export type LeadCategory =
  | "WhatsApp"
  | "Paid"
  | "Organic"
  | "Cross sell core"
  | "Cross sell organic"
  | "Other";

interface MappingRule {
  source: string;         // exact match (case-insensitive)
  medium?: string;        // exact match (case-insensitive); undefined = any medium
  category: LeadCategory;
}

/**
 * Ordered rules — first match wins.
 * More specific rules (source + medium) must come before generic ones (source only).
 */
export const SOURCE_CATEGORY_RULES: MappingRule[] = [
  // ── WhatsApp ──────────────────────────────────────────────────────────────
  { source: "whatsapp", medium: "user_initiated_price",       category: "WhatsApp" },
  { source: "whatsapp", medium: "user_initiated_specs",       category: "WhatsApp" },
  { source: "whatsapp", medium: "user_initiated_variants",    category: "WhatsApp" },
  { source: "whatsapp", medium: "user_initiated_dealer_info", category: "WhatsApp" },
  { source: "whatsapp", medium: "user_initiated_emi",         category: "WhatsApp" },
  { source: "whatsapp", medium: "chatbot_offers",             category: "WhatsApp" },
  { source: "whatsapp", medium: "chatbot_price",              category: "WhatsApp" },
  { source: "whatsapp", medium: "chatbot_dealer_info",        category: "WhatsApp" },
  { source: "whatsapp", medium: "chatbot_emi",                category: "WhatsApp" },
  { source: "whatsapp", medium: "chatbot_variants",           category: "WhatsApp" },
  { source: "whatsapp", medium: "chatbot_specs",              category: "WhatsApp" },
  { source: "whatsapp", medium: "chatbot",                    category: "WhatsApp" },
  { source: "whatsapp", medium: "cross_sell_whatsapp",        category: "WhatsApp" },
  { source: "whatsapp",                                        category: "WhatsApp" }, // catch-all for whatsapp

  // ── Paid ──────────────────────────────────────────────────────────────────
  { source: "social",  medium: "elevate",         category: "Paid" },
  { source: "social",  medium: "new_elevate",      category: "Paid" },
  { source: "social",  medium: "elevate_others",   category: "Paid" },
  { source: "social",  medium: "echo meta",        category: "Paid" },
  { source: "social",  medium: "api_v1",           category: "Paid" },
  { source: "social",  medium: "organic",          category: "Paid" },
  { source: "social",                               category: "Paid" }, // catch-all for social
  { source: "test",    medium: "elevate",           category: "Paid" },

  // ── Cross sell core ───────────────────────────────────────────────────────
  { source: "htauto_lead-popup_similar_vehicles_offers",                          medium: "lh",     category: "Cross sell core" },
  { source: "htauto_lead-popup_similar_vehicles_offers",                          medium: "ht",     category: "Cross sell core" },
  { source: "htauto_lead-popup_similar_vehicles_offers",                          medium: "paid",   category: "Cross sell core" },
  { source: "htauto_lead-popup_similar_vehicles_offers",                          medium: "social", category: "Other" },
  { source: "htauto_lead-popup_similar_vehicles_offers",                          medium: "meta",   category: "Cross sell core" },
  { source: "htauto_lead-form_similar_vehicles_offers",                           medium: "lh",     category: "Cross sell core" },
  { source: "htauto_lead-form_similar_vehicles_offers",                           medium: "ht",     category: "Cross sell core" },
  { source: "htauto_lead-form_similar_vehicles_offers",                           medium: "lm",     category: "Cross sell core" },
  { source: "htauto_lead-form-sticky_similar_vehicles_offers",                    medium: "lh",     category: "Cross sell core" },
  { source: "htauto_lead-form-sticky_similar_vehicles_offers",                    medium: "ht",     category: "Cross sell core" },
  { source: "htauto_lead-form-sticky_similar_vehicles_offers",                    medium: "paid",   category: "Cross sell core" },
  { source: "htauto_lead-form-sticky_similar_vehicles_offers_similar_vehicles_offers", medium: "lh",  category: "Cross sell core" },
  { source: "htauto_lead-form-sticky_similar_vehicles_offers_similar_vehicles_offers", medium: "ht",  category: "Cross sell core" },
  { source: "htauto_lead-form-sticky_similar_vehicles_offers_similar_vehicles_offers", medium: "paid", category: "Cross sell core" },
  { source: "htauto_lead-listing_similar_vehicles_offers",                        medium: "lh",     category: "Cross sell core" },
  { source: "htauto_lead-on-road-price_similar_vehicles_offers",                  medium: "paid",   category: "Cross sell core" },
  { source: "ig_similar_vehicles_offers",                                         medium: "paid",   category: "Cross sell core" },
  { source: "fb_similar_vehicles_offers",                                         medium: "paid",   category: "Cross sell core" },
  { source: "referral_similar_vehicles_offers",                                   medium: "lh",     category: "Cross sell core" },
  { source: "referral_similar_vehicles_offers",                                   medium: "ht",     category: "Cross sell core" },
  { source: "social_similar_vehicles_offers",                                     medium: "meta",   category: "Cross sell core" },

  // ── Cross sell organic ────────────────────────────────────────────────────
  { source: "htauto_lead-form-sticky_similar_vehicles_offers",                                       category: "Cross sell organic" },
  { source: "htauto_lead-form-sticky_similar_vehicles_offers_similar_vehicles_offers",               category: "Cross sell organic" },
  { source: "htauto_lead-popup_similar_vehicles_offers",                                             category: "Cross sell organic" },
  { source: "htauto_lead-form_similar_vehicles_offers",                                              category: "Cross sell organic" },
  { source: "htauto_lead-listing_similar_vehicles_offers",                                           category: "Cross sell organic" },
  { source: "htauto_lead-on-road-price_similar_vehicles_offers",                                     category: "Cross sell organic" },

  // ── Organic ───────────────────────────────────────────────────────────────
  { source: "htauto_lead-brochure", medium: "chatbot", category: "Organic" },
  { source: "htauto_lead-brochure", medium: "lh",      category: "Organic" },
  { source: "htauto_lead-brochure", medium: "paid",    category: "Organic" },
  { source: "htauto_lead-brochure", medium: "ht",      category: "Organic" },
  { source: "htauto_lead-brochure", medium: "lm",      category: "Organic" },
  { source: "htauto_lead-brochure", medium: "meta",    category: "Organic" },
  { source: "htauto_lead-brochure",                    category: "Organic" },
  { source: "htauto_lead-form",     medium: "lh",      category: "Organic" },
  { source: "htauto_lead-form",     medium: "lm",      category: "Organic" },
  { source: "htauto_lead-form",                        category: "Organic" },
  { source: "htauto_lead-popup",    medium: "lh",      category: "Organic" },
  { source: "htauto_lead-popup",    medium: "lm",      category: "Organic" },
  { source: "htauto_lead-popup",    medium: "paid",    category: "Organic" },
  { source: "htauto_lead-popup",    medium: "social",  category: "Organic" },
  { source: "htauto_lead-popup",    medium: "meta",    category: "Organic" },
  { source: "htauto_lead-popup",                       category: "Organic" },
  { source: "htauto_lead-listing",  medium: "lh",      category: "Organic" },
  { source: "htauto_lead-listing",  medium: "ht",      category: "Organic" },
  { source: "htauto_lead-listing",                     category: "Organic" },
  { source: "htauto_lead-on-road-price", medium: "paid", category: "Organic" },
  { source: "htauto_lead-on-road-price",               category: "Organic" },

  // ── Other ─────────────────────────────────────────────────────────────────
  { source: "referral",   medium: "lh",   category: "Other" },
  { source: "referral",   medium: "ht",   category: "Other" },
  { source: "referral",                   category: "Other" },
  { source: "ig",         medium: "paid", category: "Other" },
  { source: "ig",                         category: "Other" },
  { source: "fb",         medium: "paid", category: "Other" },
  { source: "fb",                         category: "Other" },
  { source: "instagram",  medium: "social", category: "Other" },
  { source: "instagram",                  category: "Other" },
  { source: "instagram_similar_vehicles_offers", medium: "social", category: "Other" },
  { source: "perplexity",                 category: "Other" },
];

/**
 * Resolves a source + medium combination to a LeadCategory.
 * Falls back to "Other" if no rule matches.
 */
export function getLeadCategory(
  source: string | undefined | null,
  medium: string | undefined | null
): LeadCategory {
  const s = (source ?? "").toLowerCase().trim();
  const m = (medium ?? "").toLowerCase().trim();

  for (const rule of SOURCE_CATEGORY_RULES) {
    const ruleSource = rule.source.toLowerCase();
    const ruleMedium = rule.medium?.toLowerCase();

    if (s === ruleSource) {
      if (ruleMedium === undefined || ruleMedium === m) {
        return rule.category;
      }
    }
  }

  return "Other";
}

/**
 * MongoDB $addFields expression to classify leads in an aggregation pipeline.
 * Adds a "category" field to each document.
 *
 * Usage: { $addFields: { category: CATEGORY_EXPRESSION } }
 *
 * Since MongoDB can't run JS logic server-side, this generates a nested $switch
 * from the rules above.
 */
export function buildCategoryExpression(): Record<string, unknown> {
  const branches = SOURCE_CATEGORY_RULES.map((rule) => {
    const conditions: unknown[] = [
      { $eq: [{ $toLower: "$source" }, rule.source.toLowerCase()] },
    ];
    if (rule.medium !== undefined) {
      conditions.push({ $eq: [{ $toLower: { $ifNull: ["$medium", ""] } }, rule.medium.toLowerCase()] });
    }
    return {
      case: conditions.length === 1 ? conditions[0] : { $and: conditions },
      then: rule.category,
    };
  });

  return {
    $switch: {
      branches,
      default: "Other",
    },
  };
}

/** All valid category values for use in filter dropdowns */
export const ALL_CATEGORIES: LeadCategory[] = [
  "WhatsApp",
  "Paid",
  "Organic",
  "Cross sell core",
  "Cross sell organic",
  "Other",
];
