# HTAUT — htauto — Board Context

## Board Info
- **Project Key:** HTAUT
- **Project Name:** htauto
- **Atlassian URL:** https://htmedia.atlassian.net/jira/software/projects/HTAUT/boards
- **Lead:** Vannya
- **Last Updated:** 2026-03-10
- **Updated By:** mohd.suhail@htdigital.in

## Active Epics
| Epic Key | Title | Status | PRD Link |
|----------|-------|--------|----------|
| HTAUT-10274 | Segregate CMT (ht-partnerships) from Auto (auto-frontend / auto-api-service) | Open | TBD |
| HTAUT-10105 | Auto Garage on Mint Money | Open | TBD |
| HTAUT-10159 | WhatsApp Cashback flow | Open | TBD |
| HTAUT-9776 | Core Web Vitals Issue | Open | TBD |
| HTAUT-9677 | Data Automation and Scrapping | Open | TBD |
| HTAUT-9629 | automation <> 2025 | Open | TBD |
| HTAUT-9518 | Commercial Vehicles | Open | TBD |
| HTAUT-9462 | Create Booking flow on HT Auto | Open | TBD |
| HTAUT-9405 | Integration of Auto and CMT | Open | TBD |
| HTAUT-9326 | HT Auto — Atlas Search Migration | In Dev | TBD |
| HTAUT-9012 | Key Spec Widget Revamp | In Progress | TBD |
| HTAUT-8428 | Mileage Page Creation | Ready For QA | TBD |
| HTAUT-8294 | Revamp HT Auto Filter and Finder Pages in Phases | Open | TBD |
| HTAUT-7800 | PDP Revamp - 2024 — Phase 3 | Open | TBD |
| HTAUT-7726 | HT Auto — MongoDB Atlas Migration | Open | TBD |

## Recent PRDs
| PRD | Confluence Page | Status | Jira Epic |
|-----|-----------------|--------|-----------|
| PRD-HTAUT-CHATBOT-v1.0 | TBD | Draft | TBD |

## Team & Stakeholders
| Role | Name |
|------|------|
| Product Manager | Mohd Suhail (mohd.suhail@htdigital.in) |
| Top Reporter | Apurav Gupta ( Product - New Delhi ) |
| Engineering Lead | Kishan |
| Top Assignees | Prabhat Malik, Ayush Agarwal, Pradeep Kumar, Deepak Sharma |

## Board Notes
- Sprint cadence labels: `Feb_H1_2026`, `Mar_H1_2026`, `Jan_H2_2026`, `Feb_H2_2026`, `Mar_H2_2026`
- Component tags: `auto-api-service`, `auto-frontend`, `Auto_LM`
- Active AI/Lead work already in progress: Intent storage (HTAUT-10135/10136), Lead nurturing (HTAUT-10181/10183), AI Agent for KT (HTAUT-10339/10340), AI Retail Calling (HTAUT-10180)
- The board already has live lead intent/purchase verification work — chatbot PRD must reference these as dependencies

## Open Action Items
- [ ] Create Jira Epic for HT Auto Chatbot — mohd.suhail@htdigital.in
- [ ] Get Confluence access for mohd.suhail@htdigital.in — pending admin action
- [ ] Confirm PRD approvers — mohd.suhail@htdigital.in

## Board Intelligence
- **Scanned:** 2026-03-10
- **Total Issues (last 365d):** 100 (first page; board has many more)
- **Epics:** 20 total fetched | multiple open
- **Bugs:** 6 in last 365d
- **Stories:** 36 | Tasks: 17 | Sub-tasks: 39
- **Top Reporters:** Apurav Gupta(20), Kishan(17), Mohd Suhail(16), Ayush Agarwal(13), Prabhat Malik(12)
- **Top Assignees:** Kishan(20), Prabhat Malik(16), Ayush Agarwal(12), Pradeep Kumar(11), Deepak Sharma(7)
- **Labels (sprint cadence):** Feb_H1_2026, Mar_H1_2026, Jan_H2_2026, Feb_H2_2026, Mar_H2_2026, Dec_H1_2025
- **Product Areas:** Auto frontend, Auto API, Lead management, AI/ML, CMT integration, Commercial Vehicles, PDP, Filter pages
- **NFR Signals:** Redis/cache issues present, 5xx-errors label, P0/P1 priority bugs, Atlas search migration active
- **Open Blockers:** HTAUT-9776 Core Web Vitals (performance), HTAUT-7726 MongoDB Atlas Migration (infra dependency)

## BRD References — HT Auto Chatbot
**BRD Summary:** RAG-based conversational AI chatbot for auto.hindustantimes.com — vehicle Q&A, intent scoring, lead capture
**Keywords:** chatbot, RAG, AI, lead, intent, recommendation, chat, vector, purchase

### Related Jira Issues
| Key | Type | Status | Title | Relevance |
|-----|------|--------|-------|-----------|
| HTAUT-10136 | Story | In QA | User Interest & Purchase Intent Storage + Recording Validation | Directly related — intent data layer |
| HTAUT-10262 | Story | Open | Intent verification for CPS Campaigns | Related — intent scoring domain |
| HTAUT-10263 | Story | In Progress | Back fill older data of intent and purchase verification | Related — intent data |
| HTAUT-10181 | Story | In Dev | Lead Nurturing & Verification Flow – (CPL) | Directly related — lead capture flow |
| HTAUT-10183 | Story | Open | Lead Nurturing & Verification Flow – (CPQL) | Directly related — lead capture flow |
| HTAUT-10180 | Story | To Be Code Reviewed | AI Retail Calling for CPS Campaigns – Post-Delivery Purchase Verification | Related — AI + purchase verification |
| HTAUT-10339 | Story | In Dev | KT — AI Agent | Related — AI agent work |
| HTAUT-10340 | Sub-task | In Dev | Custom AI Agent for KT | Related — AI agent sub-task |
| HTAUT-10135 | Story | In QA | Storing intent and purchase data in one place | Dependency — data layer for chatbot intent |
| HTAUT-8860 | Story | Ready For Release | Integration Auto Lead Form SDK on LM | Dependency — lead form SDK |
