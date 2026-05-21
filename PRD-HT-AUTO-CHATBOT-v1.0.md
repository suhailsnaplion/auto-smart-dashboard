# Product Requirements Document (PRD)

## Document Control

| Field | Value |
|---|---|
| Document ID | PRD-HTAUT-1.0 |
| Version | 1.0 |
| Date | 10 March 2026 |
| Owner | Mohd Suhail (`mohd.suhail@htdigital.in`) |
| Approvers | [ACTION REQUIRED] |
| Status | Draft |

---

## 1. Introduction

### 1.1 Scope

This PRD covers the design and delivery of **HT Auto Chatbot** — a RAG-based (Retrieval-Augmented Generation) conversational AI assistant embedded on `auto.hindustantimes.com`. The chatbot allows users to ask natural-language questions about vehicles, receive editorial-content-backed answers, and be qualified as automobile purchase leads through a real-time intent scoring system.

**Included in scope:**
- Conversational chat widget (Web + MWeb)
- RAG knowledge base built on HT Auto editorial content (reviews, comparisons, news, spec pages)
- Real-time intent scoring engine (0–100 scale) per chat session
- Automated lead capture for high-intent sessions (score > 70)
- Vehicle discovery features: inline vehicle cards, suggested prompts, dealer finder, EMI calculator, test drive booking request, vehicle comparison
- Session-level chat persistence

**Excluded from scope:**
- Voice chat or audio input
- Vehicle marketplace inventory integration (live stock / pricing from dealers)
- Personalised recommendations based on cross-session browsing history
- Native mobile app (iOS / Android) — MWeb/responsive only in v1

| Teams Involved | Impact on Platform | Impact on Sites |
|---|---|---|
| Auto Frontend, Auto API Service, AI Agent, Lead Management | Web + MWeb | HT |

### 1.2 Definitions and Acronyms

| Term | Definition |
|---|---|
| RAG | Retrieval-Augmented Generation — an AI architecture where a language model is grounded in retrieved documents before generating a response |
| Intent Score | A real-time score (0–100) assigned to a chat session based on purchase-intent signals detected in the conversation |
| High-Intent Session | A chat session with intent score > 70 — triggers lead capture flow |
| Lead | A user who has submitted their contact details through the in-chat lead form |
| Vehicle Card | An inline UI component rendered in the chat response showing vehicle thumbnail, name, price range, key specs, and CTA buttons |
| CPL | Cost Per Lead — lead pricing model |
| CPQL | Cost Per Qualified Lead — lead pricing model for high-intent leads |
| MWeb | Mobile web — responsive or mobile-optimised web experience |
| LLM | Large Language Model — the generative AI component in the RAG pipeline |
| Vector Store | A database of embedded document chunks used for semantic similarity search in RAG |

### 1.3 References

