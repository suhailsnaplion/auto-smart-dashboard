# Campaign Management Platform — Research Summary & Gap Analysis
**Date:** 24 March 2026  
**Scope:** Modules 1, 2, 4, 5 — Campaign Config, Automation & Activation, Data/CDP/DMP, Reporting & Analytics  
**Prepared for:** Internal Product Team

---

## 1. Executive Summary

The Campaign Management Platform (CMP) is being built to internalize ad delivery capabilities currently outsourced to third-party networks, thereby recovering margins, building a defensible product moat, and creating a client-facing platform that can be a competitive differentiator.

The existing system has solid foundations in CPL/CPQL/CPS processing and vertical-specific pipelines (Auto, Education, Real Estate). However, compared to industry-standard adtech platforms, it lacks a creative management layer, structured reporting, automated activation workflows, and a scalable CDP/DMP layer. This research identifies those gaps precisely and classifies them by priority.

---

## 2. Platform Landscape — Key Capabilities

### 2.1 Google Ads
- **Campaign → Ad Group → Ad** hierarchy with independent bidding per ad group
- **9 campaign objectives**: Sales, Leads, Traffic, Consideration, Awareness, App, Local, Smart, Performance Max
- **Budget pacing**: Standard (even distribution) with automated overspend protection (up to 2× daily)
- **Automated bidding**: Target CPA, Target ROAS, Maximize Conversions — ML-driven, no manual CPL management
- **Audience targeting layers**: Demographics (age/gender/parental), In-Market (active buyers), Affinity (interest-based), Life Events, Customer Match (CRM list upload), Similar Audiences (lookalike)
- **Conversion tracking**: Tag-based pixel + server-side Conversions API (privacy-safe)
- **Attribution models**: Last Click, First Click, Linear, Time Decay, Position-Based, Data-Driven (ML)
- **A/B testing**: Campaign Experiments — split traffic between control and experiment variants
- **Quality Score**: 1–10 per ad based on relevance, expected CTR, landing page experience
- **Frequency capping**: Impression cap per user per day/week at campaign or ad group level
- **Ad scheduling (day-parting)**: Run ads only during specific hours/days
- **Diagnostic reporting**: Impression share, lost IS (budget/rank), auction insights

### 2.2 Meta Ads Manager
- **Campaign → Ad Set → Ad** hierarchy; budget can sit at campaign (CBO) or ad set level
- **6 objectives**: Awareness, Traffic, Engagement, Leads, App Promotion, Sales
- **Lead Generation Ads**: Native in-app lead forms — auto-fill user data, no landing page required, leads delivered via real-time webhook (Lead Ads API / CRM integration)
- **Conversions API (CAPI)**: Server-to-server event reporting — privacy-safe replacement for pixel, higher match rate
- **Custom Audiences**: Customer list (email/phone hash), Website visitors (pixel), App activity, Video viewers, Lead form engagers
- **Lookalike Audiences**: Seed size matters (1K–50K optimal); similarity range 1–10% (1% = closest match)
- **Catalogue ads**: Dynamic Product Ads — auto-serve relevant products to users based on behavior
- **Budget Optimization**: Campaign Budget Optimization (CBO) auto-allocates to best-performing ad sets
- **Ad placement**: Automatic (Advantage+) or manual (Feed, Reels, Stories, Audience Network, Messenger)
- **Attribution window**: 1-day click, 7-day click, 1-day view (configurable per campaign)
- **Advantage+ Campaigns**: AI-automated — minimal human configuration, Meta handles targeting + bidding

### 2.3 DV360 (Display & Video 360)
- **Insertion Order → Line Item → Creative** — programmatic DSP structure
- **RTB integration**: Bid on inventory from Google Display Network, YouTube, 50+ third-party exchanges
- **Audience management**: First-party lists, Google Audiences (affinity, in-market), third-party DMP data
- **Frequency management**: Cross-channel impression frequency capping (rare in non-DSP platforms)
- **Viewability bidding**: Only pay for impressions above X% viewability threshold (Active View metric)
- **Brand safety**: Content exclusion lists, sensitive category blocks, verified publisher lists
- **Attribution**: Floodlight conversion tracking + data-driven (last-click weighted by contribution)
- **Goal-based bidding**: Set CPA/CPC goal → system auto-adjusts bids across exchanges
- **Cross-channel reporting**: Unified reach, frequency, and conversion reporting across display, video, audio

