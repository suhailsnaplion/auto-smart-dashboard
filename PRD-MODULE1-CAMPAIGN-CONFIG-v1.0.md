# Product Requirements Document (PRD)
# Module 1 — Campaign Configuration

## Document Control
| Field | Value |
|---|---|
| Document ID | PRD-CMP-MOD1-v1.1 |
| Version | 1.1 |
| Date | 30 March 2026 |
| Owner | [Product Lead — ACTION REQUIRED] |
| Approvers | Engineering Lead, Business/Revenue Lead |
| Status | Draft (Revised) |
| Platform | Campaign Management Platform (CMP) |
| Module | Module 1 — Campaign Configuration |

---

## 1. Introduction

### 1.1 Scope

This revision narrows scope to **only what needs to be built** — features already available in the existing system are explicitly excluded to avoid duplicate effort.

**Already Available — Not In Scope for This Build:**

| Feature | Status | Note |
|---|---|---|
| CPL / CPQL / CPS campaign creation (Auto, Real Estate, Education) | ✅ Available | No changes needed |
| Campaign type & pricing model config (Auto, Real Estate, Education) | ✅ Available | No changes needed |
| Geo targeting (city level) | ✅ Available | No changes needed |
| Campaign status lifecycle (Draft → Active → Paused → Completed) | ✅ Available | No changes needed |
| Campaign pause / resume | ✅ Available | No changes needed |
| Campaign search, filter, and sort | ✅ Available | No changes needed |
| Daily cap field (spend ₹) | ✅ Partially Available | Exists for some types; unit-count extension needed for new types |
| Multi-tenant / client data isolation | ⚠️ Partially Supported — Unverified | **Must be formally verified with Engineering before sign-off** |

**In Scope — To Be Built:**

| Feature | Priority |
|---|---|
| Campaign wizard support for **new types: BTF, Article, Landing Page** | Must Have |
| **New advertiser categories: Electronics, Lifestyle, Ecommerce** — with objective-first configuration flow | Must Have |
| **Multi-objective campaign support** — valid combinations, rules, shared budget | Must Have |
| **Creative asset upload** — scoped to Electronics, Ecommerce, Lifestyle, BTF, and Landing Page campaigns only | Must Have |
| **Daily delivery unit cap extension** for BTF, Article, and Landing Page campaign types | Must Have |
| Multi-tenant isolation — formal Engineering verification and enforcement gap closure (if needed) | Must Have (Verify first) |

**Out of Scope:**
- Campaign activation and delivery (Module 2)
- Demographic and behavioral targeting (Phase 2)
- Creative approval queue / review workflow (Phase 2)
- HTML5 creative upload (Phase 2)
- A/B creative testing (Phase 2)
- Client self-serve portal (Phase 2)
- Cashback campaign types (future module)

| Teams Involved | Impact on Platform | Impact on Verticals |
|---|---|---|
| Product, Engineering, QA, Business | MWeb (ops portal) | Auto, Real Estate, Education (existing) + Electronics, Lifestyle, Ecommerce (new) |

### 1.2 Definitions and Acronyms
| Term | Definition |
|---|---|
| CPL | Cost per Lead — advertiser pays per lead submitted |
| CPQL | Cost per Qualified Lead — advertiser pays per CRM-verified qualified lead |
| CPS | Cost per Sale — advertiser pays per confirmed transaction |
| CPC | Cost per Click — advertiser pays per click on the ad unit |
| CPM | Cost per Mille — advertiser pays per 1,000 impressions |
| BTF | Bottom of Funnel — ad placement at the end of in-platform articles targeting high purchase-intent users |
| Article Campaign | Campaign in which the platform creates and distributes brand-aligned articles on HT properties |
| Landing Page Campaign | Campaign driving traffic to and tracking submissions/sales from a configured landing page |
| Objective | Advertiser's primary campaign goal: Brand Awareness / Traffic & Consideration / Conversions & Sales — used to guide campaign type selection for new categories |
| Sponsored Slot | Native widget placement within articles — fixed or performance pricing |
| Tenant | A business unit or marketplace instance sharing the platform |
| Client | An advertiser brand running campaigns on the platform |
| Daily Cap | Maximum spend (₹) or delivery units allowed per calendar day |
| Daily Unit Cap | Maximum number of leads/sales/clicks allowed per calendar day (unit-count based, distinct from ₹ spend cap) |
| Daily Run Rate | Target delivery units (leads/sales) per calendar day — used for pacing health monitoring |
| Creative | Visual asset (JPG/PNG/GIF) uploaded and associated with a campaign |
| CMP | Campaign Management Platform |
| HT Platforms | HT.com, Livemint (LM), Live Hindustan (LH), Personal Finance (PF) |

### 1.3 References
- [PRD v1.0 — Campaign Configuration (baseline)](./PRD-MODULE1-CAMPAIGN-CONFIG-v1.0.md)
- [Research Summary](./RESEARCH-SUMMARY.md)
- Module 2 PRD — Campaign Automation & Activation
- Module 5 PRD — Reporting & Analytics
- ECHO internal ad platform (integration spec defined in Module 2)