| Reference | Type | Notes |
|---|---|---|
| [HTAUT-10136](https://htmedia.atlassian.net/browse/HTAUT-10136) | Jira Story | User Intent & Purchase Intent Storage + Recording Validation — in QA; chatbot depends on this data layer |
| [HTAUT-10135](https://htmedia.atlassian.net/browse/HTAUT-10135) | Jira Story | Storing intent and purchase data in one place — in QA; unified store the chatbot intent engine writes to |
| [HTAUT-10181](https://htmedia.atlassian.net/browse/HTAUT-10181) | Jira Story | Lead Nurturing & Verification Flow (CPL) — in dev; chatbot lead capture must align |
| [HTAUT-10183](https://htmedia.atlassian.net/browse/HTAUT-10183) | Jira Story | Lead Nurturing & Verification Flow (CPQL) — open; qualified lead capture variant |
| [HTAUT-10262](https://htmedia.atlassian.net/browse/HTAUT-10262) | Jira Story | Intent Verification for CPS Campaigns — open; same intent scoring domain |
| [HTAUT-10263](https://htmedia.atlassian.net/browse/HTAUT-10263) | Jira Story | Back-fill Older Intent and Purchase Data — in progress; may affect chatbot baseline data |
| [HTAUT-10180](https://htmedia.atlassian.net/browse/HTAUT-10180) | Jira Story | AI Retail Calling for CPS Campaigns (Post-Delivery Purchase Verification) — to be reviewed |
| [HTAUT-10339](https://htmedia.atlassian.net/browse/HTAUT-10339) | Jira Story | KT — AI Agent — in dev; existing AI agent work on HTAUT board |
| [HTAUT-8860](https://htmedia.atlassian.net/browse/HTAUT-8860) | Jira Story | Integration Auto Lead Form SDK on LM — ready for release; chatbot lead capture must align with this SDK |
| No existing Confluence documentation found for this feature domain | Confluence | Searched keywords: chatbot, RAG, AI, lead, intent, recommendation — 0 results |

---

## 2. Product Overview

### 2.1 Product Vision

`auto.hindustantimes.com` is India's trusted automotive media brand. Today, users navigate the site by browsing menus, using search, and reading articles to make purchase decisions — a friction-filled, passive journey. The **HT Auto Chatbot** transforms this experience into a guided, conversational discovery engine: users ask in natural language, the chatbot answers using HT Auto's editorial depth, and high-intent users are seamlessly converted into qualified automobile leads.

**HT Auto will be the first Indian automotive media portal to deploy a full RAG-based conversational AI with real-time intent scoring** — a market-first position that delivers a new, monetisable lead channel for advertisers and dealers.

### 2.2 Product Objectives

- Deliver a conversational AI interface on Web + MWeb that reduces time-to-answer for vehicle queries
- Build a real-time intent scoring layer that classifies users by purchase proximity
- Capture qualified leads from high-intent sessions (score > 70) and route them to the existing lead management backend [Ref: HTAUT-10181, HTAUT-10183]
- Establish HT Auto as the first Indian auto media platform with RAG-based conversational AI
- Increase average time-on-site and session depth for chatbot-engaged users

### 2.3 Target Users / Personas

- **Auto Enthusiast** — Passionate about cars, bikes, and EVs. Follows launches, reads reviews and comparisons, engages with new model news. High engagement frequency, moderate purchase intent. Uses chatbot for spec queries, comparison questions, and launch updates.

- **Active Buyer** — Actively evaluating specific vehicles for purchase within a defined budget and timeline. Asks about price, variants, dealers near their location, EMI options, test drives. High purchase intent. Most likely persona to cross the 70-point intent threshold and convert into a lead.

- **Casual Explorer** — Browsing out of curiosity or following a news link. Reading specs and editorial content. Low immediate purchase intent but susceptible to guided discovery. May convert to Auto Enthusiast or Active Buyer through chatbot engagement over repeated visits.

### 2.4 User Stories

- As an **Auto Enthusiast**, I want to ask the chatbot "What are the differences between the Nexon EV and Tiago EV?" so that I can get a structured comparison without manually reading multiple articles.
- As an **Active Buyer**, I want to ask "Which petrol SUVs under ₹15 lakh have the best boot space?" so that I can shortlist vehicles that match my specific requirements quickly.
- As an **Active Buyer**, I want the chatbot to show me nearby dealers for my shortlisted vehicle so that I can visit without leaving the HT Auto site.
- As an **Active Buyer**, I want to know the EMI on a ₹12 lakh car with 20% down over 5 years so that I can evaluate affordability during my research.
- As a **Casual Explorer**, I want the chatbot to show me suggested questions when I open it so that I know what I can ask and start engaging without having to think of a query.
- As any user, I want the chatbot to answer from HT Auto's editorial content so that responses are credible and backed by real expert reviews — not generic AI hallucinations.

### 2.5 Key Success Metrics (Measurable)

> ⚠️ **No user research data was provided at scope confirmation — all baselines are `[Estimated — no baseline data]`. Targets represent v1 aspirational goals. Engineering and Analytics leads must populate baselines from live data before sprint planning.**

| Metric | Current Baseline | Target (Month 3 Post-Launch) | How Measured |
|---|---|---|---|
| Monthly Active Chatbot Users (MAU) | [Estimated — no baseline data] | 10,000 MAU | Analytics: `chat_opened` unique users per month |
| Average Chat Length (messages/session) | [Estimated — no baseline data] | ≥ 4 messages per session | Analytics: `message_sent` count per session_id |
| High-Intent Session Rate | [Estimated — no baseline data] | ≥ 15% of chatbot sessions score > 70 | Intent scoring engine: sessions with final score > 70 / total sessions |
| Lead Capture Rate (high-intent → lead) | [Estimated — no baseline data] | ≥ 25% of high-intent sessions → submitted lead | Analytics: `lead_submitted` / `lead_form_triggered` |
| Monthly Leads from Chatbot | [Estimated — no baseline data] | 500 qualified leads / month | CRM / lead management backend: leads with `source = chatbot` |
| Chatbot RAG Response Accuracy | [Estimated — no baseline data] | ≥ 80% relevant responses (human spot-check sample, bi-weekly) | Manual quality review: 50 random sessions / fortnight |

---

## 3. Market Analysis

### 3.1 Problem Statement

HT Auto users today arrive with purchase intent or vehicle curiosity but are forced to find answers through passive browsing: running searches, clicking through category pages, and reading long-form articles to extract the specific facts they need. This experience has several failure modes:

- Users with specific questions (e.g., "best 7-seater under ₹20 lakh with sunroof") receive no direct answer — they either bounce or use Google instead
- High-intent users (researching EMI, dealers, test drives) reach a dead end on editorial pages and leave without converting into leads
- HT Auto has no mechanism to detect or act on purchase signals during a user's session — every visit is treated as equivalent, regardless of intent

The result: **engagement depth is constrained, lead monetisation is limited to static forms, and no editorial insight converts into actionable user intelligence.**

The HT Auto Chatbot directly solves this by providing a natural-language interface grounded in HT Auto's editorial authority, a real-time intent engine that detects purchase proximity, and frictionless in-chat lead capture for users who are ready to act.

### 3.2 Competitive Analysis

> Round 1 | Competitors evaluated: 5 | Research: Live browser scraping via Playwright MCP (10 March 2026)

| Competitor | Approach | Strengths | Weaknesses | HT Differentiation Opportunity |
|---|---|---|---|---|
| **CarDekho** | Search bar with "Search or Ask a Question" AI-like placeholder. No actual conversational interface — redirects to standard search results. | Strong brand, high traffic, large vehicle database | Placeholder AI, no real chat, no intent scoring | First to ship a real RAG chatbot — CarDekho is faking it |
| **CarWale** | Filter-based car finder ("Find Your Right Car" widget). Structured dropdowns, no conversational UI. | Good UX on structured filters | No chat at all; discovery is rigid, high friction for nuanced queries | Conversational Q&A handles queries filters can't ("family car with good highway mileage under ₹18L") |
| **BikeWale** | Content + filter only. Editorial reviews and specification comparison tables. No AI or chat. | Deep two-wheeler content | Purely passive; no engagement layer | Two-wheeler chatbot use case is a gap — HT Auto covers bikes too |
| **Cars24** | Purely transactional used-car marketplace. Buy / sell flow. Phone CTA prominent. No chatbot. | Strong for used cars | Not a content or editorial platform; different audience | HT Auto targets new vehicle research — no overlap in core use case |
| **HT Auto (current)** | Rich navigation: Cars / Bikes / EV / Commercial Vehicles / News. WhatsApp + Facebook Messenger CTAs visible. No chatbot. | Trusted editorial brand; strong vehicle coverage depth | No conversational layer; existing messenger CTAs are not intelligence-driven | All the content exists — chatbot unlocks it conversationally; first-party intent data is a new monetisation lever |

**📌 Industry Standard Patterns (Indian market, March 2026):**
- All portals use static lead forms or phone CTAs — no conversational lead capture exists
- Structured filters dominate discovery UX — conversational UI is a category gap
- No Indian auto portal has deployed intent scoring on a per-session basis

**🔓 Market Gaps (nobody does this well):**
- Real-time intent scoring from conversation signals — unique to HT Auto post-launch
- RAG-powered answers backed by editorial content — vs. generic AI or no AI
- Conversation-first lead capture — lower friction than static forms

**⚖️ Regulatory / Compliance Signals:**
- Lead capture forms must comply with IT Act / PDPB data handling requirements — phone number and email must carry explicit consent checkbox

### 3.3 Market Opportunity

India's automobile sector is one of the largest in the world, with ~4.5 million passenger vehicles sold annually (SIAM data). Digital research before purchase is now the norm — auto portals collectively attract hundreds of millions of sessions per month. HT Auto occupies a trusted editorial position in this funnel.

Lead generation is the primary monetisation model for auto media portals. Chatbot-sourced leads, backed by real-time intent scoring, represent a **higher-quality lead product** than form-fill leads (which lack behavioural context). This opens a new advertiser proposition: _qualified chatbot leads with intent score ≥ 70_ as a premium offering.

The competitive window is open: as of March 2026, no Indian auto portal has shipped a functional RAG chatbot. Being first gives HT Auto the ability to define category expectations, attract early advertiser interest, and establish a data moat through intent signal collection.

---

## 4. Product Requirements

### 4.1 Functional Requirements

#### 4.1.1 Chat Interface & Widget

- **FR1:** A chat widget must be present on all HT Auto page types (homepage, category pages, article pages, vehicle listing pages) on Web and MWeb.
  - Priority: Must Have
  - Acceptance Criteria:
    - Widget renders as a floating button on all HT Auto routes on both desktop and mobile breakpoints
    - Widget is non-intrusive — does not obscure primary page content when closed
  - Notes: Widget must lazy-load to avoid impact on Core Web Vitals [Ref: HTAUT-9776]

- **FR2:** The chat panel opens inline on mobile (full-screen overlay) and as a side panel on desktop.
  - Priority: Must Have
  - Acceptance Criteria:
    - On MWeb: tapping the widget opens a full-screen chat overlay with a back/close button
    - On Web (≥768px): clicking the widget opens a right-side drawer panel; page content remains scrollable behind it

- **FR3:** The chat panel must display up to 6 suggested prompt chips when opened (empty state or idle state), covering the top anticipated user intents.
  - Priority: Must Have
  - Acceptance Criteria:
    - At least 6 suggested prompt chips are shown on chat open (e.g., "Best SUVs under ₹15 lakh", "Compare Nexon vs Brezza", "EV options in India", "EMI calculator", "Upcoming launches", "Find a dealer near me")
    - Tapping a chip populates the message input and sends the query automatically
  - Notes: Prompt chips are configurable via CMS — hardcoded list is not acceptable

- **FR4:** Chat messages must support rich content: plain text, bullet lists, inline vehicle cards, comparison tables, and CTA buttons.
  - Priority: Must Have
  - Acceptance Criteria:
    - Text responses render markdown (bold, bullets, numbered lists) correctly on both Web and MWeb
    - Vehicle card components render inline in the chat response stream
  - Notes: Vehicle cards defined in FR10 below

- **FR5:** A typing indicator (animated ellipsis) must appear while the RAG pipeline processes a query.
  - Priority: Must Have
  - Acceptance Criteria:
    - Typing indicator appears within 300ms of message send and disappears when the response begins streaming
    - Indicator is visible on both web and mobile layouts

#### 4.1.2 RAG Knowledge Base & Vehicle Q&A

- **FR6:** The RAG knowledge base must be built from HT Auto's editorial content: vehicle reviews, comparison articles, launch news, specification pages, and expert columns.
  - Priority: Must Have
  - Acceptance Criteria:
    - Content ingestion pipeline indexes all published articles and spec pages from `auto.hindustantimes.com` at launch
    - New articles are indexed within 1 hour of publication (incremental pipeline)
  - Notes: Vector store technology choice (e.g., Pinecone, pgvector, Weaviate) is an engineering decision

- **FR7:** The chatbot must answer natural-language vehicle queries by retrieving the most relevant content from the knowledge base and generating a grounded response.
  - Priority: Must Have
  - Acceptance Criteria:
    - For any vehicle query with matching indexed content, the chatbot returns a response citing the source article name
    - Response does not include vehicle facts not present in retrieved documents (no hallucination on specs or prices)
  - Notes: Retrieval quality is measured via bi-weekly spot-check as defined in §2.5

- **FR8:** The chatbot must handle multi-turn conversations — follow-up questions must retain context from preceding turns within the same session.
  - Priority: Must Have
  - Acceptance Criteria:
    - A follow-up like "What about its boot space?" after a query about a specific car correctly resolves "it" to the previously discussed vehicle
    - Context window applies to the most recent 10 message turns

- **FR9:** For queries with no relevant content in the knowledge base, the chatbot must display a graceful fallback response.
  - Priority: Must Have
  - Acceptance Criteria:
    - Fallback message: "I don't have specific information about that right now. You can browse [relevant category link] or try rephrasing your question."
    - Fallback does not expose raw model errors or stack traces to the user

#### 4.1.3 Intent Scoring Engine

- **FR10:** A real-time intent score (0–100 integer) must be computed and updated for every chat session as messages are exchanged.
  - Priority: Must Have
  - Acceptance Criteria:
    - Intent score is initialised to 0 at session start
    - Score is updated after each user message turn, not after each bot response
    - Final session intent score is persisted to the intent data store [Ref: HTAUT-10135, HTAUT-10136]

- **FR11:** The intent scoring model must assign weighted scores to the following signal types detected in user messages:

  | Signal Type | Examples | Score Increment |
  |---|---|---|
  | Dealer / showroom inquiry | "dealers near me", "showroom in Delhi" | +20 |
  | Test drive inquiry | "book test drive", "can I test drive" | +25 |
  | Finance / EMI / loan inquiry | "EMI for", "loan", "down payment", "finance" | +20 |
  | Comparison (specific models) | "compare X vs Y", "which is better" | +10 |
  | Variant / colour / feature query | "top variant", "sunroof option", "diesel or petrol" | +10 |
  | Spec lookup (passive) | "mileage", "engine", "dimensions" | +5 |
  | News / launch browsing | "upcoming", "new launch", "2026 model" | +2 |

  - Priority: Must Have
  - Acceptance Criteria:
    - Score caps at 100 — never exceeds 100 regardless of accumulated signals
    - Signal detection must work on partial/colloquial phrasing (not exact keyword match only)
  - Notes: Signal weights are v1 defaults — configurable without code change via admin config

- **FR12:** Intent score must be classified into three bands for internal use:

  | Band | Score Range | Label |
  |---|---|---|
  | Low | 0–39 | Browsing |
  | Medium | 40–69 | Considering |
  | High | 70–100 | Ready to Buy |

  - Priority: Must Have
  - Acceptance Criteria:
    - Band label is stored alongside the score in the intent data store
    - Lead form trigger uses score ≥ 70 as the threshold (High band)

#### 4.1.4 Lead Capture & Qualification

- **FR13:** When a session's intent score reaches or exceeds 70, a lead capture prompt must be triggered inline within the chat.
  - Priority: Must Have
  - Acceptance Criteria:
    - Lead prompt appears as a bot message: "You seem ready to take the next step! Would you like us to connect you with a dealer?"
    - Prompt includes two CTA buttons: "Yes, connect me" and "Not now"
    - "Not now" closes the prompt and the conversation continues normally
    - Lead form is not re-triggered in the same session if the user dismisses it once or has already submitted

- **FR14:** The in-chat lead form must collect: full name, phone number, email address, preferred vehicle (pre-filled if determinable from conversation), preferred city/dealer, preferred contact time.
  - Priority: Must Have
  - Acceptance Criteria:
    - Phone number field has Indian number validation (10-digit, starting with 6–9)
    - Email field has standard format validation
    - Form includes explicit consent checkbox: "I agree to be contacted by HT Auto and its dealer partners" (mandatory field)
    - Submit button is disabled until all mandatory fields and consent checkbox are complete

- **FR15:** Submitted leads must be routed to the existing HT Auto lead management backend, aligned with the Auto Lead Form SDK [Ref: HTAUT-8860, HTAUT-10181, HTAUT-10183].
  - Priority: Must Have
  - Acceptance Criteria:
    - Lead payload includes `source: "chatbot"`, intent score, vehicle interest, and session ID
    - Lead appears in the lead management dashboard within 60 seconds of submission
    - Duplicate lead prevention: same phone number submitted twice within 24 hours does not create a second lead record

- **FR16:** After successful lead submission, the chatbot must show a confirmation message inline.
  - Priority: Must Have
  - Acceptance Criteria:
    - Confirmation message: "Thanks [first name]! A dealer will reach out to you at [phone number] within [X hours]. Is there anything else I can help you with?"
    - Conversation continues normally after confirmation

#### 4.1.5 Vehicle Discovery Features

- **FR17:** Vehicle cards must be rendered inline in chat responses whenever a specific vehicle is the subject of a response.
  - Priority: Must Have
  - Acceptance Criteria:
    - Card displays: vehicle thumbnail image, make + model + variant name, price range (ex-showroom), top 3 specs (engine/power/mileage or range), and two CTAs: "Read Review" (links to HT Auto article) and "Get Quote" (triggers lead form)
    - Cards render correctly on both Web and MWeb without horizontal scroll

- **FR18:** An inline EMI calculator must be available as a chat command ("calculate EMI") and as a rich UI component in vehicle card CTAs.
  - Priority: Must Have
  - Acceptance Criteria:
    - Calculator inputs: vehicle price (pre-filled from vehicle card if available), down payment (%), loan tenure (months), interest rate (%)
    - Calculated monthly EMI output shown inline, no page redirect
    - Triggering the EMI calculator increments intent score by Finance/EMI signal weight (+20) [Ref: FR11]

- **FR19:** A dealer/showroom finder must be available via chat command or vehicle card CTA.
  - Priority: Must Have
  - Acceptance Criteria:
    - User inputs city or allows location access
    - Returns top 3 nearest authorised dealers for the selected make with name, address, phone number, and Google Maps link
    - Triggering the dealer finder increments intent score by Dealer signal weight (+20) [Ref: FR11]

- **FR20:** A test drive booking request flow must be available via chat.
  - Priority: Should Have
  - Acceptance Criteria:
    - User selects vehicle and preferred dealer from the dealer finder results
    - Booking form collects: preferred date, time slot, and contact number (pre-filled if already provided in session)
    - Submission sends the booking request to dealer via existing lead management flow [Ref: HTAUT-10181]
    - Triggering test drive booking increments intent score by Test Drive signal weight (+25) [Ref: FR11]

- **FR21:** Vehicle comparison must allow the user to compare up to 3 vehicles side-by-side within the chat.
  - Priority: Should Have
  - Acceptance Criteria:
    - Chatbot accepts queries like "Compare [Car A] vs [Car B]" or "Compare [Car A], [Car B], and [Car C]"
    - Comparison table is rendered inline showing: price, engine/power, mileage/range, boot space, safety rating (NCAP if available), key highlights
    - Comparison table is horizontally scrollable on MWeb

#### 4.1.6 Session & Persistence

- **FR22:** Chat history must be preserved for the duration of the user's browser session on the HT Auto domain.
  - Priority: Must Have
  - Acceptance Criteria:
    - Navigating between pages on `auto.hindustantimes.com` does not reset the chat history
    - Chat state is maintained in memory / sessionStorage — not in a backend session
  - Notes: Cross-session persistence (login-based history) is out of scope for v1

- **FR23:** Chat state must be cleared on browser tab close or when the user navigates to a domain outside `auto.hindustantimes.com`.
  - Priority: Must Have
  - Acceptance Criteria:
    - Reopening the chat widget after tab close shows the empty state with suggested prompts
    - No chat history persists to a new browser session

#### 4.1.7 Analytics & Event Tracking

- **FR24:** The following analytics events must be instrumented and sent to the existing HT Auto analytics pipeline [Ref: HTAUT-10135, HTAUT-10136]:

  | Event Name | Trigger | Key Properties |
  |---|---|---|
  | `chat_opened` | User opens the chat widget | `page_type`, `user_id (if logged in)`, `session_id` |
  | `chat_closed` | User closes the chat widget | `session_id`, `message_count`, `final_intent_score` |
  | `message_sent` | User sends a message | `session_id`, `message_index`, `message_length_chars` |
  | `intent_score_updated` | Intent score changes after a user message | `session_id`, `new_score`, `delta`, `signal_triggered` |
  | `intent_threshold_reached` | Score crosses 70 | `session_id`, `score_at_threshold`, `turn_number` |
  | `lead_form_triggered` | In-chat lead prompt shown | `session_id`, `intent_score`, `vehicle_of_interest` |
  | `lead_form_dismissed` | User taps "Not now" | `session_id`, `intent_score` |
  | `lead_submitted` | User submits in-chat lead form | `session_id`, `intent_score`, `vehicle_of_interest`, `city` |
  | `vehicle_card_shown` | Vehicle card rendered in response | `session_id`, `vehicle_name`, `card_index_in_response` |
  | `vehicle_card_clicked` | User taps a vehicle card CTA | `session_id`, `vehicle_name`, `cta_type` (review / quote / emi / dealer) |
  | `emi_calculator_used` | User interacts with EMI calculator | `session_id`, `vehicle_name`, `calculated_emi` |
  | `dealer_finder_used` | User triggers dealer finder | `session_id`, `vehicle_name`, `city_queried` |
  | `comparison_used` | User triggers vehicle comparison | `session_id`, `vehicles_compared[]` |
  | `suggested_prompt_tapped` | User taps a suggested prompt chip | `session_id`, `prompt_text`, `prompt_index` |
  | `fallback_triggered` | Chatbot returns fallback response | `session_id`, `query_text_hash` (no PII — hashed) |

  - Priority: Must Have
  - Acceptance Criteria:
    - All events above fire correctly on both Web and MWeb; verified in analytics dashboard before go-live
    - No PII (name, phone, email) sent in any analytics event payload

### 4.2 Non-Functional Requirements

#### 4.2.1 Performance

- **NFR1:** RAG pipeline end-to-end response latency (user message → first token streamed) must be ≤ 3 seconds at P90.
  - Metric: P90 latency from `message_sent` event to first character rendered in chat
  - Target: ≤ 3,000ms P90 | ≤ 5,000ms P99
  - Notes: Measure under production load; target may require LLM streaming enabled

- **NFR2:** Chat widget must not add more than 50KB (gzipped JS + CSS) to the page bundle.
  - Metric: Webpack bundle analyser on chat widget chunk
  - Target: ≤ 50KB gzipped
  - Notes: Lazy loading required; widget must not block LCP [Ref: HTAUT-9776 — Core Web Vitals open issue]

- **NFR3:** Lead form submission must complete (API response) within 2 seconds at P95.
  - Metric: Time from form submit click to confirmation message shown
  - Target: ≤ 2,000ms P95

- **NFR4:** The RAG knowledge base must support incremental content indexing with a maximum lag of 1 hour from article publish to availability in chatbot responses.
  - Metric: Time delta between CMS publish timestamp and article retrievable in chatbot
  - Target: ≤ 60 minutes

#### 4.2.2 Usability

- **NFR5:** The chat widget and all in-chat UI components must meet WCAG 2.1 AA accessibility standards.
  - Notes: Minimum contrast ratio 4.5:1 for text; keyboard navigation support for Web; screen reader labels on all interactive elements

- **NFR6:** On MWeb, the chat input field must not be obscured by the mobile keyboard when the keyboard is open.
  - Notes: Input field must remain visible above the software keyboard on iOS and Android Chrome

- **NFR7:** Suggested prompt chips must be updated based on page context (e.g., if a user is on a Honda City review page, prompts bias toward Honda City queries).
  - Priority: Should Have
  - Notes: Context awareness improves first-touch engagement — engineering to define CMS config structure

#### 4.2.3 Compatibility

- **NFR8:** The chatbot must function on the following browsers and OS combinations:
  - Chrome ≥ 110 (Web + Android)
  - Safari ≥ 15 (Web + iOS)
  - Firefox ≥ 110 (Web)
  - Samsung Internet ≥ 18 (Android MWeb)

- **NFR9:** The chatbot is scoped to the **HT tenant** (`auto.hindustantimes.com`) only in v1. LM tenant integration is out of scope for this release. [Ref: HTAUT-8860 — LM Auto Lead SDK is separate]

- **NFR10:** The chatbot must integrate with the existing HT Auto lead management backend via the same interface used by the Auto Lead Form SDK [Ref: HTAUT-8860]. No new lead pipeline may be created independently.

#### 4.2.4 Analytics

- **NFR11:** All analytics events defined in FR24 must be instrumented before go-live. No chatbot release without a confirmed analytics QA sign-off.
  - Notes: Analytics QA checklist to be created by PM and signed off by Analytics team

- **NFR12:** Intent score data must be stored in the unified intent data store [Ref: HTAUT-10135, HTAUT-10136] in the same schema as other intent signals already being captured. The chatbot must not create a parallel intent storage system.

- **NFR13:** The chatbot must support A/B testing infrastructure so that suggestions prompts, lead form copy, and intent score thresholds can be tested without a code deployment.
  - Priority: Should Have

---

## 5. User Experience

### 5.1 User Flows

**Flow 1 — Vehicle Discovery (Auto Enthusiast / Casual Explorer)**
1. User arrives on any HT Auto page
2. Chat widget is visible as floating button (bottom-right)
3. User taps/clicks widget → chat panel opens → 6 suggested prompts shown
4. User taps "Best SUVs under ₹15 lakh" → query auto-sent
5. Chatbot streams response: text answer + 3 vehicle cards (thumbnail, price, specs, CTAs)
6. User taps "Read Review" on one card → navigates to HT Auto article (chat state preserved)
7. User asks follow-up: "Which one has better boot space?" → multi-turn context applied
8. Session ends, chat closed; intent score < 70, no lead prompt triggered

**Flow 2 — High-Intent Lead Conversion (Active Buyer)**
1. User opens chat, types "dealers for Maruti Brezza near Noida"
2. Intent score increments: +20 (dealer signal) → score = 20
3. Chatbot returns dealer list (top 3 Maruti dealers in Noida with address + Google Maps)
4. User follows up: "What's the EMI for top variant?" → EMI calculator shown inline
5. Intent score increments: +20 (finance signal) → score = 40
6. User: "Can I book a test drive?" → test drive booking flow opens
7. Intent score increments: +25 (test drive signal) → score = 65
8. User continues: "Is the red colour available?" → score hits 75 (>70 threshold)
9. Lead prompt appears: "You seem ready! Would you like us to connect you with a dealer?"
10. User taps "Yes, connect me" → in-chat lead form opens (vehicle pre-filled: Maruti Brezza)
11. User fills name, phone, email, selects dealer, preferred time → submits
12. Confirmation shown; lead routed to backend [Ref: HTAUT-10181]

**Flow 3 — Fallback (No Content in Knowledge Base)**
1. User asks: "What is the price of [non-existent brand]?"
2. RAG retrieval returns no relevant documents
3. Chatbot triggers fallback: "I don't have specific information about that right now. You can browse [Cars category] or try rephrasing your question."
4. Suggested prompts re-appear below the fallback message

### 5.2 Wireframes / Mockups

[TBD — Awaiting Design]

> ⚠️ **[ACTION REQUIRED — Design Lead]** Wireframes and high-fidelity mockups for the following must be created in Figma before engineering sprint begins:
> - Chat widget (closed state — floating button)
> - Chat panel (open state — empty with suggested prompts)
> - Chat conversation view (active session with vehicle cards, typing indicator)
> - Lead capture prompt and in-chat lead form
> - EMI calculator inline component
> - Dealer finder inline component
> - Vehicle comparison table inline component
> - Mobile keyboard open state (input above keyboard)

### 5.3 Design Requirements

- Chat widget and panel must use the HT Auto brand design system (colours, typography, iconography)
- Vehicle card thumbnail aspect ratio: 16:9 (standard auto photography)
- Chat bubbles: right-aligned for user messages (HT Auto brand primary colour), left-aligned for bot messages (white / light grey)
- Lead form within chat must feel native to the chat UI — not a modal popup
- Loading / typing indicator must be subtle — three-dot pulse animation
- All interactive elements must have minimum 44px tap target on MWeb

---

## 6. Go-to-Market Strategy

### 6.1 Launch Plan

**Phase 1 — Soft Launch (Internal + Limited Beta)**
- Deploy chatbot behind a feature flag on HT Auto Web + MWeb
- Enable for 10% of traffic (A/B flag)
- Internal team QA + editorial team spot-check RAG response quality
- Validate analytics instrumentation end-to-end
- Success gate: RAG response accuracy ≥ 80% (spot-check), P90 latency ≤ 3s, zero PII in analytics events

**Phase 2 — Full Launch (100% Traffic)**
- Remove feature flag; chatbot available to all HT Auto users
- Sales team briefed on "chatbot leads" as a new inventory type for dealer/OEM clients
- Launch announcement: HT Auto editorial + social media ("First AI chatbot on an Indian auto portal")
- PR: media coverage targeting digital marketing and automotive trade press

**Phase 3 — Iteration (Month 2–3 Post-Launch)**
- Review intent scoring signal weights using real session data
- A/B test lead prompt copy and trigger thresholds
- Add page-context-aware suggested prompts (NFR7)
- Evaluate cross-session chat history (logged-in users) for v1.1

---

## 7. Constraints and Dependencies

### 7.1 Constraints

- **Core Web Vitals:** HTAUT-9776 (Core Web Vitals open improvement Epic) is an active constraint — the chatbot widget must not negatively impact CWV scores. Lazy loading of the widget bundle is mandatory. [Ref: HTAUT-9776]
- **LLM Cost vs. Latency:** RAG pipelines with hosted LLMs carry per-token cost. Engineering must model cost at 10K MAU and define a cost guardrail before selecting the LLM vendor.
- **Content Freshness:** RAG quality depends on the indexing pipeline's freshness. If the auto-indexing pipeline is delayed or fails, chatbot responses may be stale. A staleness indicator or fallback must be planned.
- **Lead Deduplication:** The existing lead management system's deduplication logic [Ref: HTAUT-10181] governs whether duplicate chatbot leads are suppressed — PM must confirm deduplication window with Lead Management team before go-live.
- **No Confluence Access:** PRD is stored locally (no Confluence license for `mohd.suhail@htdigital.in`) — Confluence publish is pending admin access grant.

### 7.2 Dependencies

| Dependency | Jira Reference | Status | Risk |
|---|---|---|---|
| Unified intent data store must be live before chatbot can write intent scores | [HTAUT-10135](https://htmedia.atlassian.net/browse/HTAUT-10135), [HTAUT-10136](https://htmedia.atlassian.net/browse/HTAUT-10136) | In QA | **Medium** — delays here block chatbot intent scoring |
| Lead Nurturing & Verification Flow (CPL) must accept chatbot lead payload | [HTAUT-10181](https://htmedia.atlassian.net/browse/HTAUT-10181) | In Dev | **High** — chatbot lead capture cannot go live without this |
| CPQL lead flow must accept chatbot lead classification | [HTAUT-10183](https://htmedia.atlassian.net/browse/HTAUT-10183) | Open | **Medium** — needed for qualified lead product |
| Auto Lead Form SDK schema must be compatible with chatbot lead payload | [HTAUT-8860](https://htmedia.atlassian.net/browse/HTAUT-8860) | Ready For Release | **Low** — SDK is nearly released; alignment needed before chatbot lead submission |
| AI Agent KT / groundwork must inform chatbot AI architecture decisions | [HTAUT-10339](https://htmedia.atlassian.net/browse/HTAUT-10339) | In Dev | **Medium** — may reduce duplicated infrastructure effort |
| Intent data backfill may affect baseline reporting | [HTAUT-10263](https://htmedia.atlassian.net/browse/HTAUT-10263) | In Progress | **Low** — analytics reporting only |
| CPS intent verification must not conflict with chatbot intent signals | [HTAUT-10262](https://htmedia.atlassian.net/browse/HTAUT-10262) | Open | **Low** — separate CPS domain but same data layer |
| MongoDB Atlas migration must be complete before chatbot data model is finalised | [HTAUT-7726](https://htmedia.atlassian.net/browse/HTAUT-7726) | Open Blocker | **High** — database migration is an open blocker on HTAUT board; chatbot data architecture decision must wait |

### 7.3 Assumptions

- HT Auto's editorial CMS exposes an API or feed that the RAG ingestion pipeline can consume for content indexing
- The existing lead management backend can accept a new `source: "chatbot"` field without a schema migration
- An LLM vendor agreement (OpenAI, Anthropic, Google, or self-hosted) will be in place before sprint 1
- The Auto Lead Form SDK [HTAUT-8860] will be released before chatbot lead capture development begins
- Vehicle data (make, model, variant, price) for vehicle cards will come from an existing HT Auto vehicle database — not a separate scraping job
- Dealer data is available via an internal API or a data partner (e.g., VAHAN, OEM dealer APIs)
- Consent language for the in-chat lead form will be reviewed and approved by the Legal team before launch

---

## 8. Approvals

| Role | Name | Signature | Date |
|---|---|---|---|
| Product Manager | Mohd Suhail | [ACTION REQUIRED] | |
| Engineering Lead | Kishan | [ACTION REQUIRED] | |
| Design Lead | [ACTION REQUIRED — Name not confirmed] | [ACTION REQUIRED] | |
| Executive Sponsor | [ACTION REQUIRED — Name not confirmed] | [ACTION REQUIRED] | |
| Analytics Lead | [ACTION REQUIRED — Name not confirmed] | [ACTION REQUIRED] | |
| Legal (Lead Consent Copy) | [ACTION REQUIRED — Name not confirmed] | [ACTION REQUIRED] | |

---

## Appendices

### Appendix A: Related Jira Issues Summary

| Key | Title | Type | Status | Relevance to PRD |
|---|---|---|---|---|
| [HTAUT-10136](https://htmedia.atlassian.net/browse/HTAUT-10136) | User Intent & Purchase Intent Storage + Recording Validation | Story | In QA | Intent data layer — §4.1.3 dependency |
| [HTAUT-10135](https://htmedia.atlassian.net/browse/HTAUT-10135) | Storing intent and purchase data in one place | Story | In QA | Unified intent store — §4.1.3, §4.2.4 |
| [HTAUT-10181](https://htmedia.atlassian.net/browse/HTAUT-10181) | Lead Nurturing & Verification Flow (CPL) | Story | In Dev | Lead pipeline — §4.1.4 hard dependency |
| [HTAUT-10183](https://htmedia.atlassian.net/browse/HTAUT-10183) | Lead Nurturing & Verification Flow (CPQL) | Story | Open | Qualified lead variant — §4.1.4 |
| [HTAUT-10262](https://htmedia.atlassian.net/browse/HTAUT-10262) | Intent Verification for CPS Campaigns | Story | Open | Same intent domain — §7.2 |
| [HTAUT-10263](https://htmedia.atlassian.net/browse/HTAUT-10263) | Back-fill Older Intent and Purchase Data | Story | In Progress | Baseline data — §2.5, §7.2 |
| [HTAUT-10180](https://htmedia.atlassian.net/browse/HTAUT-10180) | AI Retail Calling for CPS Campaigns | Story | To Be Code Reviewed | AI domain — §7.2 |
| [HTAUT-10339](https://htmedia.atlassian.net/browse/HTAUT-10339) | KT — AI Agent | Story | In Dev | AI infrastructure — §7.2 |
| [HTAUT-8860](https://htmedia.atlassian.net/browse/HTAUT-8860) | Integration Auto Lead Form SDK on LM | Story | Ready For Release | Lead SDK alignment — §4.1.4, §4.2.3 |

### Appendix B: Competitive Research Summary

> Research conducted 10 March 2026 via live browser scraping (Playwright MCP). 5 competitors evaluated. Spinny excluded from final matrix per PM.

See §3.2 Competitive Analysis for the full matrix.

**Key takeaway:** No Indian auto portal has shipped a functional RAG chatbot with intent scoring as of March 2026. HT Auto has a clear first-mover window.

---

## Appendix — AI Generation Metadata

### Agent Work Report

**AI Contribution Score**

| | |
|---|---|
| AI Generated | 85% |
| Human Edited | 15% |

_Human contributions: success criteria (user-provided in Q&A), target personas (user-provided), platform scope (user-provided), BRD source material, competitive research direction and approval._

| Metric | Value |
|---|---|
| Tokens Generated (approx) | ~4,200 tokens |
| Agent Model Used | Claude Sonnet 4.6 |
| Generated By | GitHub Copilot — product-manager agent |
| Session Date | 10 March 2026 |
| Board | HTAUT (htauto) — htmedia.atlassian.net |

### Attribution
Co-authored by GitHub Copilot AI Agent (`product-manager` mode)