### 2.4 HubSpot Marketing Hub
- **CRM-native**: Every lead, click, form submission attached to a Contact record — full lifecycle tracking
- **Multi-touch attribution**: First Touch, Last Touch, Linear, Time Decay, U-Shaped, Full Path, Custom — all available
- **Campaign-level ROI**: Revenue attributed back to every marketing campaign via deal tracking
- **A/B testing**: Email subject lines, CTA buttons, landing page variants — statistical significance shown
- **Workflow automation**: Event-driven (form submitted → assign to rep → send nurture email → wait 3 days → send follow-up)
- **Smart content**: Personalize landing pages by persona, lifecycle stage, device type
- **Lead scoring**: Points-based contact scoring (demographic + behavioral signals)
- **Deal pipeline integration**: Leads flow from marketing → CRM deal stage → revenue reporting
- **Report builder**: Custom dashboards, cohort reports, funnel reports, attribution reports

### 2.5 Salesforce Marketing Cloud
- **Journey Builder**: Visual drag-and-drop multi-channel journey orchestration (email → SMS → push → wait → decision split)
- **Einstein AI**: Predictive scoring — engagement likelihood, send time optimization, content recommendations
- **CDP (SFDC CDP)**: Unified profiles with real-time segmentation and identity resolution across touchpoints
- **Audience Studio (DMP)**: Third-party data onboarding, lookalike modeling, segment publishing to ad networks
- **Interaction Studio**: Real-time decisioning for web/app personalization — next best action/offer
- **Data Studio**: First-party data marketplace — share/license first-party audience data
- **Datorama (Marketing Intelligence)**: Cross-channel marketing analytics, spend attribution, revenue analysis

### 2.6 MoEngage
- **Mobile-first engagement platform** — push, in-app, email, SMS, WhatsApp, web push, content cards
- **Behavioral segmentation**: RFM (Recency, Frequency, Monetary), funnel-based, cohort-based
- **Sherpa AI**: Predictive segments (likely to convert, likely to churn), send time optimization (STO)
- **Flows**: Event-triggered multi-channel journeys — e.g., user abandons cart → 30min later → push + email
- **A/B and multivariate testing**: Full campaign split testing with confidence interval reporting
- **Frequency capping**: Per user per channel per day/week — prevents message fatigue
- **Personalization**: Liquid templating for dynamic content (name, product, price in messages)
- **Real-time analytics**: Campaign performance, funnel visualization, cohort retention, revenue per segment
- **Smart Triggers**: ML-optimized send timing per individual user

### 2.7 CleverTap
- **Behavioral segmentation at scale**: Live Segments (real-time, update as user acts), RFM segments, past behavior segments
- **Clever.AI**: Predictive segments — Intent Score (likelihood to perform action), Churn Prediction, Next Best Action
- **Journeys**: Visual orchestration up to 20 steps, multi-channel (push, email, WhatsApp, SMS, in-app, web banner)
- **A/B testing**: Statistical significance reporting, multi-armed bandit testing (auto-optimize to winner)
- **Frequency capping + DND**: Per channel, per day — respects hard DND hours
- **Funnel analysis**: Define custom funnels, see conversion rates, time-to-convert at each step
- **Cohort retention**: See what percentage of a cohort returns and converts N days after first event
- **Revenue analytics dashboard**: ARPU, LTV per segment, revenue by campaign, per-product metrics
- **Data APIs**: Full bidirectional REST APIs for audience import/export, event ingestion, campaign management

---

## 3. Gap Analysis — Your Platform vs. Industry Standard