---

## 2. Product Overview

### 2.1 Product Vision

Extend the existing Campaign Configuration module to support content and commerce campaign types (BTF, Article, Landing Page), unlock three new advertiser categories (Electronics, Lifestyle, Ecommerce), and introduce multi-objective campaigns — without duplicating what the system already does well.

### 2.2 Product Objectives
1. Enable campaign managers to create BTF, Article, and Landing Page campaigns through the existing wizard — with type-specific field sets, tracking configurations, and HT platform enablement steps
2. Unlock Electronics, Lifestyle, and Ecommerce as advertiser categories with an objective-driven (Brand Awareness / Traffic / Sales) campaign type selection flow
3. Support multi-objective campaigns with a defined, validated set of cross-type combinations — single record, dual delivery tracking
4. Enable creative asset upload (JPG/PNG/GIF) for visual-first categories (Electronics, Ecommerce, Lifestyle) and BTF/Landing Page campaign types
5. Extend daily cap to unit-based delivery count for new campaign types (BTF, Landing Page, Article)

### 2.3 Target Users / Personas

**Persona 1 — Internal Campaign Manager (Ops)**
- Sets up and manages campaigns on behalf of advertiser clients
- Moderate technical level — comfortable with web portals
- **New need:** configure BTF / Article / Landing Page campaigns; upload creative assets for Electronics/Ecom/Lifestyle clients; set up multi-objective campaigns from a single record

**Persona 2 — Internal Business/Revenue Manager**
- Reviews campaign pipeline and tracks delivery against client commitments
- **New need:** see multi-objective campaign commitments and dual delivery progress in a single campaign view

### 2.4 User Stories

*Stories already supported in the existing system (CPL campaign creation, pause/resume, view all active campaigns) are excluded from this list.*

- As a Campaign Manager, I want to create a BTF campaign for an Electronics client so that I can drive bottom-of-funnel purchases through HT's article inventory.
- As a Campaign Manager, I want to create an Article campaign for a Lifestyle brand so that I can deliver brand content across HT platforms with tracked article views.
- As a Campaign Manager, I want to create a Landing Page campaign for an Ecommerce client so that I can drive form submissions or purchases and have them tracked automatically.
- As a Campaign Manager, I want to select an advertiser objective (Brand Awareness / Traffic / Conversions) when creating a campaign for an Electronics brand so that the system guides me to the right campaign type automatically — without me having to know the technical type names.
- As a Campaign Manager, I want to upload image creative assets when configuring an Electronics or Ecommerce campaign so that visuals are ready at the time of activation without a separate handoff.
- As a Campaign Manager, I want to set a daily delivery count cap (e.g., max 50 BTF sales/day) so that I don't over-deliver against a client's daily commitment.
- As a Campaign Manager, I want to create a multi-objective campaign combining Article Distribution and Lead Generation so that I can fulfil a dual-channel client commitment from one record.
- As a Business Manager, I want to see both objectives' delivery progress independently in one campaign view so that I can track the full committed scope without switching between records.

### 2.5 Key Success Metrics (Measurable)

| Metric | Current Baseline | Target (Post-Launch) |
|---|---|---|
| BTF / Article / Landing Page campaign setup time | N/A — not currently supported | < 15 minutes per campaign |
| Multi-objective campaign creation time | N/A — not currently supported | < 20 minutes per campaign |
| Creative upload success rate (Electronics/Ecom/Lifestyle) | N/A | > 98% of uploads processed without error |
| New campaign types submitted in first 30 days post-launch | 0 | ≥ 10 campaigns across new types |
| Campaign config errors for new types (post-submission corrections) | N/A | < 2% of campaigns require correction |

---

## 3. Market Analysis

### 3.1 Problem Statement

The existing system handles CPL/CPQL/CPS campaigns for performance verticals (Auto, Real Estate, Education) well. However, as the platform expands to brand and commerce advertisers — Electronics brands, Ecommerce marketplaces, Lifestyle publishers — the current campaign types and wizard fall short:

- **BTF and Article campaigns** require structured content metadata (article brief, platform distribution, content style, article IDs) that the current wizard doesn't capture.
- **Electronics, Ecommerce, and Lifestyle brands** do not always want leads — they want brand awareness, traffic to a listing, or tracked sales. The current objective model (always CPL/CPQL) doesn't fit these verticals.
- **Multi-objective campaigns** are increasingly requested: clients want a single contract covering both content distribution and lead generation. Today this requires two separate campaign records, two delivery trackers, and double the ops effort.

### 3.2 Competitive Analysis

| Platform | Relevant Capability | Reference Value for This PRD |
|---|---|---|
| Google Ads | Objective-first flow (Awareness / Traffic / Sales / Leads) → campaign type auto-selected downstream | Reference model for objective-first step for new categories (Electronics, Ecom, Lifestyle) |
| Meta Ads Manager | Brand Awareness, Traffic, Leads, Conversions as separate top-level objectives | Clean objective segmentation prevents confusion between reach and performance campaign types |
| MoEngage / CleverTap | Multi-channel campaign with unified delivery tracking across channels | Our multi-objective model is the equivalent: single record, multiple delivery channels, unified reporting |
| HubSpot | Campaign-level multi-goal tracking across touchpoints | For B2B context; our model extends to content + performance hybrid within a single platform |

