# Product Requirements Document (PRD)
# Module 5 — Reporting & Analytics

## Document Control
| Field | Value |
|---|---|
| Document ID | PRD-CMP-MOD5-v1.0 |
| Version | 1.0 |
| Date | 24 March 2026 |
| Owner | [Product Lead — ACTION REQUIRED] |
| Approvers | Engineering Lead, Business/Revenue Lead |
| Status | Draft |
| Platform | Campaign Management Platform (CMP) |
| Module | Module 5 — Reporting & Analytics |

---

## 1. Introduction

### 1.1 Scope

This PRD defines the Reporting & Analytics module of the CMP. This module is the **highest priority** of the four modules — it directly addresses the revenue mission (prove margin recovery vs. third-party platforms), the client experience mission (replace manual Excel reporting with a structured portal), and the ops efficiency mission (give campaign managers real-time visibility to manage at scale).

**In Scope:**
- Campaign performance dashboard (internal ops view — near-real-time)
- Lead delivery report (per campaign — leads received, qualified, rejected)
- Lead attribution (last-click default, first-touch optional, client-configurable)
- Client reporting portal (automated, replaces manual Excel exports)
- Revenue tracking dashboard (per campaign, per client, per vertical, with margin vs. third-party cost)
- Vendor/publisher performance reporting
- Postback management UI (register, view logs, retry)
- Funnel analytics (Impression → Click → Lead → Qualified → Sale)
- Scheduled report delivery (email digest)
- Export functionality (CSV, PDF)

**Out of Scope:**
- Cohort retention analysis (Phase 2)
- Custom drag-and-drop report builder (Phase 2)
- Real-time streaming analytics (Phase 2)
- Attribution model beyond last-click and first-touch (Phase 2)
- Client self-serve dashboard access (Phase 2 — MVP is internal generation + share)

| Teams Involved | Impact on Platform | Impact on Verticals |
|---|---|---|
| Product, Engineering (Backend + Frontend), Business/Revenue, Ops | Internal ops portal, future external client portal | All verticals — reporting is vertical-agnostic |

### 1.2 Definitions and Acronyms
| Term | Definition |
|---|---|
| CPL | Cost per Lead |
| CPQL | Cost per Qualified Lead |
| CPS | Cost per Sale |
| Attribution | Assigning credit for a conversion to a specific campaign, channel, or touchpoint |
| Last-Click Attribution | 100% credit for conversion goes to the last campaign/channel the user interacted with |
| First-Touch Attribution | 100% credit goes to the first campaign/channel that brought the user in |
| CTR | Click-Through Rate — clicks / impressions |
| Conversion Rate | Qualified Leads / Total Leads (or Sales / Leads) |
| Daily Burn Rate | Actual daily spend vs. expected daily spend (daily cap) |
| Delivery Health | Score indicating whether a campaign is on-track, behind, or over-delivering vs. daily run rate |
| Postback | Server-side HTTP callback from advertiser CRM confirming lead qualification or sale |
| Margin | Difference between revenue received from advertiser and cost paid to activation channels |
| CPx | Generic shorthand for any cost-per-action metric (CPL, CPQL, CPS) |

### 1.3 References
- [Research Summary](./RESEARCH-SUMMARY.md)
- [Module 1 PRD — Campaign Configuration](./PRD-MODULE1-CAMPAIGN-CONFIG-v1.0.md)
- [Module 2 PRD — Campaign Automation & Activation](./PRD-MODULE2-AUTOMATION-ACTIVATION-v1.0.md)
- [Module 4 PRD — Data Pipelines, CDP & DMP](./PRD-MODULE4-DATA-CDP-DMP-v1.0.md)

---

## 2. Product Overview

### 2.1 Product Vision

Replace fragmented manual reporting (Excel emails, cross-referencing spreadsheets from multiple teams) with a single, automated, real-time reporting layer that serves three audiences: the ops team (managing delivery), the business team (tracking revenue and margin), and the client (proving value and building trust). This module is the primary tool for proving the mission: "cutting third-party ad margins and building a credible product offering."

### 2.2 Product Objectives
- Give campaign managers a live view of every active campaign's delivery health — no more checking spreadsheets
- Eliminate manual client reporting by auto-generating structured reports from campaign data
- Build a revenue and margin dashboard that quantifies how much the platform has saved vs. third-party channels
- Create a vendor performance view so the ops team can objectively evaluate vendor quality
- Enable first-party postback management so CPQL/CPS campaigns are reconciled automatically

### 2.3 Target Users / Personas

**Persona 1 — Campaign Manager (Ops)**
- Checks multiple campaigns throughout the day; needs to spot delivery issues fast
- Needs: color-coded campaign health indicators, easy pause/unpause from dashboard, lead count vs. target, burn rate
- Current pain: refreshes a spreadsheet manually updated by different team members — stale by the time they read it

