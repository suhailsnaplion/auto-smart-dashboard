# ENG — Engagement — Board Context

## Board Info
- **Project Key:** ENG
- **Project Name:** Engagement
- **Last Updated:** 2026-03-02
- **Updated By:** tarun.kumar@htdigital.in

## Active Epics
| Epic Key | Title | Status | Priority |
|----------|-------|--------|----------|
| ENG-6059 | HT Astro App – Phase 1 Build (AI-first Vedic Astrology Platform) | Open | High |
| ENG-6026 | User Profile Merging — Backward-Compat Token Login + Merged ClientId Return | Open | High |
| ENG-5983 | ImpactLoop AI – Alignment to Business Impact Intelligence | Open | Medium |
| ENG-5890 | Multiple Question Quiz integration for users on HT Web | Open | Medium |
| ENG-5261 | SSO and VMS Performance Optimisation | In Progress | Medium |
| ENG-5871 | Login SDK creation for Apps | Open | Medium |
| ENG-3885 | API Standardisation for Logins | Open | Medium |
| ENG-5332 | Loyalty on LH App | In QA | Medium |
| ENG-5609 | Improve web vitals for Engagement Modules | Open | Medium |
| ENG-5333 | Loyalty on LH Web | Open | Medium |
| ENG-5256 | Mask PI data in logs and DB | In Dev | Medium |
| ENG-4804 | Fix Sonar Issues in SSO repos | In Dev | Medium |
| ENG-3694 | Backend Support for Personalized Feed & Preference Store | Open | Highest |
| ENG-1002 | SSO SDK for all tenants | In Dev | Medium |
| ENG-2985 | Handle unverified user capability for both email & mobile | In QA | Medium |
| ENG-10   | [SECURITY TEAM]: Critical Vulnerabilities | Ready For QA | Highest |
| ENG-117  | Epic for all Production Bugs (SSO) | Open | Highest |