### 3.3 Market Opportunity

Unlocking Electronics, Ecommerce, and Lifestyle opens the platform to a significantly larger advertiser pool than Auto/Real Estate/Education alone — covering FMCG, consumer electronics, fashion, and direct-to-consumer brands. Multi-objective campaigns reduce sales friction by consolidating what today requires two separate contracts and ops setups into a single campaign record.

---

## 4. Product Requirements

> **Scope note:** Requirements for CPL/CPQL/CPS campaign creation, date range, geo targeting, status lifecycle, and campaign list/search/filter are all already implemented. Every requirement below covers **only what needs to be newly built**.

### 4.1 Functional Requirements

#### 4.1.1 New Campaign Type: BTF (Bottom of Funnel)

- **Priority:** Must Have
- **What it is:** Ads placed at the bottom of HT-family articles targeting users with high purchase intent. Served via ECHO on HT.com, Livemint, Live Hindustan, and Personal Finance.
- **Objective:** Drive clicks to a product/offer URL; optionally track downstream sales via postback.

| Field | Type | Required | Notes |
|---|---|---|---|
| Target URL | HTTPS URL | ✅ | Advertiser product or offer page |
| Pricing Model | Enum: CPS / CPC | ✅ | CPS = per sale; CPC = per click |
| Rate (₹) | Decimal | ✅ | Per sale or per click |
| Delivery Target | Integer | ✅ | Total sales or clicks target |
| Daily Unit Cap | Integer | ✅ | Max sales/clicks per calendar day |
| Creative Assets | JPG/PNG/GIF upload | ✅ | Min 1, max 5 images |
| Platform Distribution | Multi-select: HT.com / LM / LH / PF | ✅ | At least one required |
| Article Category Targeting | Multi-select (topic tags) | Optional | e.g., Auto, Tech, Finance |
| UTM Parameters | Key-value pairs | Optional | Pre-populated on target URL |
| Postback URL | HTTPS URL | Required if CPS | Server-side sale confirmation |

- **Tracking:** Click tracking via redirect URL; sale tracking via server-side postback (CPS) or pixel (CPC).
- **How to enable on HT platforms:** Campaign is pushed to ECHO (Module 2). ECHO handles placement within BTF ad units at the bottom of articles on the selected platforms, rotating eligible campaigns based on article category match and remaining delivery targets.
- **Acceptance Criteria:**
  - Given pricing model = CPS, then Postback URL is mandatory (HTTPS); submission blocked if missing
  - Given pricing model = CPC, then Postback URL field is hidden
  - Given zero platforms are selected, then submission is blocked: "Select at least one HT platform"
  - Given a creative is uploaded and saved, then campaign can be submitted (no approval queue at MVP)

#### 4.1.2 New Campaign Type: Article Campaign

- **Priority:** Must Have
- **What it is:** The platform creates and distributes brand-aligned editorial or sponsored articles on behalf of the advertiser across HT platforms.
- **Objective:** Brand awareness, thought leadership, content-driven audience engagement.

| Field | Type | Required | Notes |
|---|---|---|---|
| Number of Articles | Integer | ✅ | Total articles to create and publish |
| Article Brief | Long text or file upload (PDF/DOCX) | ✅ | Brand guidelines, tone, key messages |
| Content Style | Enum: Editorial / Product Review / Listicle / Opinion | ✅ | Type of content to produce |
| Author Persona | Enum: HT Journalist / Brand Voice / Sponsored Label | ✅ | How article is attributed on-platform |
| Platform Distribution | Multi-select: HT.com / LM / LH / PF | ✅ | At least one required |
| Article Section Targeting | Multi-select (site sections) | Optional | e.g., Lifestyle, Tech, Auto |
| Pricing Model | Enum: Fixed Fee / Per Article | ✅ | Fixed = one price for all; Per Article = rate × count |
| Rate (₹) | Decimal | ✅ | Fixed total or per-article rate |
| Article Publication Window | Start date / end date | ✅ | Window articles must be published within |
| Target Keywords | Comma-separated | Optional | SEO/topic focus for content team |
| CTA Type | Enum: Link to Website / Lead Form / None | Optional | Action embedded in article |
| CTA URL / Form Config | URL or form fields | Conditional | Required if CTA Type ≠ None |

- **Tracking:** Article views (page load event tagged with `campaignId`); avg. time-on-page (JS engagement timer); CTA click-through rate. If CTA = Lead Form, lead count tracked identically to CPL.
- **How to enable on HT platforms:** Articles are authored by HT content team (or brand content team) and tagged with `campaignId` in the CMS. Published in designated sections on selected platforms. Reporting reads article view events by matching `campaignId` tag. No ECHO dependency — distribution is CMS-driven.
- **Acceptance Criteria:**
  - Given pricing = Per Article at ₹20,000 and count = 5, then Total Commitment = ₹1,00,000 is auto-calculated and shown
  - Given no platform is selected, then submission is blocked
  - Given CTA = Lead Form, then form field configuration is shown and required
  - Given campaign is submitted, then a content brief summary is made available for handoff to the content team