**Persona 2 — Business / Revenue Manager**
- Monthly review of revenue per campaign, per client; needs to compare vs. what the same campaign would cost via Google/Meta
- Needs: revenue dashboard with margin calculation, YoY/MoM trends, top-performing clients/verticals
- Current pain: manually compiles Excel from ops team

**Persona 3 — Client (Advertiser)**
- Currently receives periodic Excel via email — no real-time visibility, no self-service
- Needs: trusted, automated report showing their campaign performance (leads delivered, qualified, cost)
- Current pain: waits on ops team to share reports — leads to trust issues when delivery is below target

**Persona 4 — Vendor / Publisher**
- Has no visibility into how their delivered traffic converted
- Needs: a report showing: traffic delivered, leads generated, qualification rate, conversion rate
- Current pain: no structured reporting at all — cannot optimize their traffic quality

### 2.4 User Stories
- As a Campaign Manager, I want to see all active campaigns with delivery health indicators on a single dashboard so that I can identify at-risk campaigns in under 2 minutes.
- As a Campaign Manager, I want to see lead delivery for a specific campaign broken down by day so that I can spot delivery pattern anomalies.
- As a Business Manager, I want to see revenue per client this month vs. last month so that I can identify growth and at-risk accounts.
- As a Business Manager, I want to see the estimated margin saved by running campaigns through CMP vs. Google/Meta equivalents so that I can quantify the ROI of this platform.
- As a Campaign Manager, I want the system to automatically generate a client report for each campaign weekly so that I don't have to build it in Excel.
- As a Campaign Manager, I want to view all postback receipts for a CPQL campaign so that I can verify the quality reconciliation without calling the client.
- As a Vendor, I want to see a report of my ad placements — impressions, clicks, leads, and conversion rate — so that I can optimize my traffic routing to this platform.

### 2.5 Key Success Metrics (Measurable)

| Metric | Current Baseline | Target (Post-Launch) |
|---|---|---|
| Time for ops team to check delivery status (all campaigns) | 20–30 min (manual spreadsheet check) | < 5 minutes via dashboard |
| Client report generation time | 2–4 hours per report (manual Excel) | < 5 minutes (automated generation) |
| Revenue tracking accuracy | Estimated — manual reconciliation | 100% automated, matches billing records |
| Campaign managers needing engineering for reports | 100% (no self-serve) | 0% (all standard reports self-serve) |
| Postback reconciliation time for CPQL campaign | 24–48 hours (email back-and-forth) | Same-day automated (postback received → lead qualified → counted) |
| Data freshness in dashboard | Hours–days (manual) | ≤ 15 minutes lag from event to dashboard |

---

## 3. Market Analysis

### 3.1 Problem Statement

The current state of reporting is entirely manual: campaign delivery is tracked in spreadsheets, client reports are written by hand in Excel, vendor performance is invisible, and revenue reconciliation is a painful monthly exercise. This creates three compounding problems:
1. **Ops scale ceiling**: The ops team cannot manage more than ~50 campaigns simultaneously because checking status manually consumes significant time
2. **Client trust gap**: Clients have no real-time visibility — they rely on periodic emails and cannot independently verify delivery claims
3. **Revenue leakage**: Without automated postback reconciliation, CPQL campaigns may be under or over-billed based on manual data

As the platform scales to 300 concurrent campaigns and 30–60 advertiser clients, this breaks. Reporting is the module that unblocks every other growth initiative.

### 3.2 Competitive Analysis

| Platform | Reporting Approach | Relevance to Our Platform |
|---|---|---|
| Google Ads | Real-time dashboard; 300+ metrics; segment by campaign, ad group, device, geo, time | Our equivalent: campaign dashboard by campaign, vertical, channel, time |
| Meta Ads Manager | Campaign-level and ad-level breakdown; funnel (impression → click → lead); export to CSV | Strong reference for Lead Gen reporting; funnel from impression to lead is our target |
| HubSpot | CRM-native multi-touch attribution; deal-revenue linked to marketing campaign; custom dashboards | Revenue attribution model is our reference for the business revenue dashboard |
| MoEngage | Real-time campaign analytics; funnel; cohort; campaign impact analysis | Funnel analytics + campaign impact are near-term targets |
| Salesforce Marketing Cloud (Datorama) | Cross-channel marketing intelligence; cost vs. revenue by channel; customizable dashboards | Revenue dashboard including margin tracking is our reference |
| CleverTap | Real-time campaign dashboard; funnel analysis; RFM cohort analysis; per-segment revenue | Per-segment and per-channel revenue breakdown is our Phase 2 reference |

### 3.3 Market Opportunity

A well-built reporting layer directly enables premium pricing for advertiser client renewals (proof of delivery), enables the ops team to scale without headcount growth, and provides the evidence needed to justify replacing third-party platforms internally (margin savings dashboard). All three are direct revenue or cost impacts.

---

## 4. Product Requirements

### 4.1 Functional Requirements