| Capability Area | Your Platform (Today) | Industry Standard | Gap Level |
|---|---|---|---|
| **Campaign hierarchy** | Campaign → Creative (flat) | Campaign → Ad Group → Ad (3-level) | Medium |
| **Creative management** | ❌ Not supported | Asset library, preview, approval, versioning | 🔴 HIGH |
| **Creative formats** | ❌ None | Image, HTML5, Video, Native, Dynamic | 🔴 HIGH |
| **Campaign types** | 4 fully supported, 3 conceptual | 6–9 objectives across all platforms | High |
| **Multi-objective campaigns** | ❌ Not supported | Supported (CBO, mixed objectives) | High |
| **Budget pacing** | Basic daily target | Auto-pacing, overspend protection, velocity alerts | Medium |
| **Budget hierarchy** | Target + daily cap | Budget + daily cap + lifetime + CBO | Medium |
| **Geo targeting granularity** | City level | Country → State → City → PIN → Radius | Medium |
| **Demographic targeting** | ❌ Not supported | Age, gender, parental, household income | 🔴 HIGH |
| **Behavioral targeting** | ❌ Not supported | Interests, in-market segments, affinity | 🔴 HIGH |
| **Lookalike audiences** | ❌ Not implemented | Standard (Meta), Similar Audiences (Google) | High |
| **A/B testing** | ❌ Not supported | Standard on all major platforms | High |
| **Frequency capping** | ❌ Not supported | Standard | Medium |
| **Ad scheduling (day-parting)** | ❌ Not supported | Standard | Low |
| **Quality / relevance scoring** | ❌ Not supported | Quality Score (Google), Relevance Score (Meta) | Low |
| **ECHO integration** | Manual, no API | Full API-driven campaign push + delivery metrics | 🔴 HIGH |
| **Meta Lead Ads API** | Inbound only | Full bidirectional (inbound leads + outbound audiences) | Medium |
| **WhatsApp activation** | Auto only, manual | All verticals, automated, templated | Medium |
| **AI Calling activation** | Auto only, manual | Structured workflow, disposition tracking | Medium |
| **DSP integration** | ❌ None | DV360, The Trade Desk, Xandr | Low (future) |
| **Vendor activation workflow** | Email-only, manual | Structured portal, API-based | 🔴 HIGH |
| **Attribution models** | Last-click (default) | Multi-touch, data-driven, first-touch | Medium |
| **Postback coverage** | 3 verticals | All verticals, all campaign types | Medium |
| **Client reporting** | Manual Excel | Automated portal, scheduled exports, API | 🔴 HIGH |
| **Real-time dashboards** | ❌ Not available | Standard (MoEngage, CleverTap, HubSpot) | 🔴 HIGH |
| **Funnel analytics** | ❌ Not available | Standard (all platforms above) | High |
| **Cohort analysis** | ❌ Not available | Standard | Medium |
| **Revenue/margin tracking** | Basic | Campaign-level ROI, margin vs. 3P cost | High |
| **Vendor performance reporting** | ❌ Manual only | Conversion rate, quality score, portal | High |
| **Custom report builder** | ❌ Not available | Standard (HubSpot, Datorama) | Medium |
| **User identity graph** | Auto + e-commerce only | Cross-vertical, cross-device | High |
| **Predictive scoring** | Conceptual | Production ML (propensity, churn, LTV) | High |
| **CDP segmentation** | E-commerce only (WIP) | All verticals, real-time | High |
| **Cross-device tracking** | ❌ Not implemented | Standard in mature CDPs | High |

---

## 4. Feature Classification

### 4.1 Must-Have — MVP (Phase 1)

**Module 1 — Campaign Configuration**
- [ ] Full campaign type support: CPL, CPQL, CPS, Sponsored Slot, BTF, Article-based, Landing Page
- [ ] Creative upload and management (Image: JPG/PNG/GIF; HTML5 ZIP)
- [ ] Creative preview before submission
- [ ] Budget + target + daily cap management with validation
- [ ] Campaign status lifecycle (Draft → Active → Paused → Completed → Archived)
- [ ] City-level geo targeting (multi-select)
- [ ] Multi-objective campaign support
- [ ] Multi-tenant client isolation (client sees only own campaigns)
- [ ] Campaign search, filter, and sort

**Module 2 — Automation & Activation**
- [ ] ECHO API integration spec and implementation (on-site activation)
- [ ] Meta Lead Ads webhook receiver (inbound lead sync for all verticals)
- [ ] Structured vendor activation request workflow (move off email)
- [ ] Activation status tracking (per channel, per campaign)
- [ ] Scheduling (activation start/end tied to campaign dates)

**Module 4 — Data / CDP / DMP**
- [ ] Lead ingestion pipeline (all verticals)
- [ ] User profile storage + enrichment (Auto, Education, Real Estate, Electronics)
- [ ] Affinity scoring (behavioral signals, all verticals)
- [ ] Propensity-to-convert scoring (ML model, all verticals)
- [ ] Rule-based CDP segmentation (all verticals)
- [ ] Postback receiver for all verticals (current: 3 verticals only)