#### 4.1.3 New Campaign Type: Landing Page Campaign

- **Priority:** Must Have
- **What it is:** Campaign drives traffic to an advertiser-provided landing page and tracks form submissions or transactions as leads or sales.
- **Objective:** Capture qualified leads (form submissions) or purchases (transactions) via a dedicated landing page.

| Field | Type | Required | Notes |
|---|---|---|---|
| Landing Page URL | HTTPS URL | ✅ | Advertiser-hosted page |
| Goal Type | Enum: Lead Generation / Sale | ✅ | Determines tracking + billing unit |
| Pricing Model | Enum: CPL / CPS | ✅ | Auto-set from Goal Type |
| Rate (₹) | Decimal | ✅ | Per lead or per sale |
| Delivery Target | Integer | ✅ | Total leads or sales target |
| Daily Unit Cap | Integer | ✅ | Max leads/sales per calendar day |
| Form Field Definitions | JSON array | Required if Goal = Lead Gen | Fields collected: name, phone, email, custom |
| Thank-you Page URL | HTTPS URL | Optional | Redirect after submission |
| Tracking Method | Enum: Pixel / Postback / Both | ✅ | Attribution method |
| Pixel Snippet | Text | Required if Pixel | JS snippet fires on submit / thank-you page |
| Postback URL | HTTPS URL | Required if Postback | Server-side sale confirmation |
| UTM Parameters | Key-value pairs | Optional | Pre-populate UTMs on landing page URL |
| Platform Distribution | Multi-select: HT.com / LM / LH / PF | ✅ | Where traffic is driven from |

- **Tracking:** Form submissions via pixel; sales via server-side postback. Attribution: last-click by default.
- **How to enable on HT platforms:** Pushed to ECHO (Module 2), which drives traffic from native placements (article-adjacent, home widgets, push) to the landing page URL with UTM tags.
- **Acceptance Criteria:**
  - Given Goal Type = Lead Generation, then Pricing Model auto-sets to CPL and sale fields are hidden
  - Given Goal Type = Sale, then Pricing Model auto-sets to CPS and Form Field Definitions are hidden
  - Given Tracking Method = Postback, then Postback URL is mandatory
  - Given any URL field is not HTTPS, then inline error is shown immediately
  - Given landing page URL returns 4xx/5xx at save time, then a warning is shown (do not block submission)

#### 4.1.4 New Advertiser Categories — Objective-First Flow

New categories (Electronics, Lifestyle, Ecommerce) require an objective-first entry experience. Unlike Auto/Education/Real Estate where the campaign type (CPL/CPQL/CPS) is always clear, advertisers in these categories start from a business goal — not a billing unit. **This flow applies only to new categories. Auto, Real Estate, and Education retain their existing wizard flow unchanged.**

**Why objective-first?** A Lifestyle brand may want brand storytelling (Article) — not leads. An Electronics brand launching a product wants traffic (Landing Page / BTF) — not a lead form. Asking them to pick "CPL" or "BTF" first is confusing. An objective picker surfaces only relevant campaign types.

**FR4.1 — Objective Picker Step (new categories only)**
- **Priority:** Must Have
- Inserted as the **first wizard step** for Electronics, Lifestyle, Ecommerce — before campaign type selection
- Three objectives with descriptions shown to the user:

| Objective | Description shown | Campaign types unlocked |
|---|---|---|
| Brand Awareness | Get your brand seen by a large, relevant audience | Sponsored Slot, Article |
| Traffic & Consideration | Drive qualified visitors to your website or product page | Landing Page (CPC/CPL), BTF (CPC) |
| Conversions & Sales | Drive purchases or tracked actions end-to-end | BTF (CPS), Landing Page (CPS) |

- Objective → type mapping per category:

| Objective | Electronics | Lifestyle | Ecommerce |
|---|---|---|---|
| Brand Awareness | Sponsored Slot, Article | Article, Sponsored Slot | Sponsored Slot, Article |
| Traffic & Consideration | Landing Page, BTF (CPC) | Landing Page | BTF (CPC), Landing Page |
| Conversions & Sales | BTF (CPS), Landing Page (CPS) | Landing Page (CPL) | BTF (CPS), Landing Page (CPS) |

- **Acceptance Criteria:**
  - Given category = Electronics and objective = Brand Awareness, then only Sponsored Slot and Article are shown
  - Given category = Auto (existing), then the objective step is skipped — wizard opens at campaign type selection as today
  - Given a type outside the objective's allowed list is attempted (e.g., URL manipulation), then the backend rejects it with a 400 error

**FR4.2 — Category-Specific Additional Fields**
- **Priority:** Must Have

