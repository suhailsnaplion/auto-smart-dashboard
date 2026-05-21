const fs = require('fs');

const content = `# Product Requirements Document (PRD)

## Document Control

| Field | Value |
|---|---|
| Document ID | PRD-HTAUT-VOICE-AI-v1.0 |
| Version | 1.0 |
| Date | 22 April 2026 |
| Owner | Mohd Suhail (mohd.suhail@htdigital.in) |
| Approvers | Mohd Suhail |
| Status | Draft |

---

## 1. Introduction

### 1.1 Scope

This PRD defines the **Phase 1** requirements for the **Voice AI Companion ("Expert")** — a real-time voice-powered AI assistant embedded on \`auto.hindustantimes.com\` that lets users speak naturally to an AI expert about any car or bike, receive RAG-grounded answers via TTS, navigate automatically to relevant pages during the conversation, and submit qualified purchase leads — all within a single, persistent voice session.

**Phase 1 Scope (13 Pillars):**

| # | Pillar | Sub-items |
|---|---|---|
| 1 | Browser Calling Support | HT Auto web; Refreshing window POC |
| 2 | Human-Like Conversation | Human-like tone; Script enrichment |
| 3 | Authentic Answers | Structured RAG; Unstructured RAG; LLM fallback |
| 4 | Intent Classification | Single intent; Multi-intent fallback; Long-tail fallback |
| 5 | Lead Generation | Name/number/city/model; Source/medium/intent |
| 6 | Navigation to Specific Pages | Cross-page navigation POC; Bottom sheet fallback; Dynamic specs card |
| 7 | Efficient Calling | Multi-template pre-defined intents |
| 8 | Context Storing | Product-level (in-call); User-level (device) |
| 9 | Multi-Channel Communication | WhatsApp |
| 10 | Virtual Showroom Interlinking | CTA to Virtual Showroom |
| 11 | Legal Consent | Consent notice |
| 13 | Data Storage | Transcript, timestamps, drop-offs, call analytics |

**Explicitly Out of Scope (Phase 1):**
- RCS integration (Phase 2+)
- Human agent escalation / live handoff to a real person
- Native iOS/Android app
- Audio call recording (transcript only in Phase 1)
- Vehicle marketplace / inventory integration
- Regional language TTS beyond Hindi + English (Phase 2)

| Teams Involved | Impact on Platform | Impact on Sites |
|---|---|---|
| Product, Engineering, AI/ML, Data, Design | Web (Desktop + MWeb) | HT Auto |

---

### 1.2 Definitions and Acronyms

| Term | Definition |
|---|---|
| RAG | Retrieval-Augmented Generation — LLM response grounded in retrieved HT Auto content |
| STT | Speech-to-Text — browser Web Speech API; converts spoken audio to text |
| TTS | Text-to-Speech — SarvamAI; converts AI response text to spoken audio |
| LLM | Large Language Model — OpenAI GPT-4o for response generation and intent classification |
| Expert | Branded persona name of the Voice AI Companion |
| Intent | A classified user need derived from a spoken query (e.g., price_check, specs_query) |
| Single Intent | A query with one classifiable intent mapping to a specific HT Auto page |
| Multi-Intent | A query with two or more simultaneous intents; handled by LLM fallback |
| Long-Tail Query | A niche/edge-case query with no direct intent template match; LLM fallback |
| Intent Template | Pre-built structured response scaffold for a known intent; reduces LLM latency |
| URL Mapping | Lookup table: intent + vehicle entity maps to a specific HT Auto page URL |
| Bottom Sheet | Slide-up overlay from viewport bottom; shown when no URL mapping exists |
| Dynamic Specs Card | LLM-generated spec highlights displayed on-screen while TTS speaks about a vehicle |
| Barge-in | User interrupting ongoing TTS playback; AI stops within 500ms and listens |
| Product Context | Multi-turn conversational memory within a single active call session |
| User Context | Device-level persistent storage (localStorage) of user name for returning-user greeting |
| Virtual Showroom (VS) | Existing HT Auto interactive visual feature; accessed via voice modal CTA |
| Drop-off | A call session ending before 30 seconds (early abandonment indicator) |
| ASD | Average Session Duration — current baseline: 100 seconds |
| CPL | Cost-Per-Lead — existing HT Auto lead pipeline |

---

### 1.3 References

| Reference | Link | Relevance |
|---|---|---|
| PRD — Voice AI Support Agent v1.0 | [AF Space](https://htmedia.atlassian.net/wiki/spaces/AF/pages/1599602720) | Voice AI architecture patterns |
| Voice AI — Claude 7-Day Blueprint | [AF Space](https://htmedia.atlassian.net/wiki/spaces/AF/pages/1600159786) | Implementation blueprint |
| AskHT Search Process Overview | [EL Space](https://htmedia.atlassian.net/wiki/spaces/EL/pages/1572634625) | RAG pipeline architecture |
| PRD – HT Auto Interactive Battery Exploded View | [DPS Space](https://htmedia.atlassian.net/wiki/spaces/DPS/pages/1603895304) | Bottom sheet UI design pattern |
| Data Platform | [EL Space](https://htmedia.atlassian.net/wiki/spaces/EL/pages/1491697746) | Analytics data pipeline infrastructure |
| HTAUT-10135 | [Jira](https://htmedia.atlassian.net/browse/HTAUT-10135) | Unified intent + purchase data store |
| HTAUT-10136 | [Jira](https://htmedia.atlassian.net/browse/HTAUT-10136) | Intent recording and validation |
| HTAUT-10181 | [Jira](https://htmedia.atlassian.net/browse/HTAUT-10181) | CPL lead pipeline — voice leads integrate here |
| HTAUT-8860 | [Jira](https://htmedia.atlassian.net/browse/HTAUT-8860) | Auto Lead Form SDK — lead schema reference |
| HTAUT-10339 | [Jira](https://htmedia.atlassian.net/browse/HTAUT-10339) | AI Agent KT — architecture overlap check |

---

## 2. Product Overview

### 2.1 Product Vision

Make HT Auto the first Indian automotive media destination where users can **speak to an AI expert** and get instant, trusted answers about any car or bike — with the page navigating itself to show exactly what the user is asking about, while the AI captures their purchase intent as a qualified lead.

### 2.2 Product Objectives

- Enable users to receive expert-level vehicle guidance via voice — zero typing, zero manual navigation
- Increase Average Session Duration from **100 seconds** baseline to **≥180 seconds**
- Reduce Bounce Rate from **40%** to **≤30%**
- Double primary CTA CTR from **1.5%** to **≥3%**
- Generate qualified vehicle purchase leads via in-call capture into the CPL pipeline
- Build a fully HT-owned, end-to-end voice AI stack — from browser STT to analytics DB

### 2.3 Target Users / Personas

- **Active Buyer:** Actively evaluating a specific vehicle for purchase. Asks about price, variants, EMI, dealers, test drives. Highest purchase intent — primary lead capture target.
- **Auto Enthusiast:** Follows launches, comparisons, and reviews. Explores and compares models by voice. High content engagement value.
- **Casual Explorer:** Browsing auto news. Low immediate intent; voice discovery may surface relevant content and convert to a lead.

### 2.4 User Stories

- As an **Active Buyer**, I want to ask "On-road price of Tata Nexon in Delhi?" by voice so that I get an accurate answer while the price page opens in front of me.
- As an **Active Buyer**, I want to say "send to WhatsApp" so that I receive price and offer details on my phone for later reference.
- As an **Active Buyer**, I want to provide my name, number, and city during the call so that a dealer can contact me for a test drive.
- As an **Auto Enthusiast**, I want to ask "Compare Hyundai Creta and Honda Elevate" and have the AI walk me through differences while showing specs on screen.
- As a **Casual Explorer**, I want to ask "Best electric bikes under 1.5 lakh for city commuting?" and receive recommendations in a readable bottom sheet.
- As a **returning user**, I want the AI to greet me by name so that the experience feels personal.
- As any user, I want to see the Virtual Showroom for a model without ending my call so that I can explore it visually.

### 2.5 Key Success Metrics (Measurable)

| Metric | Current Baseline | Phase 1 Target (3 months post-launch) | Source |
|---|---|---|---|
| Voice-captured leads / month | No baseline — new channel | ≥500 leads/month (set after 4-week beta) | New |
| Average Session Duration | **100 seconds** | **≥180 seconds (+80%)** | Product analytics |
| Bounce Rate | **40%** | **≤30% (−25%)** | Product analytics |
| Primary CTA CTR | **1.5%** | **≥3.0% (+100%)** | Product analytics |
| Call completion rate (>30s) | No baseline | ≥60% of initiated calls | New |
| Average call duration | No baseline | ≥90 seconds | New |
| Lead capture rate on high-intent calls | No baseline | ≥30% of price/dealer/test-drive calls | New |

---

## 3. Market Analysis

### 3.1 Problem Statement

HT Auto users researching a vehicle purchase are forced to navigate multiple pages, scan long articles, and piece together answers across disconnected content. A user asking "Which petrol SUV under ₹15 lakh has the best mileage?" must manually open and read three or four pages. This friction directly causes a 40% bounce rate and a 100-second average session — far below the threshold needed to convert a visitor into a qualified lead.

User research confirmed the unmet need: users want **expert guidance**, not self-service search. Voice is the most natural interface — it mirrors how someone would ask a knowledgeable friend or showroom advisor. No Indian auto media portal has deployed a voice AI companion. The first-mover opportunity is uncontested.

### 3.2 Competitive Analysis

| Competitor | Current AI/Voice | Strengths | Weaknesses | HT Auto Differentiation |
|---|---|---|---|---|
| CarDekho | Text chatbot; no RAG; no voice | Large inventory, strong brand | No voice; no auto-navigation | HT Auto: RAG + voice + auto-navigation |
| CarWale | Structured filters; no conversational AI | Clean UX, specs DB | No natural language Q&A | HT Auto: Natural language voice Q&A |
| BikeWale | Content + filter; no AI | Good two-wheeler coverage | Entirely static | HT Auto: First voice AI for two-wheelers |
| Cars24 | Phone call CTA; no RAG | Strong transaction focus | No discovery/content layer | HT Auto: RAG over editorial = higher trust |
| HT Auto (today) | No chat; no voice | Editorial credibility; HT brand | No interactive engagement | Voice AI fills this exact gap |

**Key finding:** No Indian auto portal has RAG-powered voice AI with intent classification and auto-navigation. HT Auto has first-mover advantage in the category.

### 3.3 Market Opportunity

India's auto market is among the fastest-growing globally. A voice AI layer that converts HT Auto's existing high-intent traffic into qualified leads creates direct, measurable monetisation via CPL and CPS programs — while improving organic engagement metrics (ASD, bounce, CTR) that amplify advertising yield.

---

## 4. Product Requirements

### 4.1 Functional Requirements

---

#### 4.1.1 — Scope 1: Browser Calling Support

- **FR1.1:** A persistent floating **"Talk to Expert"** widget must be present on every page of \`auto.hindustantimes.com\` on desktop and MWeb.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Widget renders and is interactive within 2 seconds of any HT Auto page load
    - Widget is visible on all page types: home, article, category, PDP, price page, comparison, dealer page
    - Widget does not overlap primary navigation, hero CTAs, or ad slots on any page type
    - Clicking the widget opens the voice modal; clicking again during an active call toggles mute
    - Widget JS bundle loaded with \`defer\`; total size ≤100KB gzipped [Ref: HTAUT-9776]

- **FR1.2 (POC):** The voice call must not be interrupted when the browser navigates to a different HT Auto page — including both SPA client-side route changes and full page reloads.
  - Priority: **Must Have (SPA) / POC (hard refresh)**
  - Acceptance Criteria:
    - **SPA navigation:** Widget is mounted at global layout level; survives all client-side route changes without unmounting or losing call state; call audio continues uninterrupted
    - **Hard refresh POC:** On a full page reload triggered by navigation:
      - Active call state (call_id, session_id, conversation context) is saved to \`sessionStorage\` before navigation fires
      - On the new page load, system detects saved state, re-initialises the voice pipeline (STT + TTS), and resumes the session
      - "Reconnecting..." indicator shown in voice modal; target: ≤3 seconds to resume
      - POC scope only — edge cases (browser back, tab switch, cross-domain nav) are out of scope for Phase 1
    - Call state must never be lost during normal same-domain HT Auto navigations triggered by intent routing (FR6.1)

---

#### 4.1.2 — Scope 2: Human-Like Conversation

- **FR2.1:** The AI must speak with a warm, friendly, expert tone — not robotic or formal.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - LLM system prompt is engineered to produce a confident, helpful, conversational Indian auto expert persona named "Expert"
    - Responses use natural constructions: contractions, acknowledgements ("Great question!", "Sure, let me check that"), and natural Indian-English phrasing
    - AI never reads raw structured data verbatim (e.g., never says "Engine displacement colon 1498 cc"); it paraphrases naturally ("The City runs a 1.5-litre petrol engine")
    - AI uses user's name (if captured) in responses throughout the call: "So Rahul, the Nexon starts at..."
    - Tone quality validated in Phase 0: 50 sample queries rated by 3 internal reviewers; average score ≥4/5 required before beta

- **FR2.2:** The AI must use a library of **pre-enriched human-like conversation scripts** for common interaction patterns.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Script library covers: call greeting, barge-in acknowledgement, lead capture ask, WhatsApp send confirmation, call closing, and "I don't know" fallback
    - Scripts are stored as configurable templates — updatable without a code deploy
    - LLM adapts script templates naturally within conversation context — does not read them verbatim
    - Barge-in acknowledgement fires within 500ms of detecting user speech during TTS: AI stops and says a short acknowledgement ("Of course—", "Sure—", "Go ahead—") before processing new input

---

#### 4.1.3 — Scope 3: Authentic Answers (RAG Pipeline)

- **FR3.1:** All AI responses must be grounded in HT Auto content via a RAG pipeline.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - RAG pipeline retrieves from two corpora: (A) **Structured data** — vehicle prices, specs, variants, EMI, dealer info, offers; (B) **Unstructured data** — HT Auto articles, reviews, comparisons, launch stories, EV guides
    - Retrieval confidence threshold is enforced; responses below threshold fall back to LLM (FR3.3)
    - LLM is instructed to cite only retrieved content — never generate price, spec, or dealer data from training data alone
    - RAG content corpus is indexed on a scheduled basis [ACTION REQUIRED — define indexing cadence with engineering]
    - End-to-end latency (utterance end → TTS audio starts): **≤3 seconds** at P95

- **FR3.2:** RAG must cover both **structured and unstructured** HT Auto data sources.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Structured coverage: on-road prices by city, variant-level specs, EMI calculator outputs, current offers, test drive availability, dealer locations — for all models in HT Auto catalogue
    - Unstructured coverage: editorial articles, model reviews, comparisons, launch announcements, EV guides — indexed as chunked text in vector store
    - Both corpora queried in parallel; retrieved chunks merged and ranked before LLM generation
    - Minimum corpus at Phase 0: top 200 vehicle models + all articles published in last 12 months

- **FR3.3:** When RAG retrieval confidence is below threshold, the system **falls back to LLM directly**.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - LLM fallback triggered when: (a) no retrieved chunks meet the similarity threshold, or (b) intent is multi-intent or long-tail (FR4.2, FR4.3)
    - LLM fallback response accompanied by a disclaimer in the bottom sheet transcript: *"This answer is based on general knowledge, not live HT Auto data."*
    - LLM fallback never fabricates specific prices, dealer names, or offer amounts; it provides general guidance and directs user to HT Auto pages for live data
    - Fallback event logged: \`rag_fallback = true\`

---

#### 4.1.4 — Scope 4: Intent Classification

- **FR4.1:** The system must classify every utterance into a **single primary intent** and route accordingly.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Supported intent categories: \`price_check\`, \`specs_query\`, \`comparison\`, \`review_query\`, \`dealer_search\`, \`test_drive_request\`, \`emi_query\`, \`offers_query\`, \`ev_range_query\`, \`launch_news\`, \`recommendation_query\`
    - Classification completes within **500ms** of STT final transcript for single-intent queries
    - Classified intent + vehicle entity triggers: (a) URL mapping lookup, (b) intent template selection (FR7.1), (c) navigation event (FR6.1)
    - Classification accuracy target: ≥90% on a benchmark set of 100 labelled HT Auto queries (validated in Phase 0)

- **FR4.2:** Queries containing **two or more simultaneous intents** must be handled via LLM fallback.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Multi-intent detected when classifier identifies ≥2 intent signals in a single utterance
    - AI addresses all intents in a single synthesised LLM-generated response
    - Bottom sheet opens with the full combined response transcript
    - Navigation fires for the primary (highest-confidence) intent only
    - Event logged: \`multi_intent = true\`, \`intent_count\`

- **FR4.3:** **Long-tail and niche queries** with no intent template match fall back to LLM with bottom sheet display.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Long-tail triggered when: (a) intent classifier confidence < threshold, or (b) no URL mapping exists for the classified intent + entity pair
    - LLM generates best-effort response grounded in RAG where possible, plus fallback disclaimer
    - Response displayed in bottom sheet (FR6.2)
    - Event logged: \`long_tail = true\`

---

#### 4.1.5 — Scope 5: Lead Generation

- **FR5.1:** The AI must capture the user's **name, phone number, city, and vehicle model** conversationally during the call.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Lead capture triggered when primary intent is: \`price_check\`, \`dealer_search\`, \`test_drive_request\`, \`emi_query\`, or \`offers_query\` for a specific vehicle model
    - AI asks conversationally: *"Would you like me to arrange a callback from a dealer for the [Model]? I just need your name, number, and city."*
    - NLP extracts: \`name\` (string), \`phone\` (10-digit number), \`city\` (known Indian city), \`model\` (vehicle discussed in current call)
    - Phone validation: 10 numeric digits; AI re-prompts once if invalid
    - AI confirms before storing: *"Just confirming — you're [Name], reachable at [number], in [City], for the [Model]. Is that right?"*
    - Lead capture occurs at most once per call session
    - Valid leads written to HT Auto lead DB and piped into CPL pipeline [Ref: HTAUT-10181]
    - Lead schema compatible with Auto Lead Form SDK [Ref: HTAUT-8860]
    - Lead source field set to \`voice_companion\` on all records

- **FR5.2:** Every lead record must include **source, medium, and intent metadata** for campaign attribution.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - All lead records include the following attribution fields automatically:

    | Field | Value / Type | Description |
    |---|---|---|
    | \`lead_source\` | \`voice_companion\` | Fixed for all voice leads |
    | \`lead_medium\` | \`web\` | Channel |
    | \`lead_intent\` | Enum (price_check, dealer_search, etc.) | Intent that triggered capture |
    | \`lead_model\` | String (e.g., Tata Nexon) | Vehicle of interest |
    | \`call_id\` | UUID | Links lead to call analytics record |
    | \`page_url\` | String | HT Auto URL at time of capture |
    | \`captured_at\` | ISO 8601 timestamp | Lead storage timestamp |

---

#### 4.1.6 — Scope 6: Navigation to Specific Pages

- **FR6.1 (POC):** The system must navigate the browser to the relevant HT Auto page **while the call continues** when a single intent + vehicle entity is detected.
  - Priority: **Must Have (navigation logic) / POC (call persistence during nav)**
  - Acceptance Criteria:
    - Navigation fires within **1 second** of intent + entity classification — in parallel with TTS playback
    - Uses URL mapping lookup table: intent + entity → HT Auto URL [ACTION REQUIRED — confirm URL mapping API with engineering; Ref: HTAUT-10339]
    - Navigation uses client-side push state (no full page reload) for SPA; call widget persists without interruption
    - Full page reload cases handled per FR1.2 POC behaviour
    - Navigation fires at most once per utterance; new utterance triggers fresh classification and new navigation if applicable
    - Event logged: \`navigation_triggered = true\`, \`from_url\`, \`to_url\`, \`intent\`, \`entity\`, \`timestamp\`

- **FR6.2:** When no URL mapping exists, the system must open a **bottom sheet overlay** on the current page with the AI's response transcript.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Bottom sheet slides up from viewport bottom within 500ms of TTS audio starting
    - Content: AI response transcript (scrollable), detected vehicle model (if any), 2–3 contextually relevant HT Auto page links, "Share on WhatsApp" CTA
    - TTS audio plays simultaneously and independently of the bottom sheet
    - Bottom sheet does not block the voice widget
    - Closes on: swipe-down, close tap, or when user's next utterance is detected
    - Desktop variant: right-side drawer
    - Design follows established HT Auto bottom sheet pattern [Ref: HT Auto Interactive Battery Exploded View PRD]

- **FR6.3:** When the AI responds about a vehicle's **specs**, a **Dynamic Specs Card** must appear on-screen while TTS speaks.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Dynamic Specs Card triggered when classified intent is \`specs_query\` and a vehicle entity is identified
    - System navigates to the model's specs page (via FR6.1 URL mapping); Specs Card overlay appears on that page
    - Card contains: LLM-extracted key specs (Engine, Power, Torque, Mileage, Boot Space, Price range) presented in plain, readable language
    - Specs Card appears within 1 second of TTS audio starting
    - Specs Card is visually distinct from the page's standard spec table — surfaces only what the AI is talking about
    - Auto-dismisses when the call moves to the next topic; also dismissible via close tap / swipe
    - Does not block the voice widget or primary page CTAs

---

#### 4.1.7 — Scope 7: Efficient Calling

- **FR7.1:** The system must maintain a library of **pre-defined intent templates** for the most common intents to reduce LLM latency and ensure response consistency.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Templates defined for: \`price_check\`, \`specs_query\`, \`comparison\`, \`emi_query\`, \`offers_query\`, \`dealer_search\`, \`test_drive_request\`, \`ev_range_query\`
    - Each template is a structured scaffold with RAG-filled slots (e.g., price, city, variant); LLM fills slots rather than generating free-form
    - Template-based latency: ≤2 seconds end-to-end (vs. ≤3 seconds for free-form LLM fallback)
    - Templates stored in a configurable file/DB — updatable without code deploy [ACTION REQUIRED — define template management interface with engineering]
    - Template coverage: ≥80% of top 100 query patterns at Phase 0 launch (validated against HT Auto search logs)
    - Event logged per response: \`template_used = true/false\`, \`template_id\`

---

#### 4.1.8 — Scope 8: Context Storing

- **FR8.1:** The AI must maintain full **product-level (in-call) conversational context** across all turns within a single call session.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - AI correctly resolves pronouns and back-references across turns (e.g., "What about its mileage?" after a prior car was mentioned — AI knows which car)
    - Context window covers the complete current call session with no turn limit
    - AI can reference earlier topics: "You asked about the Nexon's price earlier — the on-road in Delhi is ₹X..."
    - Call context fully cleared at call end — no cross-session carry-over for product context
    - Context stored server-side during call; discarded after call end (not persisted to DB)

- **FR8.2:** The system must store and use **user-level context at device level** to personalise returning-user sessions.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - On first successful lead capture (name obtained), user's \`name\` is saved to browser \`localStorage\` keyed to the HT Auto domain
    - On subsequent call from same device + browser, AI greets by name: *"Welcome back, [Name]! What can I help you with today?"*
    - Stored device-level data: \`user_name\` (string), \`last_call_date\` (ISO date), \`last_model_discussed\` (optional — for personalised greeting: "Last time you were checking out the Nexon — still interested?")
    - \`localStorage\` data set with no expiry
    - No PII beyond name stored in localStorage — phone number and city are never written to device storage
    - Cross-device sync and in-product opt-out deferred to Phase 2

---

#### 4.1.9 — Scope 9: Multi-Channel Communication

- **FR9.1:** The system must trigger the existing HT Auto **WhatsApp integration** to send vehicle information when triggered by intent or explicit user request.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - WhatsApp send triggered when: (a) intent is \`price_check\`, \`offers_query\`, or \`specs_query\` for a specific model, OR (b) user explicitly says "send to WhatsApp" / "WhatsApp pe bhejo" / "send on WhatsApp"
    - On trigger, AI asks: *"I'll send this to your WhatsApp — what number should I use?"* — or re-uses the phone number from FR5.1 with confirmation
    - WhatsApp message payload: vehicle name, relevant data (price / specs / offers), and the relevant HT Auto page link
    - Calls the existing HT Auto WhatsApp integration API — no new WhatsApp channel built [ACTION REQUIRED — confirm API contract + payload schema with engineering]
    - RCS out of scope for Phase 1
    - Event logged: \`whatsapp_triggered = true\`, \`content_type\` (price / specs / offers / user_requested)

---

#### 4.1.10 — Scope 10: Virtual Showroom Interlinking

- **FR10.1:** When discussing a specific vehicle model, the voice modal must surface a **"View in Virtual Showroom" CTA** linking to that model's Virtual Showroom page.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - CTA appears in the voice modal whenever a specific vehicle model is identified in the current utterance or active context
    - CTA label: "View [Model] in Virtual Showroom"
    - Clicking the CTA opens the VS for that model in the same tab; call continues per FR1.2 POC behaviour
    - CTA not shown if Virtual Showroom is not available for the identified model [ACTION REQUIRED — confirm VS URL pattern and available model list with engineering]
    - CTA is secondary visual weight — does not compete with the primary voice interaction area
    - Event logged: \`virtual_showroom_cta_clicked = true\`, \`model\`

---

#### 4.1.11 — Scope 11: Legal Consent

- **FR11.1:** A legal consent notice must be displayed to the user at the start of every call session.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Consent notice displayed as static text in the voice modal footer — visible before the user starts speaking
    - Consent text (subject to Legal approval): *"By using Voice AI Expert and sharing your details, you consent to HT Media collecting and using your information to connect you with automotive dealers and partners. Your conversation transcript will be stored for service improvement."*
    - Consent notice is NOT read aloud — text-only display
    - Consent text is configurable — editable without a code deploy [ACTION REQUIRED — Legal team to approve final copy]
    - Consent is implicit on first speech input (no explicit checkbox) — Legal to confirm this is acceptable [ACTION REQUIRED — Legal sign-off required before Phase 1 launch]

---

#### 4.1.13 — Scope 13: Data Storage

- **FR13.1:** Every call session must generate a complete record in the HT Auto analytics data pipeline. All data is **HT-owned** — no third-party call platform is used.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - The following fields are captured and stored for every call:

    | Field | Type | Description |
    |---|---|---|
    | \`call_id\` | UUID | Unique call session identifier |
    | \`user_id\` | String | Logged-in user ID or anonymous session ID |
    | \`session_id\` | String | Browser session ID |
    | \`device_user_name\` | String | Name from localStorage (returning user), else null |
    | \`call_initiated_at\` | ISO 8601 Timestamp | When user clicked "Talk to Expert" |
    | \`call_ended_at\` | ISO 8601 Timestamp | When call ended |
    | \`duration_seconds\` | Integer | call_ended_at − call_initiated_at |
    | \`is_drop_off\` | Boolean | true if duration_seconds < 30 |
    | \`drop_off_turn\` | Integer | Conversation turn number at drop-off (null if not a drop-off) |
    | \`transcript\` | JSON Array | Full structured conversation: [{role, text, timestamp}] |
    | \`intent_sequence\` | JSON Array | Ordered list of all intents detected across all turns |
    | \`models_discussed\` | JSON Array | All vehicle models mentioned during the call |
    | \`navigation_events\` | JSON Array | {from_url, to_url, intent, entity, timestamp} per event |
    | \`bottom_sheet_triggered\` | Boolean | Whether bottom sheet was shown |
    | \`dynamic_specs_card_triggered\` | Boolean | Whether Dynamic Specs Card was shown |
    | \`lead_captured\` | Boolean | Whether a lead was stored |
    | \`lead_data\` | JSON Object | {name, phone, city, model} — null if not captured |
    | \`whatsapp_triggered\` | Boolean | Whether WhatsApp send was triggered |
    | \`whatsapp_content_type\` | String | price / specs / offers / user_requested |
    | \`template_used_count\` | Integer | Number of turns where an intent template was used |
    | \`rag_fallback_count\` | Integer | Number of turns where RAG fallback occurred |
    | \`multi_intent_count\` | Integer | Number of multi-intent turns |
    | \`long_tail_count\` | Integer | Number of long-tail turns |
    | \`interruption_count\` | Integer | Number of barge-in events |
    | \`virtual_showroom_cta_clicked\` | Boolean | Whether VS CTA was clicked |
    | \`call_end_reason\` | Enum | user_ended / timeout / error / system_ended |
    | \`device_type\` | Enum | desktop / mobile |
    | \`browser\` | String | Browser name and version |
    | \`page_url_at_start\` | String | HT Auto page URL where call was initiated |

    - All fields written at call end; call record written within **5 seconds** of call_ended_at
    - No audio file stored — transcript + metadata only
    - Data pipeline is fully HT-owned end-to-end [Ref: Data Platform, EL Space]

- **FR13.2:** The system must track and surface **drop-off analysis** for product improvement.
  - Priority: **Must Have**
  - Acceptance Criteria:
    - Drop-off defined as call ending before 30 seconds
    - \`is_drop_off = true\` and \`drop_off_turn\` recorded for every drop-off session
    - Drop-off sessions are filterable in the analytics dashboard
    - Drop-off rate reported weekly in product review

---

### 4.2 Non-Functional Requirements

#### 4.2.1 Performance

- **NFR1:** End-to-end response latency (utterance end → TTS audio): **≤3 seconds P95** (LLM fallback); **≤2 seconds** (template-based)
- **NFR2:** Intent classification: **≤500ms** from STT final transcript
- **NFR3:** Auto-navigation (intent classified → URL push): **≤1 second**
- **NFR4:** SarvamAI TTS first audio byte: **≤1 second** after LLM response available
- **NFR5:** Dynamic Specs Card appearance: **≤1 second** after TTS starts
- **NFR6:** Bottom sheet slide-up: **≤500ms** after TTS starts
- **NFR7:** Call record written to DB: **≤5 seconds** after call_ended_at
- **NFR8:** Hard refresh call resume (POC): **≤3 seconds** to re-establish pipeline

#### 4.2.2 Usability

- **NFR9:** Voice modal operable one-handed on mobile — primary controls in bottom 60% of viewport
- **NFR10:** Barge-in acknowledged within **500ms** — user must feel heard immediately
- **NFR11:** Animated voice activity indicator clearly distinguishes: Listening / AI Speaking / Processing
- **NFR12:** Widget must not obstruct primary CTAs, ad slots, or navigation on any HT Auto page type

#### 4.2.3 Compatibility

- **NFR13:** STT (Web Speech API): Chrome desktop, Chrome Android, Safari iOS 14.5+; graceful unsupported-browser message on Firefox
- **NFR14:** TTS (SarvamAI): streaming audio works on all modern browsers without plugins
- **NFR15:** Widget JS bundle: ≤100KB gzipped; loaded with \`defer\` [Ref: HTAUT-9776 Core Web Vitals]
- **NFR16:** Bottom sheet and Dynamic Specs Card comply with HT Auto mobile web design standards

#### 4.2.4 Analytics Events

| Event Name | Trigger | Key Properties |
|---|---|---|
| \`voice_widget_opened\` | Widget clicked | page_url, device_type |
| \`voice_call_started\` | STT active | call_id, returning_user |
| \`voice_utterance_sent\` | Each STT final submitted | call_id, turn_number, intent, entity, template_used, rag_fallback |
| \`voice_navigation_triggered\` | Auto-nav fires | call_id, from_url, to_url, intent, entity |
| \`voice_bottom_sheet_shown\` | Bottom sheet opens | call_id, trigger_reason |
| \`voice_specs_card_shown\` | Dynamic Specs Card shown | call_id, model, spec_fields_shown |
| \`voice_lead_captured\` | Lead stored | call_id, intent_at_capture, model |
| \`voice_whatsapp_triggered\` | WhatsApp send | call_id, content_type |
| \`voice_vs_cta_clicked\` | Virtual Showroom CTA tapped | call_id, model |
| \`voice_barge_in\` | User interrupts TTS | call_id, turn_number |
| \`voice_call_ended\` | Call ends | call_id, duration_seconds, lead_captured, is_drop_off, call_end_reason |
| \`voice_permission_denied\` | Mic access denied | page_url, device_type |

---

## 5. User Experience

### 5.1 User Flows

**Flow 1 — Active Buyer: Price Query + Navigation + Lead + WhatsApp (Returning User)**

\`\`\`
1. Returning user opens HT Auto (same device as prior visit)
2. Taps "Talk to Expert" floating widget
3. Voice modal opens
   → Consent notice visible in modal footer
   → AI greets: "Welcome back, Rahul! What can I help you with today?"
4. User: "On-road price of Tata Nexon in Delhi?"
5. Live captions appear in modal as user speaks
6. STT submits on silence
   → Intent: price_check | Entity: Tata Nexon | City: Delhi
   → Intent Template FR7.1 selected
7. PARALLEL:
   → Auto-navigation pushes /tata-nexon/price-in-india
   → SarvamAI TTS: "Rahul, the Tata Nexon's on-road price in Delhi starts
      from around ₹9.5 lakhs for the XE and goes up to ₹16.2 lakhs for
      the Creative+ S. Want me to send these to WhatsApp?"
8. User (barge-in): "Yes send on WhatsApp"
   → AI stops within 500ms → "Sure — sending now."
   → WhatsApp trigger fires
9. AI: "Would you like a dealer in Delhi to call you for a test drive?"
10. User: "Yes please"
    → Lead capture: name = Rahul (from localStorage), phone from WhatsApp step
    → AI: "Just need your city." → User: "Delhi"
    → Lead stored → CPL pipeline (source: voice_companion)
11. User ends call → call record written (≤5s)
\`\`\`

**Flow 2 — Specs Query: Dynamic Specs Card**

\`\`\`
1. User: "What are the specs of the Honda City?"
   → Intent: specs_query | Entity: Honda City
2. Auto-nav → /honda-city/specifications
3. Dynamic Specs Card appears on page simultaneously:
   ┌──────────────────────────────────┐
   │ Honda City — Key Specs           │
   │ Engine: 1.5L iVTEC (121 bhp)     │
   │ Mileage: 17.8 km/l               │
   │ Boot: 506 litres                 │
   │ Price from: ₹11.6 lakhs          │
   └──────────────────────────────────┘
4. SarvamAI TTS reads the same highlights naturally as user reads the card
\`\`\`

**Flow 3 — Long-Tail Query: Bottom Sheet Fallback**

\`\`\`
1. User: "Which petrol bike under 1.5 lakh is best for Delhi highways?"
   → Multi-attribute recommendation; no single URL mapping
   → LLM fallback triggered; RAG retrieves relevant review articles
2. SarvamAI TTS plays AI's verbal response
3. Bottom sheet slides up simultaneously:
   - Full AI response transcript (scrollable)
   - 3 HT Auto article links (RAG-recommended)
   - "Share on WhatsApp" CTA
4. User scrolls transcript while AI is still speaking
5. Bottom sheet dismisses when user starts next utterance
\`\`\`

**Flow 4 — Virtual Showroom Handoff**

\`\`\`
1. User is asking about the Hyundai Creta during an active call
2. Voice modal shows: [View Hyundai Creta in Virtual Showroom] CTA
3. User taps CTA → VS page opens; call continues per FR1.2 POC
\`\`\`

### 5.2 Wireframes / Mockups

[TBD — Awaiting Design]

Required screens from Design:
- "Talk to Expert" widget: desktop (bottom-right) + MWeb (bottom-centre)
- Voice modal: idle / listening / AI speaking / processing / muted states
- Voice modal layout: live captions, language selector, mute, end call, consent footer, VS CTA
- Bottom sheet: MWeb full-width slide-up + desktop right-drawer
- Dynamic Specs Card: overlay on specs page while TTS plays
- Returning-user greeting state
- Barge-in animation (waveform stops; listening indicator activates)

### 5.3 Design Requirements

- Widget and modal follow HT Auto visual language — brand colours, typography, spacing
- Animated waveform / pulse indicator clearly distinguishes: Listening / AI Speaking / Processing
- Bottom sheet matches established HT Auto mobile bottom sheet pattern [Ref: HT Auto Interactive Battery Exploded View PRD]
- Dynamic Specs Card: visually distinct card/pill style — not a duplicate of the page spec table
- Voice modal: maximum 65% of screen height on MWeb; slides up from bottom
- Widget label A/B test in Phase 1 beta: "Talk to Expert" vs. "Ask Expert"

---

## 6. Go-to-Market Strategy

### 6.1 Launch Plan

**Phase 0 — Internal Testing (Weeks 1–4)**
- Deploy to staging for HT Auto product, editorial, and engineering teams
- Validate RAG quality on top 100 HT Auto query patterns; target ≥90% acceptable response quality
- Validate intent template coverage: ≥80% of top 100 queries hit a template
- Validate SarvamAI TTS quality for Hindi and English
- Validate Dynamic Specs Card on top 20 models
- Validate call persistence POC (FR1.2) for SPA navigation
- Load test: 50 concurrent voice sessions; verify all latency NFRs

**Phase 1 Beta (Weeks 5–8)**
- Rollout to 5–10% of HT Auto web traffic
- Monitor weekly: ASD, bounce rate, lead capture rate, drop-off rate, call completion rate
- A/B test widget label and placement
- Log missed queries (no template, no URL mapping) → feed into template and URL mapping expansion
- Fix all P0/P1 issues from beta feedback

**Phase 2 Full Launch (Weeks 9–12)**
- Rollout to 100% of HT Auto web traffic
- WhatsApp integration live for all users
- Call analytics dashboard live for product and business review
- Editorial announcement: "First voice AI auto expert in India"
- Dealer partner briefing on new voice-sourced lead format

**Phase 3 Optimisation (Month 4+)**
- Template library expansion from beta miss-log
- Regional language TTS (Tamil, Telugu, Kannada, Malayalam)
- RCS integration evaluation
- HT Auto app (iOS/Android) evaluation

---

## 7. Constraints and Dependencies

### 7.1 Constraints

- **Firefox STT Gap:** Web Speech API unsupported on Firefox (~12–15% of traffic). Mitigation: graceful unsupported-browser message. No server-side STT fallback in Phase 1.
- **SarvamAI API Availability:** TTS quality and uptime depends on SarvamAI's external API. SLA confirmation and fallback TTS provider required before launch. [ACTION REQUIRED]
- **Call Persistence POC Scope:** Hard-refresh call persistence (FR1.2) is explicitly POC. Edge cases (browser back, tab switch, cross-domain nav) are not guaranteed in Phase 1.
- **RAG Content Freshness:** Stale prices or specs in the vector store produce wrong answers. Indexing cadence must be defined and monitored. [ACTION REQUIRED]
- **OpenAI API Cost at Scale:** High concurrent volume will drive embedding + completion costs. Budget cap required before Phase 2 full rollout. [ACTION REQUIRED]
- **Core Web Vitals Impact:** Widget JS bundle must not degrade HT Auto LCP/CLS/FID — flagged in HTAUT-9776. ≤100KB gzipped + deferred load is a hard constraint. [Ref: HTAUT-9776]
- **MongoDB Atlas Migration:** If HTAUT-7726 is in-flight during development, call analytics schema must target post-migration DB architecture. [Ref: HTAUT-7726]
- **Device localStorage Limits:** User context (FR8.2) in localStorage is subject to user clearing — no guarantee of cross-device or cross-browser persistence.

### 7.2 Dependencies

| Dependency | Type | Status | Notes |
|---|---|---|---|
| SarvamAI TTS API | External (paid) | TBD | API key, quota, SLA needed [ACTION REQUIRED] |
| OpenAI API (GPT-4o + Embeddings) | External (paid) | TBD | API key + cost budget [ACTION REQUIRED] |
| Browser Web Speech API | Browser-native | Available (Chrome/Safari) | Firefox gap known |
| HT Auto Intent URL Mapping System | Internal | In Dev | Must expose API for intent → URL routing [Ref: HTAUT-10339; ACTION REQUIRED] |
| Existing WhatsApp Integration | Internal | Existing | Must expose trigger API [ACTION REQUIRED — API contract] |
| Virtual Showroom URL Pattern | Internal | Existing | Must confirm model-level VS URL pattern [ACTION REQUIRED] |
| HT Auto Content Pipeline (RAG corpus) | Internal | Existing | Scheduled indexing into vector store needed |
| HTAUT-10135 (Intent Data Store) | Internal | In QA | Voice intents written here |
| HTAUT-10136 (Intent Recording) | Internal | In QA | Validation for voice-sourced intents |
| HTAUT-10181 (CPL Lead Pipeline) | Internal | In Dev | Voice leads must enter this pipeline |
| HTAUT-8860 (Auto Lead Form SDK) | Internal | Ready For Release | Voice lead schema must be compatible |
| Legal Team — Consent Copy | Internal | TBD | FR11.1 consent text must be approved [ACTION REQUIRED] |
| HT Auto Intent Template Library | Internal | New (to build) | FR7.1 — template management interface needed |
| Data Platform (EL) | Internal | Existing | Call analytics storage [Ref: EL Space] |

### 7.3 Assumptions

- SarvamAI TTS delivers production-ready quality for Hindi and English at Phase 1 launch
- The existing HT Auto intent URL mapping system covers ≥80% of top 100 query patterns at Phase 0 validation
- Existing WhatsApp integration is triggerable via internal API with minimal additional effort
- Browser Web Speech API provides sufficient STT accuracy for Hindi and English without fine-tuning
- OpenAI GPT-4o generates hallucination-resistant vehicle responses within well-constructed RAG prompts
- Voice-captured leads are structurally compatible with the existing CPL lead pipeline
- The voice widget can be embedded as a persistent global component without a full frontend architecture rewrite
- Device-level localStorage persistence is an acceptable user-context solution for Phase 1

---

## 8. Approvals

| Role | Name | Signature | Date |
|---|---|---|---|
| Product Manager | Mohd Suhail | [ACTION REQUIRED] | |
| Engineering Lead | Kishan | [ACTION REQUIRED] | |
| Design Lead | [ACTION REQUIRED] | [ACTION REQUIRED] | |
| Executive Sponsor | [ACTION REQUIRED] | [ACTION REQUIRED] | |
| Legal | [ACTION REQUIRED] | [ACTION REQUIRED] | |

---

## Appendices

### Appendix A: Phase 1 Scope Summary

| # | Pillar | Phase 1 Coverage |
|---|---|---|
| 1 | Browser Calling Support | Full (HT Auto web) + POC (refreshing window) |
| 2 | Human-Like Conversation | Full |
| 3 | Authentic Answers (RAG) | Full — structured + unstructured + LLM fallback |
| 4 | Intent Classification | Full — single intent + multi-intent + long-tail |
| 5 | Lead Generation | Full — name/number/city/model + attribution |
| 6 | Navigation | Full — URL mapping + bottom sheet + Dynamic Specs Card |
| 7 | Efficient Calling | Full — intent template library |
| 8 | Context Storing | Full — product (in-call) + user (device localStorage) |
| 9 | Multi-Channel | Full — WhatsApp (RCS deferred to Phase 2) |
| 10 | Virtual Showroom | CTA only |
| 11 | Legal Consent | Full (pending Legal sign-off) |
| 13 | Data Storage | Full — transcript + metadata + drop-off (no audio recording) |

### Appendix B: Intent Template Schema

Each template follows this structure:

\`\`\`json
{
  "template_id": "price_check_v1",
  "intent": "price_check",
  "script": "The on-road price of {model} in {city} starts from approximately {base_price} for the {base_variant} and goes up to {top_price} for the {top_variant}. Want me to send these details to WhatsApp?",
  "rag_slots": ["model", "city", "base_price", "base_variant", "top_price", "top_variant"],
  "navigation_target": "/{model_slug}/price-in-india",
  "lead_trigger": true,
  "whatsapp_trigger": true
}
\`\`\`

### Appendix C: System Architecture Overview

\`\`\`
┌──────────────────────────────────────────────────────────────────────┐
│                    auto.hindustantimes.com                            │
│                                                                      │
│  ┌────────────────────┐   ┌─────────────────────────────────────┐   │
│  │  "Talk to Expert"  │   │           Voice Modal                │   │
│  │  Floating Widget   │──▶│  captions · language · mute · VS    │   │
│  └────────────────────┘   └──────────────┬──────────────────────┘   │
│       [sessionStorage]                   │                           │
│       call persistence POC               │                           │
└─────────────────────────────────────────┼──────────────────────────┘
                                           │
                         Browser Web Speech API (STT)
                                           │
                              ┌────────────▼──────────────┐
                              │      Voice AI Backend      │
                              │                            │
                              │  Intent Classifier ──────────▶ Intent Template Library (FR7.1)
                              │  + Entity Extractor        │
                              └────────┬──────────┬────────┘
                                       │          │
                      ┌────────────────▼──┐  ┌────▼──────────────────────┐
                      │ URL Mapping Lookup│  │   RAG Query Engine        │
                      │  (HTAUT-10339)    │  │   Structured DB (prices,  │
                      └────────┬──────────┘  │   specs, variants, EMI)   │
                               │             │   + Vector DB (articles,  │
                               ▼             │   reviews, comparisons)   │
                      Browser Navigation    │   + OpenAI GPT-4o LLM     │
                      (push state OR        └──────────┬────────────────┘
                       sessionStorage POC)             │
                                                  SarvamAI TTS
                      ┌───────────────────┐    (streaming audio)
                      │ Dynamic Specs Card│◀────────────┤
                      │ (on specs page)   │             │
                      └───────────────────┘             ▼
                      ┌───────────────────┐     Voice Modal Audio
                      │  Bottom Sheet     │◀─── (multi-intent / long-tail /
                      │  (fallback)       │      no URL mapping)
                      └───────────────────┘

                      ┌────────────────────────────────────────────┐
                      │             Post-Call Pipeline              │
                      │  Call Record Writer ──▶ Analytics DB       │
                      │  Lead Extractor ──────▶ CPL Pipeline       │
                      │  WhatsApp Trigger ────▶ Existing WA API    │
                      │  Intent Writer ───────▶ HTAUT-10135/10136  │
                      └────────────────────────────────────────────┘

                      ┌────────────────────────────────────────────┐
                      │         Device Storage (Browser)           │
                      │  localStorage: user_name, last_call_date,  │
                      │  last_model_discussed  (FR8.2)             │
                      └────────────────────────────────────────────┘
\`\`\`

### Appendix D: AI Generation Metadata

**Agent Work Report**

| | |
|---|---|
| AI Generated | ~82% |
| Human Edited | ~18% |

| Metric | Value |
|---|---|
| Tokens Generated (approx) | ~8,800 tokens |
| Agent Model Used | Claude Sonnet 4.6 (GitHub Copilot) |
| Generated By | Copilot AI Agent — product-manager mode |
| Session Date | 22 April 2026 |
| Board | HTAUT — HT Auto |

**Attribution:** Co-authored by Copilot AI Agent (product-manager)

---

*End of Document — PRD-HTAUT-VOICE-AI-v1.0*
`;

fs.writeFileSync('PRD-HTAUT-VOICE-AI-COMPANION-v1.0.md', content);
console.log('PRD written: ' + content.split('\\n').length + ' lines');