**Module 5 — Reporting & Analytics**
- [ ] Campaign performance dashboard (internal ops view — near-real-time refresh)
- [ ] Lead delivery report (leads received, qualified, rejected per campaign)
- [ ] Client reporting portal (automated, replaces Excel — client-scoped)
- [ ] Revenue tracking dashboard (per campaign, per client, margin vs. 3P cost)
- [ ] Postback management UI (register URLs, view logs, retry failed postbacks)
- [ ] Scheduled report delivery (daily digest to campaign manager)
- [ ] Lead attribution (last-click default, first-touch option per client)

### 4.2 Good-to-Have — Phase 2

- [ ] A/B testing for creatives (2-variant split with statistical significance reporting)
- [ ] Budget pacing engine (velocity tracking, auto-pause on overspend)
- [ ] Demographic targeting (age range, gender)
- [ ] Behavioral/affinity-based targeting from CDP segments
- [ ] Frequency capping (per user per day/week per campaign)
- [ ] Multi-touch attribution model
- [ ] Funnel analytics per campaign type (Impression → Click → Lead → Qualified → Sale)
- [ ] Cohort retention analysis
- [ ] Vendor/publisher reporting portal (conversion rate, quality score)
- [ ] Campaign cloning and templates
- [ ] Audience export to Meta Custom Audiences and Google Customer Match
- [ ] Lookalike audience generation (seed: top 10K converters)
- [ ] Custom report builder (drag-and-drop dimensions + metrics)
- [ ] Client self-serve dashboard access (external portal)
- [ ] Structured WhatsApp activation workflow (all verticals)
- [ ] Structured AI Calling workflow (Auto, controlled expansion)

### 4.3 Future / V3+

- [ ] External advertiser self-serve campaign creation portal
- [ ] Automated bidding / ML-based bid optimization
- [ ] DSP integration (programmatic buying — DV360, The Trade Desk)
- [ ] RCS, SMS activation channels
- [ ] Real-time streaming data pipelines (Kafka-based, sub-minute lag)
- [ ] Cross-device identity resolution (full graph, cookie-less)
- [ ] Predictive churn model in production
- [ ] LTV estimation model
- [ ] Journey orchestration (multi-step, multi-channel)
- [ ] WhatsApp + AI Calling expansion to all verticals (pending legalities)
- [ ] Advertiser Marketplace (self-serve vendor discovery and contracting)
- [ ] Advanced attribution (data-driven, algorithmic model)

---

## 5. Architecture Recommendations

### 5.1 Platform Architecture Principles
1. **API-first**: Every module exposes REST APIs — enables future external Portal, mobile apps, third-party integrations
2. **Event-driven pipelines**: Lead ingestion, postback processing, and scoring should be async (queue-based, MongoDB Change Streams or Kafka)
3. **Tenant isolation at data layer**: All collections use `tenantId` + `clientId` compound index — never cross-query without explicit authorization
4. **Feature flags**: Use server-side feature flags to gate Phase 2 features (frequency capping, A/B testing) — allows safe rollout

### 5.2 Data Architecture
- **MongoDB** for mutable campaign configs, lead records, and user profiles (flexible schema)
- **ClickHouse or BigQuery** recommended for time-series analytics and reporting (high-cardinality aggregations at scale are expensive on MongoDB)
- **Redis** for real-time counters (daily spend, daily lead count — fast reads needed for pacing and cap enforcement)
- **Kafka or MongoDB Change Streams** for event-driven enrichment and scoring pipeline

### 5.3 Key Integration Points
| Integration | Direction | Purpose |
|---|---|---|
| ECHO Ad Server | Bidirectional | Campaign push + impression/click callbacks |
| Meta Lead Ads API | Inbound + Outbound | Receive leads + push audiences |
| WhatsApp BSP (Business Solution Provider) | Outbound | Send templated messages |
| AI Calling Platform | Outbound | Trigger outbound call campaigns |
| Client CRM (postback) | Bidirectional | Send leads + receive qualification status |
| Google Ads Customer Match | Outbound (future) | Push audience lists |

---

*This research summary informs PRDs for Modules 1, 2, 4, and 5. Refer to individual PRDs for detailed functional requirements, data models, API specifications, and edge cases.*