| Category | Additional Required Fields | Notes |
|---|---|---|
| Electronics | Product sub-category (Smartphones / Laptops / Appliances) | Informs ECHO placement category matching |
| Lifestyle | Content genre (Fashion / Beauty / Food / Travel / Home Decor) | Required for Article campaign brief |
| Ecommerce | Offer type (Discount / New Launch / Seasonal Sale), Promo code (optional) | Promo code surfaced in creative if provided |

#### 4.1.5 Multi-Objective Campaign Support

- **Priority:** Must Have
- **What it is:** A single campaign record delivering against two concurrent objectives simultaneously (e.g., Article Distribution + Lead Generation) — one contract, one config, dual delivery tracking.

**Valid Combinations:**

| Primary Type | Allowed Secondary Type | Use Case |
|---|---|---|
| CPL | Article Campaign | Lead gen + brand content under one contract |
| CPL | Sponsored Slot | Lead gen + native brand visibility |
| Landing Page (CPL/CPS) | Sponsored Slot | LP-driven leads/sales + awareness placement |
| BTF (CPS) | Article | Commerce sales + content audience warm-up |
| Article | Sponsored Slot | Content distribution + native placement combo |

**Invalid (blocked):** Same type twice (CPL+CPL, CPS+CPS, Article+Article) — creates billing or tracking conflicts.

**FR5.1 — Rules:**
- **Priority:** Must Have
- Maximum 2 objectives per campaign (primary + 1 secondary)
- Primary objective determines: when campaign status moves to `completed` (primary target reached OR end date passed), and the primary billing line on invoices/reports
- Secondary objective has its own target, pricing rate, and tracking config
- Budget (₹ cap) and daily cap are **shared** across both objectives at campaign level
- Primary target met before end date → campaign completes; secondary records its final partial delivery count
- Each objective shows **independent delivery progress** in reporting (Module 5)
- **Acceptance Criteria:**
  - Given two objectives of the same type are selected, then error: "Duplicate objective types are not permitted"
  - Given a campaign has 2 objectives, then each shows an independent delivery progress bar in reports
  - Given the primary target is reached, then campaign auto-moves to `completed`; secondary shows final count
  - Given the shared daily cap is reached, then delivery pauses for both objectives simultaneously

#### 4.1.6 Creative Asset Upload — Visual Categories Only

Creative upload is in scope **only for: Electronics, Ecommerce, Lifestyle campaigns and BTF / Landing Page campaign types.**
It is **not required** for CPL/CPQL/CPS campaigns in Auto, Real Estate, or Education (existing types already handled).

- **Priority:** Must Have
- Formats: JPG, PNG, GIF static image only (HTML5 deferred to Phase 2)
- Max size: 2 MB per image
- Max per campaign: 5 creatives
- Banner sizes: 728×90, 300×250, 320×50, 300×600, 160×600
- Storage: Cloud object storage (S3/GCS equivalent); campaign stores CDN URL reference
- **No approval queue at MVP:** Uploaded creatives are immediately available for campaign submission. Formal review workflow is Phase 2.
- **Acceptance Criteria:**
  - Given category = Electronics, then creative upload step is shown in wizard and ≥ 1 image is required
  - Given category = Education / CPL type (existing), then creative upload step is not shown
  - Given a file > 2 MB is selected, then upload is rejected: "File too large — maximum 2 MB per image"
  - Given a .jpg file fails server-side MIME / magic bytes check, then it is rejected: "File type not permitted"
  - Given a valid image is uploaded, then thumbnail preview is shown inline before submission

#### 4.1.7 Daily Unit Cap Extension for New Campaign Types

- **Priority:** Must Have
- **Context:** The existing daily cap controls spend (₹/day). For BTF and Landing Page campaigns, clients often cap delivery units per day (e.g., max 50 sales/day) — not just budget spend.

- `dailyUnitCap` (integer) is added to BTF, Landing Page, and Article objectives
- Specifies max leads / sales / clicks / articles per calendar day
- If both `dailySpendCap` (₹) and `dailyUnitCap` (units) are set → delivery pauses when **either** limit is hit first
- If only `dailyUnitCap` is set (spend cap blank) → unit cap alone governs the daily pause
- Delivery resumes automatically at midnight IST
- **Acceptance Criteria:**
  - Given `dailyUnitCap = 50` for a BTF campaign, when 50 clicks are recorded in a day, then ECHO is signalled to pause delivery for the remainder of that day
  - Given both caps are set, when the unit cap is hit first, then delivery pauses (spend cap not yet reached)
  - Given only spend cap is set (no unit cap), then existing behaviour is unchanged

#### 4.1.8 Multi-Tenant Isolation — Verification Required

- **Priority:** Must Have (verify with Engineering first)
- **Status:** Believed to be partially supported — must be formally confirmed before this module ships

**Required behaviour:**
- All campaign records tagged with `tenantId` and `clientId`
- All `GET /campaigns` responses filtered at **MongoDB query level** (not application layer only)
- Super Admin: full cross-tenant visibility
- Campaign Manager: own-tenant scope, all clients within tenant
- Client User (future): own-client only