## Recent PRDs
| PRD | Confluence Page | Status | Jira Epic |
|-----|-----------------|--------|-----------|
| PRD-HTASTRO-1.0 — HT Astro App | [PRD – HT Astro App – v1.0](https://htmedia.atlassian.net/wiki/spaces/ENGAGEMENT/pages/1536720897) | In Review | [ENG-6059](https://htmedia.atlassian.net/browse/ENG-6059) |
| PRD-ENG-6026-1.0 — User Profile Merging | [PRD – User Profile Merging – v1.0](https://htmedia.atlassian.net/wiki/spaces/ENGAGEMENT/pages/1528463365) | In Review | [ENG-6026](https://htmedia.atlassian.net/browse/ENG-6026) |

## Team & Stakeholders
| Role | Name |
|------|------|
| Product Manager | tarun.kumar@htdigital.in |
| Top Reporter | ganpati.roy@htdigital.in |
| Top Reporter | rohitashva.budhauliya@htdigital.in |
| Engineering Lead | [ACTION REQUIRED] |
| Design Lead | [ACTION REQUIRED] |

## Board Intelligence
- **Scanned:** 2026-02-26
- **Total Issues:** 5609
- **Epics:** 63 total | 44 open/active | 0 blocked
- **Bugs:** 464 total
- **Stories:** 827 total | Sub-tasks: 3487 | Tasks: 711
- **Top Reporters:** ganpati.roy@htdigital.in, tarun.kumar@htdigital.in, rohitashva.budhauliya@htdigital.in
- **Top Assignees:** ganpati.roy@htdigital.in, tarun.kumar@htdigital.in
- **Sprint Cadence Labels:** Nov1_2025, Nov2_2025, Dec1_2025, Dec2_2025, Jan1_2026, Jan2_2026 (fortnightly)
- **Product Areas:** SSO & Login, Loyalty & Rewards, Quiz/Polls/Games, Web Vitals, ImpactLoop AI, Voucher Management, Personalisation, Notification Services
- **NFR Signals:** Analytics events on Quiz (ENG-5665, ENG-5962) | SSO performance (ENG-5261) | Web vitals (ENG-5609)
- **Platforms:** Flutter/Native Apps, MWeb, Sites: LM, LH, HT
- **Open Blockers:** ENG-10 (Security vulnerabilities — Ready For QA) | ENG-117 (Production bugs epic — Open)

## Board Notes
- Sprint labels follow fortnightly pattern: `[Month][1|2]_[Year]` e.g. `Jan1_2026`
- ECHO/GA4 analytics event framework in use (ENG-1197 GA4 SSO events — Closed)
- SSO impacts multiple tenants/sites — always check cross-tenant scope in new PRDs
- `tech_task` label used for internal engineering work (exclude from PRD user stories)

## Open Action Items
- [ ] Confirm Engineering Lead for ENG board — tarun.kumar@htdigital.in
- [ ] Confirm Design Lead for ENG board — tarun.kumar@htdigital.in
- [ ] Resolve ENG-10: Critical Security Vulnerabilities (Ready For QA) — security team

## BRD References — User Profile Merging
_Populated by Workflow 0 on 2026-02-26. BRD: Link old user to merged user, backward-compat old tokens, return merged clientId to client system._

### Related Jira Issues
| Key | Type | Status | Title | Relevance | Informs PRD Section |
|-----|------|--------|-------|-----------|---------------------|
| [ENG-3885](https://htmedia.atlassian.net/browse/ENG-3885) | Epic | Open | API Standardisation for Logins | **Parent epic** — new feature is a Story under this | §6 Tech Spec, §7 Dependencies |
| [ENG-5735](https://htmedia.atlassian.net/browse/ENG-5735) | Story | **Open** | Add merge support in single API | ⚠️ **DIRECTLY OVERLAPPING** — open story; verify scope before creating new Epic | §3 Scope, §6 Tech Spec |
| [ENG-5742](https://htmedia.atlassian.net/browse/ENG-5742) | Sub-task | Open | Dev test: merge account feature for single API | Test coverage for ENG-5735; informs AC | §4 Acceptance Criteria |
| [ENG-3220](https://htmedia.atlassian.net/browse/ENG-3220) | Story | Open 🔴 P:Highest | Client id and Auth token for OTP Verified users on Third Party | clientId + auth token for 3rd-party; directly informs clientId return logic | §3 Scope, §6 Tech Spec |
| [ENG-4107](https://htmedia.atlassian.net/browse/ENG-4107) | Task | On Hold | Merging User Profiles on CRIF SDK For logged in users | ⚠️ On hold — may overlap or be superseded by this BRD | §2 Background, §3 Scope |
| [ENG-5670](https://htmedia.atlassian.net/browse/ENG-5670) | Task | Closed | Merging Scenario Enhancements | Prior merging edge cases; review before defining new scenarios | §5 Edge Cases |
| [ENG-5577](https://htmedia.atlassian.net/browse/ENG-5577) | Sub-task | Closed | Update user data, merge profiles during login | Prior impl: Dezerv SSO merge-on-login; reuse patterns | §6 Tech Spec |
| [ENG-5996](https://htmedia.atlassian.net/browse/ENG-5996) | Task | Closed | Duplicate Client IDs | Defines constraint: merged users must NOT share clientId | §4 AC, §5 Edge Cases |
| [ENG-4418](https://htmedia.atlassian.net/browse/ENG-4418) | Task | Open | Google onetap login clientId fill rate | clientId assignment during login flows | §6 Tech Spec |
| [ENG-5871](https://htmedia.atlassian.net/browse/ENG-5871) | Epic | Open | Login SDK creation for Apps | Old-token backward compat must align with this SDK | §7 Dependencies |
| [ENG-6017](https://htmedia.atlassian.net/browse/ENG-6017) | Task | Open | Flutter Login SDK Integration to HT App | Active sprint; backward compat must not break flutter integration | §7 Dependencies |

### Related Confluence Pages
| Title | Space | Last Modified | URL | Informs PRD Section |
|-------|-------|---------------|-----|---------------------|
| SSO Login in Web & Mweb | IAAM | 2025-02-24 | [Link](https://htmedia.atlassian.net/wiki/spaces/IAAM/pages/848560145) | §6 Tech Spec — token handling patterns |
| SSO Cross Domain auto Login POC | TEC | 2025-04-02 | [Link](https://htmedia.atlassian.net/wiki/spaces/TEC/pages/915013653) | §6 Tech Spec, §7 Dependencies — cross-tenant token sharing |
| Board Results 2025 - SSO & Performance plan | IAAM | 2025-03-12 | [Link](https://htmedia.atlassian.net/wiki/spaces/IAAM/pages/872120339) | §8 NFRs — MongoDB/Redis performance for merged user lookups |