#### 4.1.1 Campaign Performance Dashboard (Internal Ops View)

- **FR1.1 — Campaign Health Overview**
  - Priority: Must Have
  - Default view on login: all active campaigns, sorted by delivery health (worst first)
  - Each campaign card/row shows:
    - Campaign name, client, type, vertical
    - Delivery progress: leads delivered / target (with % and progress bar)
    - Daily burn rate: today's delivery / daily run rate (% delivered today)
    - Days remaining in campaign
    - Health indicator: 🟢 On Track | 🟡 Behind (< 80% of expected daily delivery) | 🔴 At Risk (< 50%) | ⚫ Over-delivering (> 120%)
    - Active channels (ECHO, Meta, Vendor — badge per channel with individual status)
  - Health indicator thresholds configurable by admin
  - Acceptance Criteria:
    - Given a campaign has delivered 200 leads against a 500-lead target over 10 of 25 days, with a daily run rate of 20 leads/day, then health indicator shows 🟡 Behind (200 delivered vs 200 expected = on pace, but this example shows how threshold logic works)
    - Given dashboard loads, then all campaign cards render with current data (≤ 15 min lag) within 3 seconds

- **FR1.2 — Campaign Detail — Performance Tab**
  - Priority: Must Have
  - On clicking a campaign: detailed performance view with:
    - Cumulative leads/sales delivered (chart: line graph over time)
    - Daily delivery bar chart (actual vs. daily run rate target)
    - Spend tracking (if budget-based pricing): total spent vs. budget with burn rate
    - Per-objective progress (for multi-objective campaigns)
    - Channel breakdown: leads attributed per channel (ECHO, Meta, Vendor)
    - Creative performance (impressions, clicks, CTR per creative — for ECHO-activated campaigns)
    - Lead quality breakdown: total leads, valid, duplicate, quarantined, qualified (from postbacks)
  - All charts support date range filter (last 7 days, last 30 days, campaign full period, custom)

- **FR1.3 — Real-Time Data Refresh**
  - Priority: Must Have
  - Dashboard data must be no more than 15 minutes old at any given time
  - Auto-refresh: dashboard polls for updates every 5 minutes (configurable)
  - "Last updated" timestamp shown per dashboard section
  - Acceptance Criteria:
    - Given ECHO sends a delivery callback at 10:00 AM, then the campaign performance dashboard reflects the new impressions/clicks by 10:15 AM

- **FR1.4 — Campaign List Filters**
  - Priority: Must Have
  - Filter by: health status, campaign type, vertical, client, activation channel, date range
  - Quick-filter chips: "Active Only", "Behind Schedule", "Over Budget", "Ending This Week"
  - Persistent filters: user's last-applied filter saved across sessions

#### 4.1.2 Lead Delivery Report

- **FR2.1 — Lead Count Breakdown**
  - Priority: Must Have
  - Per campaign: total received, valid, duplicate, quarantined, delivered to client, qualified (from postbacks), converted (CPS)
  - Per day: bar chart showing daily lead volume
  - Per source: ECHO-form, Meta Lead Ads, Vendor, WhatsApp (Phase 2)
  - Acceptance Criteria:
    - Given a campaign has received 500 leads of which 30 are duplicates and 15 are invalid phones, then the report shows: Received: 500 | Valid: 455 | Duplicates: 30 | Invalid: 15 | Delivered to client: 455

- **FR2.2 — Lead Quality Metrics**
  - Priority: Must Have
  - Qualification Rate: (Qualified leads via postback / Total valid leads) × 100
  - Duplicate Rate: (Duplicate leads / Total received) × 100
  - Delivery Success Rate: (Successfully delivered to client / Valid leads) × 100
  - These quality metrics shown per campaign and in aggregate per client
  - Acceptance Criteria:
    - Given postbacks confirm 200 qualifications out of 450 valid leads, then qualification rate shows 44.4%

- **FR2.3 — Lead Log (Drill-Down)**
  - Priority: Must Have
  - Ops team can view individual lead records for a campaign:
    - Columns: lead ID, received timestamp, source, status (valid/duplicate/qualified/rejected), delivery status, postback status
    - Masked PII by default (show last 3 digits of phone, masked email) — full PII accessible to admin role only
    - Filterable by status, date range, source
  - Acceptance Criteria:
    - Given an ops manager filters leads by status = "quarantined" for a campaign, then only quarantined leads are shown with rejection reason

#### 4.1.3 Lead Attribution

- **FR3.1 — Attribution Model Configuration**
  - Priority: Must Have
  - Default model: Last-Click (100% credit to the campaign/channel that generated the final lead form submission)
  - Optional model per client: First-Touch (100% credit to the first campaign that exposed the user before the lead)
  - Attribution model is selected per client — the same client may not mix models across campaigns
  - Model selection stored on client profile; all attribution reports for that client use their configured model
  - Acceptance Criteria:
    - Given Client A is configured with Last-Click and receives a lead from a user who saw a Meta ad first then an ECHO ad last, then 100% attribution goes to ECHO (last)
    - Given Client B is configured with First-Touch for the same scenario, then 100% attribution goes to Meta (first)