**Engineering verification checklist:**
- [ ] Is `tenantId` enforced at MongoDB query level (compound index) or only in application code?
- [ ] Are all existing campaign APIs scoped to `tenantId`?
- [ ] If partial → add enforcement gap closure as a dedicated sprint task

### 4.2 Non-Functional Requirements

#### 4.2.1 Performance
- **NFR1** — All new wizard steps (BTF, Article, Landing Page, objective picker): P95 render time < 1,000ms per step
- **NFR2** — Creative image upload (up to 2 MB): complete within 10 seconds on standard connection
- **NFR3** — Campaign list API (including multi-objective campaigns): P95 < 500ms for up to 1,000 campaigns per tenant

#### 4.2.2 Usability
- **NFR4** — A campaign manager unfamiliar with new types should complete setup in < 15 minutes after one walkthrough
- **NFR5** — Objective picker must show a one-line description per objective — not just the label
- **NFR6** — Multi-objective campaign review step must clearly show both objectives' targets and note they share one budget
- **NFR7** — All validation errors must show field-level inline messages (no form cleared on error)

#### 4.2.3 Compatibility
- **NFR8** — All new wizard steps: Chrome 100+, Firefox 100+, Safari 15+ desktop
- **NFR9** — Creative upload drag-and-drop: tablet (min 768px, Chrome/Firefox)

#### 4.2.4 Security
- **NFR10** — Creative uploads validated server-side: MIME type check + magic bytes check + file size limit (client-side checks are supplementary only)
- **NFR11** — All API endpoints require JWT authentication and role-based authorisation
- **NFR12** — All postback and pixel URLs validated as HTTPS at save time; plain HTTP rejected
- **NFR13** — Tenant isolation enforced at MongoDB query level (see FR4.1.8)

#### 4.2.5 Analytics & Instrumentation
- **NFR14** — New campaign type wizard funnel steps tracked: entered, completed, abandoned (drop-off analysis)
- **NFR15** — Creative upload events tracked: format, file size, campaign type, success/failure
- **NFR16** — Objective selection events tracked for new categories (most-selected objective per category)

---

## 5. User Experience

### 5.1 User Flows

*Flows for CPL/CPQL/CPS campaign creation, pause/resume, and campaign list are already implemented. The following cover only new functionality.*

---

**Flow 1 — Create BTF Campaign (Electronics Client)**
```
1. [Campaign List] → "New Campaign"
2. [Step 1: Category & Objective]
   → Category: Electronics
   → Objective picker shown: select "Traffic & Consideration"
   → Available types: Landing Page, BTF — select BTF
3. [Step 2: Pricing & Target]
   → Pricing: CPS (auto-set)
   → Rate per Sale: ₹ [input]
   → Total Sales Target: [input]
   → Daily Unit Cap (sales/day): [input]
4. [Step 3: Budget]
   → Total Budget: ₹ [input]
   → Daily Spend Cap (₹): [input — optional if unit cap set]
5. [Step 4: Dates]
   → Start Date / End Date (IST)
6. [Step 5: Platform & Targeting]
   → Platform Distribution: HT.com ☑, Livemint, LH, PF
   → Article Category Targeting: Tech, Gadgets (optional)
7. [Step 6: Creative Upload]
   → Upload product banner (300×250, 728×90)
   → Target URL: [input] + UTM params
   → Postback URL: [input] (required for CPS)
   → Preview shown inline
8. [Step 7: Review & Submit]
   → Summary of all fields → Submit → Draft created
```

---

**Flow 2 — Create Article Campaign (Lifestyle Brand)**
```
1. [Campaign List] → "New Campaign"
2. [Step 1: Category & Objective]
   → Category: Lifestyle
   → Objective: Brand Awareness
   → Types shown: Article, Sponsored Slot — select Article
3. [Step 2: Content Configuration]
   → Number of Articles: [input]
   → Content Style: Listicle
   → Author Persona: Brand Voice
   → Platform Distribution: HT.com, LH
   → Article Section: Lifestyle, Beauty
   → Article Brief: upload PDF or type
   → CTA: Link to Website → CTA URL: [input]
4. [Step 3: Pricing & Budget]
   → Pricing: Per Article → Rate: ₹ [input]
   → Total Commitment: auto-calculated
5. [Step 4: Dates]
   → Publication Window Start / End
6. [Step 5: Review & Submit]
   → Content brief summary generated for content team handoff
```

---

**Flow 3 — Create Multi-Objective Campaign (CPL + Article)**
```
1. [Campaign List] → "New Campaign"
2. [Step 1: Category & Type]
   → Category: Education (existing — no objective step)
   → Type: CPL (Primary Objective)
3. [Multi-Objective toggle: "Add a second objective"]
   → Select secondary: Article Campaign
   → Article count, content style, brief configured here
4. [Step 2: Primary — Pricing & Target]
   → CPL Rate, Lead Target inputs
5. [Step 3: Secondary — Pricing]
   → Article pricing: Fixed Fee or Per Article → Rate
6. [Step 4: Budget (shared)]
   → Total Budget: ₹ [input]
   → Warning if budget < (CPL×leads + article fee)
7. [Step 5: Dates + Geo (existing)]
8. [Step 6: Review & Submit]
   → Summary: "Primary: CPL — [N] leads | Secondary: Article — [N] articles"
```

### 5.2 Wireframes / Mockups
`[TBD — Awaiting Design]`

Key new screens to design:
- Objective picker card UI (Electronics / Lifestyle / Ecommerce)
- BTF campaign wizard (Steps 1–7 with creative upload)
- Article campaign content config step (brief upload + CTA config)
- Landing Page campaign tracking config step
- Creative upload drop zone with preview
- Multi-objective toggle and combined review step
- Campaign list badge: "2 Objectives" for multi-objective rows

### 5.3 Design Requirements
- Objective picker: card-style UI with icon, label, one-line description per objective
- Creative upload: drag-and-drop zone showing accepted formats, size limit, thumbnail preview after upload
- Multi-objective campaigns show a "2 Objectives" badge in the campaign list
- Existing design language and status badge colour system retained unchanged

---

## 6. Data Model Changes

*Only fields added or changed in this revision. Refer to v1.0 for the base schema.*

### 6.1 New and Updated Fields on Campaign Schema

```json
{
  // NEW: top-level objective field (null for existing categories)
  "objective": "enum: brand_awareness | traffic_consideration | conversions_sales | null",

  "objectives": [
    {
      "objectiveId": "string (uuid)",
      "type": "enum: cpl | cpql | cps | cpc | sponsored_slot | btf | article | landing_page",
      "isPrimary": "boolean",
      "pricingRate": "number",
      "target": "integer",
      "dailyUnitCap": "integer | null",  // NEW: unit-based daily cap
      "delivered": "integer",
      "trackingConfig": {
        "postbackUrl": "string | null",
        "pixelSnippet": "string | null",
        "trackingMethod": "enum: pixel | postback | both | null",
        "utmParams": "object | null",
        "targetUrl": "string | null"  // For BTF + Landing Page
      },
      // Article-specific (only when type = article):
      "articleConfig": {
        "articleCount": "integer",
        "contentStyle": "enum: editorial | product_review | listicle | opinion",
        "authorPersona": "enum: ht_journalist | brand_voice | sponsored_label",
        "articleBrief": "string | null",
        "articleBriefFileUrl": "string | null",
        "ctaType": "enum: link | lead_form | none",
        "ctaUrl": "string | null",
        "platforms": ["array: ht | lm | lh | pf"],
        "sectionTargeting": ["array of section slugs"]
      }
    }
  ],

  // NEW: category-level metadata for new categories
  "categoryConfig": {
    "productSubCategory": "string | null",  // Electronics: e.g., Smartphones
    "contentGenre": "string | null",        // Lifestyle: e.g., Fashion
    "offerType": "string | null",           // Ecommerce: e.g., Seasonal Sale
    "promoCode": "string | null"            // Ecommerce: optional
  },

  // NEW: platform distribution (for BTF, Article, Landing Page)
  "platformDistribution": ["array: ht | lm | lh | pf"]
}
```

---

## 7. API Changes

*New and changed endpoints only. See v1.0 for the full base API reference.*

| Method | Endpoint | Change |
|---|---|---|
| POST | `/api/v1/campaigns` | Accept new `objective` field; accept `btf`, `article`, `landing_page` objective types; accept `dailyUnitCap`, `articleConfig`, `platformDistribution` |
| PUT | `/api/v1/campaigns/:id` | Allow updating `articleConfig` and `categoryConfig` fields in Draft state |
| GET | `/api/v1/reference/objectives` | **New** — returns objective → campaign type mappings per category |
| POST | `/api/v1/campaigns/:id/creatives` | Accept JPG/PNG/GIF only (2 MB limit); enforce category restriction (Electronics/Ecom/Lifestyle/BTF/LP only); server-side MIME + magic bytes validation |
| GET | `/api/v1/reference/categories` | Extended to return `objectiveSupported: true/false` and allowed objective types per category |

---

## 8. Edge Cases

*New edge cases for new campaign types and features. See v1.0 for pre-existing edge cases that remain valid.*

| Edge Case | Handling |
|---|---|
| BTF campaign with no creative uploaded | Submission blocked: "At least 1 creative is required for BTF campaigns" |
| Article campaign submitted but no brief provided | Submission blocked: Article Brief is a required field |
| Multi-objective: primary target met on day 1 of a 30-day campaign | Campaign auto-completes; secondary objective partial delivery shown in report; client notified |
| Landing Page URL returns 4xx/5xx at save time | Warning shown: "Landing page appears unreachable — verify before activating." Submission not blocked. |
| BTF CPS + daily unit cap hit at 11am | Delivery pauses for rest of that day; resumes at midnight IST; campaign remains `active` |
| Multi-objective: Article secondary + CPS primary | Content team brief is still generated and handed off; article delivery runs independently of sales |
| Invalid MIME type in creative upload (e.g., .php renamed to .jpg) | Server-side magic bytes check rejects file: "File type not permitted" |
| Electronics campaign: objective = Brand Awareness but user tries to select BTF (CPS) | Backend returns 400: campaign type not allowed for selected objective |
| Article campaign: CTA = Lead Form but no form fields defined | Submission blocked: "Define at least one form field when CTA is Lead Form" |
| Both daily spend cap and daily unit cap set — unit cap hit before spend cap | Delivery pauses (unit cap wins); spend cap amount not yet reached |