- **FR3.2 — Attribution Report Per Campaign**
  - Priority: Must Have
  - Shows: which campaigns/channels contributed leads, with attributed lead counts per each
  - For multi-channel campaigns: channel attribution breakdown (how many leads came from ECHO vs. Meta vs. Vendor)
  - Time-windowed: attribution report for a specified date range

- **FR3.3 — Cross-Campaign Attribution View**
  - Priority: Should Have (Phase 2)
  - Per-client view: shows all campaigns in a given period and their attributed revenue contribution
  - Enables conversation with client about which campaigns drove the most value

#### 4.1.4 Client Reporting Portal

- **FR4.1 — Automated Client Report Generation**
  - Priority: Must Have (replaces manual Excel)
  - Report is auto-generated per campaign, per configured schedule (daily, weekly, bi-weekly, monthly)
  - Report contents:
    - Campaign summary: name, type, period, target, delivered (total and %)
    - Daily delivery chart
    - Lead quality breakdown: valid, qualified, conversion rate
    - CPL actuals vs. committed rate
    - Attribution summary (per client's configured model)
    - Budget consumption: total spent vs. total committed
  - Report generated as PDF (for sharing) and CSV (for client's data team)
  - Acceptance Criteria:
    - Given a weekly schedule is configured for a campaign, then every Monday 08:00 IST a PDF report is generated covering the previous 7 days

- **FR4.2 — Report Delivery Channel**
  - Priority: Must Have
  - Reports delivered via: email to configured client contact list + stored in CMP for ops team to access
  - Email subject: `[Campaign Name] — [Report Period] — Performance Report`
  - Email body includes: summary metrics inline, PDF/CSV attachments
  - Ops team can trigger a manual report generation at any time ("Send Now" button)
  - Acceptance Criteria:
    - Given ops clicks "Send Now" for Client A's campaign, then the report email is delivered within 5 minutes

- **FR4.3 — Report Access by Ops Team**
  - Priority: Must Have
  - All generated reports stored in CMP under campaign detail → "Reports" tab
  - Ops team can view, download, and re-send any historical report
  - Report history: retained for 2 years

- **FR4.4 — Client Self-Serve Dashboard (Phase 2)**
  - Priority: Should Have (Phase 2)
  - Clients receive login credentials to a stripped-down portal showing only their campaigns
  - Dashboard is a read-only view of their campaign performance, lead reports, and report archive
  - No edits; no visibility of other clients; no pricing/margin data

#### 4.1.5 Revenue Tracking Dashboard

- **FR5.1 — Revenue Overview**
  - Priority: Must Have
  - Revenue definition: (leads/sales delivered to client) × (CPL/CPS rate committed in campaign config)
  - Shown in aggregate and broken down by: campaign, client, vertical, month, channel
  - Dashboard periods: current month, last month, last 3 months, last 12 months, custom
  - Key metrics:
    - Total revenue (₹) — current period
    - Revenue by vertical (pie/bar chart)
    - Revenue by client (ranked bar chart)
    - MoM revenue growth (%)
    - Average CPL per vertical (benchmark card)
  - Acceptance Criteria:
    - Given a CPL campaign delivers 200 leads at ₹250/lead, then revenue attributed to that campaign for the period is ₹50,000

- **FR5.2 — Margin Tracking (Platform Cost Savings)**
  - Priority: Must Have
  - Business rationale: one of the primary reasons for building this platform is to cut margins lost to third-party ad platforms
  - For each campaign: capture an estimated "third-party equivalent cost" (manually entered by ops team per campaign, e.g., "this campaign via Google Ads would cost ₹300/lead vs. our internal ₹200/lead")
  - Margin saved = (third-party CPx − internal CPx) × delivered units
  - Platform margin summary: total revenue − total activation cost (internal channels + vendor fees) = gross platform margin
  - Acceptance Criteria:
    - Given a campaign uses ECHO at ₹200/lead and the equivalent Meta CPL is estimated at ₹320/lead, for 200 leads, margin saved dashboard shows ₹24,000 saved

- **FR5.3 — Revenue Report Export**
  - Priority: Must Have
  - Export revenue data as CSV for any selected date range and filter combination
  - Export formats: summary (one row per campaign per period) and detailed (one row per lead/sale with revenue attribution)

#### 4.1.6 Vendor / Publisher Performance Reporting

- **FR6.1 — Vendor Performance Dashboard**
  - Priority: Must Have
  - For each vendor activated on a campaign: shows impressions delivered (if ECHO), leads sent, valid leads %, qualification rate, conversion rate
  - Poor performing vendors flagged: qualification rate < configurable threshold (default 30%) highlighted in red
  - Vendor quality score: composite score (0–100) based on lead validity %, qualification rate, delivery reliability

- **FR6.2 — Vendor Report Export**
  - Priority: Must Have
  - Export per-vendor performance as CSV or PDF for any date range
  - Used by ops team when evaluating whether to renew or drop a vendor

#### 4.1.7 Funnel Analytics

- **FR7.1 — Campaign Funnel View**
  - Priority: Must Have
  - Pre-defined funnels per campaign type:

  | Campaign Type | Funnel Steps |
  |---|---|
  | CPL | Impressions → Clicks → Form Views → Leads Submitted |
  | CPQL | Impressions → Clicks → Leads Submitted → Leads Qualified |
  | CPS | Impressions → Clicks → Leads Submitted → Qualified Leads → Sales Confirmed |
  | BTF | Impressions → Clicks → Product Page Views → Transactions |
  | Sponsored Slot | Impressions → Clicks |

  - Each funnel step shows: count, conversion rate to next step, drop-off rate
  - Visualized as a horizontal funnel chart (wider bar = more users)
  - Acceptance Criteria:
    - Given a CPL campaign has 50,000 impressions, 2,000 clicks (CTR 4%), 400 form views, and 250 leads, then funnel shows 4 steps with the correct counts and stage-to-stage conversion rates

- **FR7.2 — Funnel Comparison (Phase 2)**
  - Priority: Should Have (Phase 2)
  - Compare funnel metrics across: two campaigns, two time periods, two channels
  - Identify which campaign has the highest form-view-to-submission conversion rate

#### 4.1.8 Postback Management

- **FR8.1 — Postback Configuration UI**
  - Priority: Must Have
  - Per campaign: configure postback URL, authentication method (HMAC secret or API key), accepted status values (qualified, rejected, converted, refunded)
  - Test postback button: sends a synthetic test event to the configured URL to verify connectivity
  - Acceptance Criteria:
    - Given a postback URL is configured, when "Test Postback" is clicked, then a test payload is sent and CMP shows response code + latency

- **FR8.2 — Postback Delivery Log**
  - Priority: Must Have
  - Per campaign: table of all postbacks sent (CMP → client CRM) and received (client CRM → CMP)
  - Columns: timestamp, lead ID, direction, type (qualify/convert), status (delivered/failed/retry), response code, latency
  - Failed postbacks highlighted; retry button available for individual postbacks or "Retry All Failed"
  - Acceptance Criteria:
    - Given a postback fails with 500 error, then it appears in the log with status = failed and a "Retry" button
    - Given ops clicks "Retry", then the same payload is resent and the log entry updated with new status

- **FR8.3 — Postback Retry Logic**
  - Priority: Must Have
  - Automatic retry: failed postbacks retried 3 times with exponential backoff (30s, 2min, 10min)
  - After 3 failed attempts: marked as permanently failed, requires manual retry
  - Permanent failures older than 24 hours: daily digest alert to ops team

#### 4.1.9 Scheduled Report Delivery

- **FR9.1 — Internal Ops Daily Digest**
  - Priority: Must Have
  - Automated daily email to ops team at 08:00 IST with a summary table of all active campaigns:
    - Campaign name, client, type, delivery progress %, health indicator, leads delivered yesterday, daily cap remaining
  - One-line campaigns flagged with: "⚠️ [Campaign] is 40% behind daily run rate"
  - Acceptance Criteria:
    - Given 25 active campaigns, when the daily digest runs, then a single email covers all 25 campaigns with health indicators

- **FR9.2 — Client Report Schedule**
  - Priority: Must Have
  - Per campaign: configurable schedule (daily, weekly, bi-weekly, monthly)
  - Per client: configurable recipient email list (1–5 email addresses)
  - Schedule can be paused temporarily (e.g., during campaign pause)

### 4.2 Non-Functional Requirements

#### 4.2.1 Performance
- **NFR1** — Campaign performance dashboard: initial page load < 3 seconds for up to 300 campaigns
- **NFR2** — Individual campaign detail page: full metrics view renders in < 2 seconds
- **NFR3** — Client report PDF generation: completes within 60 seconds for reports covering 90-day periods
- **NFR4** — Data freshness: all operational metrics (lead count, delivery, spend) reflect events within 15 minutes
- **NFR5** — Revenue dashboard queries: monthly aggregations respond in < 5 seconds for 12-month lookback

#### 4.2.2 Usability
- **NFR6** — Ops team should be able to assess the health of all active campaigns in < 5 minutes after landing on the dashboard — no more than 2 clicks to drill into a specific issue
- **NFR7** — Client report must be readable without any CMP login — it is a standalone PDF

#### 4.2.3 Data Accuracy
- **NFR8** — Revenue figures must match billing records — the reporting module is the source of truth for invoicing
- **NFR9** — Lead counts on the dashboard must match the lead counts in the lead log (no separate tallying)
- **NFR10** — All timestamps shown to users must be in IST (Asia/Kolkata) — no UTC confusion

#### 4.2.4 Security & Access Control
- **NFR11** — Revenue and margin data visible to: Super Admin, Campaign Manager, Business Manager — not to client-facing report (clients see leads, quality, CPL progress — not cost or margin)
- **NFR12** — Client report PDF must not contain competitor client names or rate cards of other campaigns
- **NFR13** — Lead PII in drill-down views: masking by default; full PII access requires Super Admin or authorised analyst role

#### 4.2.5 Analytics (Self-Instrumentation)
- **NFR14** — Track: dashboard load time, most-used filters, report download frequency, report email open rate
- **NFR15** — Track: postback failure rate per client (alerts if client's postback URL failure rate exceeds 10% in a 24-hour window)

---

## 5. User Experience

### 5.1 User Flows

**Flow 1 — Morning Campaign Health Check (Ops Manager)**
```
1. Login → [CMP Dashboard — Campaign Performance]
2. Default view: Active campaigns sorted by Health (worst first)
3. Quick scan: 3 campaigns showing 🔴 At Risk
4. Click first at-risk campaign → [Campaign Detail]
5. See: "Yesterday delivery: 8 leads vs target of 25 — ECHO activation showing low impressions"
6. Click ECHO activation badge → [Activation Detail]
7. See: ECHO last callback 8 hours ago (stale) — click "Alert ECHO Team"
8. Return to dashboard — resolve next at-risk campaign
```

**Flow 2 — Generate and Send Weekly Client Report**
```
1. [Campaigns] → Select campaign → [Reports Tab]
2. See: "Next scheduled weekly report: Monday 08:00 IST"
3. Click "Send Now" for ad-hoc send
4. [Send Report Modal]:
   → Preview: report summary metrics (leads delivered, qualification rate, CPL actual)
   → Recipient emails confirmed: [client.contact@advertiser.com]
   → Format: PDF + CSV
5. Click "Send"
6. Toast: "Report sent to 2 recipients" — stored in report history
```

**Flow 3 — Business Manager Monthly Revenue Review**
```
1. [Analytics → Revenue Dashboard]
2. Set period: February 2026
3. View: Total Revenue ₹14.8L | MoM Growth +12% | Top Client: [Client A] ₹4.2L
4. Expand "Margin Savings" card:
   → "Platform delivered 4,200 leads at internal CPL ₹200 vs estimated Meta CPL ₹320 = ₹5.04L saved"
5. Export as CSV: "February 2026 Revenue Report"
6. Share with executive team
```

**Flow 4 — Postback Failure Investigation**
```
1. [Campaign Detail → Postback Management Tab]
2. See: 12 leads with status "Postback Failed"
3. Click "Retry All Failed" → retries queued
4. After 5 minutes: 9 successful, 3 still failing
5. Click failing lead → [Lead Postback Log]
6. See: HTTP 500 from client CRM — note says "CRM was under maintenance 23:00–01:00"
7. Can re-trigger manual postback with adjusted timestamp
8. All 3 eventually succeed
```

### 5.2 Wireframes / Mockups
`[TBD — Awaiting Design]`  
Key screens:
- Campaign health overview dashboard (card/row layout with health badges, progress bars)
- Campaign detail — Performance tab (charts, goal progress, channel breakdown)
- Lead log drill-down (table with masked PII, filters)
- Revenue dashboard (charts, margin calculator, top-client ranked list)
- Client report preview (PDF modal before sending)
- Postback management tab (config + log table + retry actions)
- Funnel visualization (horizontal funnel chart)

### 5.3 Design Requirements
- Dashboard must be information-dense but not cluttered — at-a-glance readability is the north star
- Health indicator colors must be accessible (colorblind safe): use distinct icons alongside colors
- Client report PDF must be clean, professional, and white-labeled per client (client logo, no internal platform branding in client-facing reports)
- All monetary values: ₹ prefix, comma-separated, two decimal places

---

## 6. Data Model

### 6.1 Campaign Daily Snapshot (MongoDB — time-series)
```json
{
  "_id": "ObjectId",
  "campaignId": "string",
  "tenantId": "string",
  "clientId": "string",
  "date": "ISODate (YYYY-MM-DD)",
  "metrics": {
    "impressions": "integer",
    "clicks": "integer",
    "leadsReceived": "integer",
    "leadsValid": "integer",
    "leadsDuplicate": "integer",
    "leadsQuarantined": "integer",
    "leadsDelivered": "integer",
    "leadsQualified": "integer",
    "leadsConverted": "integer",
    "spend": "number (₹)",
    "revenueGenerated": "number (₹)"
  },
  "channelBreakdown": {
    "echo": { "impressions": 0, "clicks": 0, "leads": 0 },
    "meta": { "leads": 0 },
    "vendor": { "leads": 0 }
  },
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

### 6.2 Generated Report (MongoDB)
```json
{
  "_id": "ObjectId",
  "reportId": "string (UUID)",
  "campaignId": "string",
  "clientId": "string",
  "reportType": "enum: campaign_performance | lead_delivery | revenue | vendor",
  "period": {
    "start": "ISODate",
    "end": "ISODate"
  },
  "format": "enum: pdf | csv | email_summary",
  "status": "enum: generating | ready | failed",
  "storageUrl": "string (URL to PDF/CSV in object storage)",
  "deliveryLog": [
    {
      "channel": "email",
      "recipients": ["email addresses"],
      "sentAt": "ISODate",
      "deliveryStatus": "enum: sent | delivered | bounced"
    }
  ],
  "generatedAt": "ISODate",
  "generatedBy": "enum: scheduled | manual | ops_user_id"
}
```

### 6.3 Revenue Summary (Monthly Aggregate — MongoDB)
```json
{
  "_id": "ObjectId",
  "tenantId": "string",
  "period": "string (YYYY-MM)",
  "breakdown": {
    "byClient": [
      {
        "clientId": "string",
        "revenue": "number",
        "leadsDelivered": "integer",
        "averageCPL": "number"
      }
    ],
    "byVertical": [
      {
        "vertical": "string",
        "revenue": "number"
      }
    ],
    "total": "number"
  },
  "marginSavings": {
    "internalCost": "number",
    "estimatedThirdPartyCost": "number",
    "savingsAmount": "number",
    "savingsPercent": "number"
  },
  "computedAt": "ISODate"
}
```

---

## 7. API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/reporting/dashboard` | JWT | Ops campaign health overview (all active campaigns) |
| GET | `/api/v1/reporting/campaigns/:id/performance` | JWT | Campaign performance metrics for a date range |
| GET | `/api/v1/reporting/campaigns/:id/leads` | JWT | Paginated lead log for a campaign |
| GET | `/api/v1/reporting/campaigns/:id/funnel` | JWT | Funnel metrics for a campaign |
| GET | `/api/v1/reporting/campaigns/:id/attribution` | JWT | Attribution report for a campaign |
| GET | `/api/v1/reporting/revenue` | JWT (business role) | Revenue dashboard metrics |
| GET | `/api/v1/reporting/revenue/export` | JWT (business role) | Export revenue CSV |
| GET | `/api/v1/reporting/vendors` | JWT | Vendor performance dashboard |
| GET | `/api/v1/reporting/campaigns/:id/postbacks` | JWT | Postback log for a campaign |
| POST | `/api/v1/reporting/campaigns/:id/postbacks/:logId/retry` | JWT | Retry a failed postback |
| POST | `/api/v1/reporting/campaigns/:id/reports/generate` | JWT | Manually trigger report generation |
| GET | `/api/v1/reporting/campaigns/:id/reports` | JWT | List generated reports for a campaign |
| GET | `/api/v1/reporting/campaigns/:id/reports/:reportId` | JWT | Download report (redirect to signed URL) |
| PUT | `/api/v1/reporting/campaigns/:id/report-schedule` | JWT | Update report delivery schedule and recipients |

---

## 8. Edge Cases

| Edge Case | Handling |
|---|---|
| Campaign has 0 impressions on Day 1 (ECHO not yet active) | Dashboard shows "Awaiting first delivery" — grey progress bar, no health indicator until Day 2 |
| Daily run rate target not set in campaign config | Delivery health calculated against (total target / total days remaining) as a dynamic daily target |
| Revenue dashboard queried for a campaign where CPL rate was updated mid-campaign | Revenue is computed with the rate active at the time of lead delivery — stored on each daily snapshot, not the current rate |
| Duplicate lead counted by client but deduped by CMP | Lead log explains: "Lead [ID] deduped — not counted. Client-side lead may differ." Ops team receives explanation note. |
| Client postback URL changes mid-campaign | New URL active immediately for future postbacks; prior failed postbacks can be re-attempted with new URL |
| Report generation fails (PDF engine error) | Retry once automatically; if second attempt fails, ops team alerted; manual retry available; never expire pending reports silently |
| Vendor performance report requested for a campaign where vendor has no tracked delivery | Shows vendor row with all zeros and note: "Vendor delivery tracked manually — no automated metrics available" |
| Campaign ends before report schedule fires | Report is generated for the campaign's full period on the day of completion, regardless of schedule |
| User requests report for a future date range | Blocked with error "Cannot generate reports for future periods" |
| Revenue month-end recomputation | Revenue monthly summary is finalized and locked on the 1st of the following month — any postbacks received after the lock date update the next month's summary with a note |

---

## 9. Scalability Considerations

- **Daily snapshot collection**: At 300 campaigns × 365 days = 109,500 documents per year. With 3-year retention = ~330K documents. MongoDB handles this trivially with indexes on `[campaignId, date]`.
- **Dashboard query**: Aggregating delivery health across 300 campaigns requires sum queries on daily snapshots. Redis cache layer: pre-compute dashboard summary every 15 minutes and cache in Redis. Dashboard reads from cache — response < 200ms.
- **Report generation**: PDF generation is CPU-intensive. Use a job queue (e.g., BullMQ) to process PDF generation asynchronously — never on the API request thread. Scale with worker pool (add workers when queue depth > 10).
- **Revenue aggregation**: Monthly revenue summaries are pre-computed at month-end and cached. Intra-month queries aggregate daily snapshots. At 300 campaigns × 30 days = 9,000 documents per month query — fast with proper index.
- **Postback log volume**: At 5K leads/day × 2 postbacks (send + receive) = 10K postback log events/day = 3.65M/year. Apply TTL index: retain detailed logs for 6 months, archive to cold storage after.

---

## 10. Go-to-Market Strategy

### 10.1 Launch Plan (Phased — Reporting is Priority 1)
- **Sprint 1**: Campaign performance dashboard (health view + basic metrics) + internal ops daily digest email
- **Sprint 2**: Lead delivery report + lead log drill-down + postback management UI
- **Sprint 3**: Client report auto-generation (PDF) + email delivery + report schedule UI
- **Sprint 4**: Revenue tracking dashboard + margin savings calculator
- **Sprint 5**: Funnel analytics + vendor performance dashboard
- **Phase 2** (Post-MVP): Client self-serve dashboard portal, multi-touch attribution, cohort analysis, custom report builder

---

## 11. Constraints and Dependencies

### 11.1 Constraints
- Data freshness of 15 minutes requires ECHO delivery callbacks (Module 2) to be functional — if ECHO integration is not complete, on-site delivery metrics will be missing from dashboard
- Revenue margin dashboard requires ops team to manually enter estimated third-party CPL for each campaign — no automation possible here (pricing varies by advertiser)
- PDF generation library must be selected and tested for quality before client reports can be enabled
- Client report email delivery requires a transactional email provider (Mailgun, SendGrid, etc.) — must be configured in environment before launch

### 11.2 Dependencies
- Module 2 (Activation): ECHO delivery callbacks → required for impression/click metrics on dashboard
- Module 2 (Activation): Postback processing → required for qualified lead / conversion counts
- Module 4 (CDP): Lead deduplication → required for accurate valid lead counts
- Campaign daily snapshot population requires a scheduled aggregation job that reads from the `leads` collection and `activations.deliveryMetrics`

### 11.3 Assumptions
- Ops team is willing to enter estimated third-party CPL benchmarks per campaign (for margin dashboard) — this is manual data but takes < 30 seconds per campaign
- Clients accept automated PDF reports as equivalent to custom Excel reports (some custom formatting may be needed per client — should be surfaced in pilot before full rollout)
- All monetary values are in INR — multi-currency reporting not required at MVP
- Report retention: 2 years online, after which reports are archived but not deleted

---

## 12. Approvals
| Role | Name | Signature | Date |
|---|---|---|---|
| Product Manager | [ACTION REQUIRED] | | |
| Engineering Lead | [ACTION REQUIRED] | | |
| Design Lead | [ACTION REQUIRED] | | |
| Business / Revenue Lead | [ACTION REQUIRED] | | |

---

## Appendix A — Phase 2 Features

- **Client self-serve dashboard**: External login for advertisers to view their own campaigns, leads, and report archive in real time
- **Multi-touch attribution**: Linear, time-decay, position-based models per client
- **Cohort retention analysis**: Retention curves based on first lead date cohorts
- **Custom report builder**: Drag-and-drop builder for campaign managers to create ad-hoc reports
- **Predictive delivery forecasting**: ML-based forecast of whether a campaign will hit its target by end date — shown as "Projected Completion: 92%" on campaign detail

## Appendix B — Report Template: Client Weekly Report Layout
```
[Client Logo]                    [Campaign Name]
Weekly Performance Report        [Date Range]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SUMMARY
  Leads Delivered This Week:     XXX / YYY (ZZ%)
  Total Delivered to Date:       AAA / BBB (CC%)
  Qualification Rate:            XX.X%
  Average CPL (Actual):          ₹XXX
  Days Remaining:                XX days

DAILY DELIVERY CHART
  [Bar chart: Mon–Sun, actual vs daily target]

LEAD QUALITY BREAKDOWN
  Valid Leads:     XXX
  Duplicates:      XX  (XX%)
  Invalid:         XX  (XX%)
  Qualified:       XXX (XX%)

NEXT STEPS
  [Ops team notes — optional field]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Generated by: [Platform Name]     [Date Generated]
```

## Appendix C — AI Generation Metadata
| | |
|---|---|
| AI Generated | 88% |
| Human Edited | 12% |
| Generated By | GitHub Copilot (product-manager agent) |
| Model | Claude Sonnet 4.6 |
| Attribution | Co-authored by Copilot AI Agent |