---

## 9. Scalability Considerations

- **New campaign types at scale:** BTF, Article, and Landing Page campaigns have the same document structure as existing types — no additional scale risk. `platformDistribution` and `articleConfig` are embedded sub-documents; no new collections required.
- **Creative storage:** Scoped to Electronics/Ecom/Lifestyle/BTF/LP campaigns only (not all campaigns). Max 5 creatives × 2 MB = 10 MB per campaign. Object storage (S3/GCS) handles this easily.
- **Multi-objective campaigns:** Two objectives stored as an array within the campaign document — single-document read, no joins. No additional query complexity vs. single-objective campaigns.
- **Index requirements:** Existing compound index on `[tenantId, clientId, status, updatedAt]` covers all new query patterns. `objective` field can be added as a filter index if needed.

---

## 10. Go-to-Market Strategy

### 10.1 Updated Sprint Plan
- **Sprint 1** — Schema changes: new objective types (BTF, Article, Landing Page), new categories (Electronics, Lifestyle, Ecommerce), `objective` field, `dailyUnitCap`, `articleConfig`, `categoryConfig`, `platformDistribution`
- **Sprint 2** — API changes: new type support in POST/PUT, objectives reference endpoint, creative upload category restriction + server-side validation
- **Sprint 3** — Wizard UI: objective picker step for new categories; BTF campaign steps (fields, creative upload, tracking config)
- **Sprint 4** — Landing Page campaign wizard; Article campaign wizard (content config step, brief upload, total commitment calculator)
- **Sprint 5** — Multi-objective: toggle UI, valid combination validation, shared budget logic, combined review step
- **Sprint 6** — Creative upload UI: drag-and-drop, MIME validation, thumbnail preview, size enforcement
- **Sprint 7** — Multi-tenant verification sprint: Engineering confirms enforcement scope; closes any gaps
- **Sprint 8** — QA, edge case testing, pilot with 3–5 campaigns across new types
- **Launch** — Internal ops team rollout; onboard first Electronics and Ecommerce advertiser

---

## 11. Constraints and Dependencies

### 11.1 Constraints
- Internal ops team only at launch — no external advertiser access
- HTML5 creative support deferred to Phase 2
- Article campaign delivery tracking requires CMS to tag article records with `campaignId` — CMS integration is a prerequisite
- Creative review is informal at MVP — uploaded assets require no approval queue; formal workflow is Phase 2
- Geo targeting (city level) is already available and unchanged; pincode / radius targeting remains Phase 2

### 11.2 Dependencies
- **Module 2 (Automation & Activation):** BTF and Landing Page campaigns require ECHO push integration — placements cannot go live without Module 2
- **Module 5 (Reporting):** Article view tracking, BTF click/sale tracking, and Landing Page form tracking all depend on the Module 5 event pipeline
- **CMS integration:** Article campaign delivery tracking requires CMS to tag article records with `campaignId` and expose view events
- **ECHO API spec:** BTF and Landing Page distribution require ECHO to accept new campaign type payloads — spec to be confirmed in Module 2

### 11.3 Assumptions
- Campaign managers will continue to be internal employees for all of Phase 1
- Article content quality is the client's responsibility (CMP stores and delivers the brief; does not validate it)
- Objective-first flow applies only to new categories; existing categories (Auto, Real Estate, Education) are unchanged
- Monetary values are in INR (₹); multi-currency not required at MVP

---

## 12. Approvals
| Role | Name | Signature | Date |
|---|---|---|---|
| Product Manager | [ACTION REQUIRED] | | |
| Engineering Lead | [ACTION REQUIRED] | | |
| Design Lead | [ACTION REQUIRED] | | |
| Business / Revenue Lead | [ACTION REQUIRED] | | |

---

## Appendix A — Phase 2 Feature Candidates
- HTML5 creative upload and sandboxed preview
- Creative approval queue (pending_review → approved/rejected workflow)
- A/B creative testing for BTF / Landing Page campaigns
- Demographic and behavioral CDP targeting for all new campaign types
- Product catalog integration for Ecommerce BTF (dynamic product feed)
- Client self-serve portal with objective-first campaign creation
- 3-objective campaigns (current limit: 2)
- Campaign cloning (copy with reset dates)
- Budget pacing engine (auto-adjust delivery velocity based on remaining budget and days)

## Appendix B — AI Generation Metadata
| | |
|---|---|
| AI Generated | 80% |
| Human Edited | 20% |
| Generated By | GitHub Copilot (product-manager agent) |
| Model | Claude Sonnet 4.6 |
| Attribution | Co-authored by Copilot AI Agent |
| Last Revised | 30 March 2026 (v1.1 — scope narrowed per PM feedback) |
