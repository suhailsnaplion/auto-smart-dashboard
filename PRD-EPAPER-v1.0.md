# Product Requirements Document (PRD)

## Document Control
| Field       | Value |
|-------------|-------|
| Document ID | PRD-EPAPER-1.0 |
| Version     | 1.0 |
| Date        | 2026-02-26 |
| Owner       | Anamika |
| Approvers   | Product Head, Engineering Head |
| Status      | Draft |

---

## 1. Introduction

### 1.1 Scope

Build an in-house ePaper platform for all HT Media digital properties. The system will deliver a full-featured digital newspaper reading experience — page-by-page viewer with HD images, pinch-zoom, swipe navigation, edition/city selection, article clipping, PDF download, bookmarks, sharing, and configurable paywall/monetisation — across Web (Desktop), MWeb, and native Apps (Android + iOS).

**In Scope:**
- Full ePaper reader (page viewer, zoom, navigation, gestures)
- Edition & city selector with user preference persistence
- Subscription & monetisation (free tier + premium + ads)
- SSO integration for login/authentication
- PDF page/edition download
- Article clipping & sharing
- Bookmark & reading history
- Analytics & event tracking
- Push notifications for daily edition
- Archive/past editions access (premium)
- Configurable paywall per platform/site

**Out of Scope:**
- Print subscription management
- Physical newspaper distribution logistics
- Editorial content creation/CMS workflow
- Third-party ePaper vendor integration (in-house build confirmed)

| Teams Involved | Impact on Platform | Impact on Sites |
|---|---|---|
| Product, Engineering (Frontend + Backend), Design, QA, DevOps, Data/Analytics, Subscription, SSO | Web (Desktop) / MWeb / Apps (Android + iOS) | LM / HT / LH / PF |

### 1.2 Definitions and Acronyms
| Term | Definition |
|------|------------|
| ePaper | Digital replica of the printed newspaper, viewable page-by-page |
| Edition | A geographic/city-specific version of the newspaper (e.g., Delhi, Lucknow, Varanasi) |
| HD Image | High-definition page scan (typically 1200-2400px width) |
| Paywall | Access control mechanism restricting content behind login/subscription |
| SSO | Single Sign-On — unified authentication across all HT Media properties |
| LM | Live Hindustan (livehindustan.com) |
| HT | Hindustan Times (hindustantimes.com) |
| LH | Live Hindustan Hindi (livehindustan.com — Hindi property) |
| PF | Personal Finance (livemint.com / PF vertical) |
| MWeb | Mobile Web (responsive browser experience) |
| BQ | BigQuery — data warehouse for user behaviour analytics |
| MoEngage | Push notification & user engagement platform |
| ADF | Atlassian Document Format |

### 1.3 References

**Jira References:**
- [Ref: HH-24989] LH App: Epaper as internal webview + Ads (Epic, Open)
- [Ref: HH-25049] LH App: Epaper as internal webview + Ads (Story, Closed)
- [Ref: HH-25152] List of issues observed in E-paper testing (Bug, Closed)
- [Ref: HH-25295] LH App: Share testing build in iOS for epaper (Task, Open)
- [Ref: HT-45087] Remove 2nd position: E-Paper (Story, Closed)
- [Ref: HT-44834] Fix E-Paper on second slot of L1 (AMP) (Task, Closed)
- [Ref: HH-3367] Accounts page for LH Epaper Subscription-Dev (Story, Closed)
- [Ref: LM-36665] New Subscription Entry Points (Task, Open)
- [Ref: HT-44772] SSO API Webclient Implementation (Story, Closed)
- [Ref: LM-35871] SSO Validation Token Cleanup based on Expiry (Task, Closed)

**Confluence References:**
- **LH E-Paper PRD** (Anamika Sharma's space) — Foundation document for this PRD [Ref: Confluence-1525907458]
- **E - Paper PRD** (SUB space) — LiveMint ePaper Subscription PRD [Ref: Confluence-5865495]
- **LH e-paper subscription (mobile/email) PRD** (SUB space) — Subscription flow & pricing [Ref: Confluence-5865505]
- **Livehindustan App Home Page PRD** (AC space) — ePaper as habit-building product [Ref: Confluence-1403224067]

**External Reference:**
- Amar Ujala ePaper: https://epaper.amarujala.com/ — Benchmark for feature parity and UX

---

## 2. Product Overview

### 2.1 Product Vision

Create an in-house, best-in-class digital ePaper experience that replicates and enhances the physical newspaper reading journey, driving daily engagement, habit formation, and subscription revenue across all HT Media properties (LM, HT, LH, PF) on Web, MWeb, and native Apps.

### 2.2 Product Objectives

- **O1:** Launch a fully functional in-house ePaper reader with feature parity to Amar Ujala ePaper across all 4 sites and 3 platforms within the target timeline
- **O2:** Drive daily repeat usage by providing a fast, intuitive reading experience with personalised edition preferences and push notifications
- **O3:** Monetise via a hybrid model — free tier (limited pages + ads) + premium subscription (full access + archive + PDF download) + ads on both tiers
- **O4:** Achieve sub-3-second page load times even on 2G/3G networks [Ref: Confluence-1525907458]
- **O5:** Integrate with existing SSO infrastructure for seamless authentication across all HT Media properties [Ref: HT-44772, LM-35871]
- **O6:** Capture granular analytics (page views, time spent, edition preferences, conversion funnel) for data-driven optimisation

### 2.3 Target Users / Personas

- **Persona 1: Daily Reader (Ramu, 45, Lucknow)**
  Reads the physical newspaper every morning. Wants the same familiar page-by-page experience on his phone. Prefers Hindi. Values quick access to his city edition. Moderate tech literacy.

- **Persona 2: Urban Professional (Priya, 32, Delhi)**
  Commutes daily, reads news on mobile. Wants to skim headlines quickly, clip interesting articles, and share with family on WhatsApp. Willing to pay for premium if the experience is smooth.

- **Persona 3: NRI/Diaspora User (Vikram, 55, USA)**
  Misses reading the morning Hindi newspaper. Wants archive access to catch up on editions he missed. Time-zone difference means he reads the "today" edition in the evening US time. Willing to subscribe.

- **Persona 4: Student/Budget User (Aarti, 22, Patna)**
  Can't afford a daily newspaper subscription. Willing to watch ads to access free pages. Uses a low-end Android phone with limited data.

### 2.4 User Stories

**Reading Experience:**
- As a reader, I want to open the ePaper and immediately see today's front page of my preferred city edition so that I can start reading without extra clicks.
- As a reader, I want to swipe left/right to turn pages with a realistic page-turn animation and sound so that the experience feels like a physical newspaper. [Ref: Confluence-1525907458]
- As a reader, I want to pinch-to-zoom on any area of the page so that I can read small text clearly without pixelation. [Ref: Confluence-1525907458]
- As a reader, I want to jump to any page via a thumbnail strip or page number input so that I can quickly navigate to a specific section.
- As a web reader, I want zoom-in/zoom-out buttons in a toolbar so that I can zoom without trackpad gestures. [Ref: Confluence-1525907458]

**Edition & Navigation:**
- As a reader, I want to select my city/state edition from a dropdown (searchable in both Hindi and English) so that I can read my local news. [Ref: Confluence-1525907458]
- As a reader, I want my last-read edition to be remembered and auto-loaded on next visit so that I don't have to select it every time. [Ref: Confluence-1525907458]
- As a reader, I want to set multiple favourite cities so that they appear first in the edition dropdown. [Ref: Confluence-1525907458]
- As a reader, I want to navigate to past dates via a date picker so that I can read older editions (subject to paywall).
- As a reader, I want a hamburger menu with: Choose Edition, Old Dates, Login/Logout, Latest News, Contact Us, Rate Us, About Us, Share Us, Manage Subscriptions. [Ref: Confluence-1525907458]

**Clipping, Sharing & Download:**
- As a reader, I want to clip/crop a specific area of a page and save or share it as an image so that I can share a specific article with friends. [Ref: Amar Ujala]
- As a reader, I want to download the current page as a PDF/image. [Ref: Amar Ujala]
- As a premium subscriber, I want to download the entire edition as a PDF. [Ref: Confluence-1525907458]
- As a reader, I want to share a page via WhatsApp, Facebook, Twitter, and copy-link. [Ref: Amar Ujala]

**Authentication & Subscription:**
- As a new user, I want to sign up or login via SSO (email, mobile, Google, Facebook) so that I can access premium features. [Ref: Confluence-5865505]
- As a subscriber, I want to view my subscription status, expiry date, and manage/cancel my plan from a profile page. [Ref: HH-3367, Confluence-5865505]
- As a free-tier user, I want to read a configurable number of pages for free (with ads) before seeing a paywall prompt.

**Monetisation:**
- As a business stakeholder, I want configurable paywall rules per platform and site so that we can experiment with different monetisation strategies. [Ref: Confluence-1525907458]
- As a business stakeholder, I want ads displayed on swipe transitions and as bottom sticky banners for both free and premium tiers. [Ref: HH-24989]

### 2.5 Key Success Metrics (Measurable)

| Metric | Target | Measurement |
|--------|--------|-------------|
| Daily Active ePaper Users (DAU) | 100K within 6 months of launch | Analytics |
| Average Session Duration | > 5 minutes per session | Analytics |
| Page Load Time (P95) | < 3 seconds on 3G | Performance monitoring |
| Subscription Conversion Rate | > 2% of free-tier users | Subscription funnel |
| Daily Edition Open Rate | > 40% of push notification recipients | MoEngage |
| Retention (D7) | > 30% | Analytics cohort |
| Ad Revenue per DAU | Baseline to be set post-launch | Ad platform |
| PDF Download Rate (Premium) | > 10% of subscribers/month | Analytics |

---

## 3. Market Analysis

### 3.1 Problem Statement

HT Media's digital properties currently lack a robust in-house ePaper experience. Existing implementations rely on external webviews [Ref: HH-24989] or third-party solutions with limited customisation. Users who want to read the newspaper digitally face:

1. **Fragmented experience** — ePaper opens in external browsers, losing app context [Ref: HH-24989 description]
2. **Poor performance** — Pages load slowly on low-bandwidth networks
3. **Limited features** — No clipping, no bookmarks, no configurable paywall
4. **No cross-site consistency** — Each property (LM, HT, LH, PF) has different ePaper implementations or none at all
5. **Lost monetisation** — No ability to upsell subscriptions or serve ads within the ePaper flow

Building an in-house solution gives full control over UX, monetisation, analytics, and cross-platform consistency.

### 3.2 Competitive Analysis

| Competitor | Strengths | Weaknesses | Differentiation Opportunity |
|------------|-----------|------------|---------------------------|
| **Amar Ujala ePaper** | HD page images, pinch-zoom, edition selector, clipping, PDF download, responsive design, Devanagari font, page-turn animation, thumbnail strip | No offline mode, limited social sharing options, basic subscription model | Better subscription tiers, offline mode, richer sharing (WhatsApp-first), cross-property SSO |
| **Dainik Jagran ePaper** | Large user base, regional editions, fast load times | Dated UI, no gesture support on web, limited mobile optimisation | Modern UI, gesture-first design, App+Web parity |
| **TOI ePaper** | Brand recognition, English + Hindi, integrated with TOI ecosystem | Heavy ads, slow rendering, poor mobile experience | Cleaner ad experience, faster rendering, better mobile UX |
| **Dainik Bhaskar ePaper** | Good mobile app, edition variety | Feature-limited web version, no clipping | Feature parity across platforms, clipping + sharing |

### 3.3 Market Opportunity

- India's digital news readership is growing at 15-20% YoY
- Hindi-language digital readers are the fastest-growing segment
- ePaper subscriptions provide recurring revenue with high retention (newspapers are a daily habit)
- Cross-selling opportunity: ePaper subscribers can be upsold to premium content, newsletters, and events
- HT Media has 4 distinct properties — a unified ePaper platform reduces engineering cost while maximising reach

---

## 4. Product Requirements

### 4.1 Functional Requirements

#### 4.1.1 Page Viewer & Reading Experience

- **FR1:** Display newspaper pages as high-definition images (minimum 1200px width, up to 2400px for HD zoom)
  - Priority: **Must Have**
  - Acceptance Criteria: Pages render at full resolution without pixelation at 3x zoom. Progressive image loading (low-res → HD).
  - Notes: Use WebP/AVIF with JPEG fallback. CDN-cached. [Ref: Amar Ujala uses `hdimage.jpg`]

- **FR2:** Pinch-to-zoom on mobile (Apps + MWeb) with minimum 5x zoom level
  - Priority: **Must Have**
  - Acceptance Criteria: Zoom is smooth (60fps), no pixelation at 3x, text remains readable at 5x. Zoom resets on page turn.
  - Notes: [Ref: Confluence-1525907458 specifies "font should not pixelate"]

- **FR3:** Zoom-in/Zoom-out buttons on Web (Desktop) toolbar
  - Priority: **Must Have**
  - Acceptance Criteria: Buttons visible in top toolbar, zoom levels: 100%, 150%, 200%, 300%, fit-to-width, fit-to-page.
  - Notes: [Ref: Confluence-1525907458 — "In web, need to have buttons for zoom in/zoom out"]

- **FR4:** Swipe left/right to turn pages on mobile (Apps + MWeb) with page-turn animation and sound
  - Priority: **Must Have**
  - Acceptance Criteria: Swipe gesture detected within 100ms, page-turn animation completes in < 300ms. Optional page-turn sound (user can mute). [Ref: Confluence-1525907458 — "have a sound similar to page turn", "animation should be like page turn"]

- **FR5:** Next/Previous page navigation arrows on Web (fixed position, semi-transparent)
  - Priority: **Must Have**
  - Acceptance Criteria: Arrows visible on hover (desktop) or always visible (mobile). Arrows disabled on first/last page.
  - Notes: [Ref: Amar Ujala — fixed position prev/next arrows]

- **FR6:** Thumbnail strip at bottom of screen showing all pages of current edition
  - Priority: **Must Have**
  - Acceptance Criteria: Horizontally scrollable. Current page highlighted. Tapping a thumbnail jumps to that page. Thumbnails are lazy-loaded.
  - Notes: [Ref: Amar Ujala bottom panel with page thumbnails]

- **FR7:** Jump-to-page via page number input
  - Priority: **Should Have**
  - Acceptance Criteria: Input field in toolbar, validates page number, navigates instantly.

- **FR8:** Fullscreen mode toggle
  - Priority: **Should Have**
  - Acceptance Criteria: Hides browser chrome (web) or status bar (app). Toggle button in toolbar. ESC key exits. [Ref: Amar Ujala fullscreen mode]

- **FR9:** When user scrolls past the last page, show a collection of homepage stories from the respective site
  - Priority: **Nice to Have**
  - Acceptance Criteria: Stories load dynamically from the site's API. [Ref: Confluence-1525907458 — "show a collection of home page stories"]

#### 4.1.2 Edition & City Selection

- **FR10:** Edition/city selector dropdown with search (Hindi + English)
  - Priority: **Must Have**
  - Acceptance Criteria: Dropdown lists all available editions. Search filters in both Devanagari and Latin scripts. Configurable list per site.
  - Notes: [Ref: Confluence-1525907458 — "search should work in both Hindi and English"]

- **FR11:** Persist user's last-read edition in SSO profile + BQ + MoEngage
  - Priority: **Must Have**
  - Acceptance Criteria: On next visit, auto-loads last-read edition. Works for logged-in users across devices.
  - Notes: [Ref: Confluence-1525907458 — "saved in the BQ/SSO and MoEngage DB"]

- **FR12:** Favourite cities — user can star multiple cities, favourites appear first in dropdown
  - Priority: **Should Have**
  - Acceptance Criteria: Up to 5 favourite cities. Favourites persist in SSO profile.
  - Notes: [Ref: Confluence-1525907458]

- **FR13:** Date picker for past editions
  - Priority: **Must Have**
  - Acceptance Criteria: Calendar widget shows available dates. Past X days free, older behind subscription. Configurable per platform.
  - Notes: [Ref: Amar Ujala date picker + Confluence-1525907458 — "Past Editions - Subscription ONLY"]

- **FR14:** Edition list is configurable (name + URL). City name changes (e.g., Varanasi → Prayagraj) handled without app update.
  - Priority: **Must Have**
  - Acceptance Criteria: Config-driven via API. App reads latest config on launch. [Ref: Confluence-1525907458]

#### 4.1.3 Clipping, Sharing & Download

- **FR15:** Clip/crop an area of the page and save/share as image
  - Priority: **Must Have**
  - Acceptance Criteria: User drags to select area, preview shown, options to save to device or share via platform share sheet. [Ref: Amar Ujala uses jcrop for image area select]

- **FR16:** Download current page as PDF/image
  - Priority: **Must Have**
  - Acceptance Criteria: Download button in toolbar. Generates high-res image or single-page PDF.

- **FR17:** Download entire edition as PDF (Premium subscribers only)
  - Priority: **Must Have**
  - Acceptance Criteria: Button visible but gated behind subscription. Downloads as a multi-page PDF. [Ref: Confluence-1525907458 — "Download entire edition - Subscription ONLY"]

- **FR18:** Share page via WhatsApp, Facebook, Twitter, copy-link
  - Priority: **Must Have**
  - Acceptance Criteria: Share sheet opens with pre-populated link + thumbnail image. Deep link opens specific page in ePaper. [Ref: Amar Ujala social share]

- **FR19:** Bookmark pages for later reading
  - Priority: **Should Have**
  - Acceptance Criteria: Bookmark icon on toolbar. Bookmarks persist in user profile. Bookmarks list accessible from hamburger menu.

#### 4.1.4 Authentication & User Management

- **FR20:** SSO login/signup integration (email, mobile, Google, Facebook, Apple)
  - Priority: **Must Have**
  - Acceptance Criteria: Uses existing HT Media SSO SDK. Seamless redirect flow. Token-based session.
  - Notes: [Ref: HT-44772 SSO API Webclient, LM-35871 SSO Token Cleanup, Confluence-5865505]

- **FR21:** User profile/my-account page showing: name, active subscription, expiry date, CTA to edit password, CTA to cancel subscription, CTA to renew
  - Priority: **Must Have**
  - Acceptance Criteria: Profile page matches existing SSO account page. [Ref: HH-3367 — "Accounts page for LH Epaper Subscription"]

- **FR22:** Hamburger menu with: Choose Edition, Old Dates, Login/Logout, Latest News (→ site homepage), Contact Us, Rate Us, About Us, Share Us, Manage Subscriptions
  - Priority: **Must Have**
  - Acceptance Criteria: Menu items configurable per site. [Ref: Confluence-1525907458]

#### 4.1.5 Monetisation & Paywall

- **FR23:** Configurable paywall — rules differ by platform (Android App, iOS App, Web, MWeb) and by site
  - Priority: **Must Have**
  - Acceptance Criteria: Admin can configure via CMS: number of free pages, paywall type (login wall / subscription / rewarded ad / combination), and which features are gated. [Ref: Confluence-1525907458]
  - Example configs:
    - iOS App: subscription-only after page 3
    - Android App: login wall after page 5, then rewarded ad OR subscribe
    - MWeb: free 8 pages with ads, then subscription
    - Web: free 8 pages with ads, then subscription

- **FR24:** Ads on swipe transitions (interstitial between page turns)
  - Priority: **Must Have**
  - Acceptance Criteria: Ad appears every N page turns (configurable, default: every 5). Ad is skippable after 3 seconds. [Ref: HH-24989 — Epaper + Ads]

- **FR25:** Bottom sticky ad banner on all pages (both free and premium tiers)
  - Priority: **Must Have**
  - Acceptance Criteria: Banner does not obscure page content. Dismissible for premium users. [Ref: Confluence-1525907458 — "Bottom sticky ads"]

- **FR26:** Subscription plans page with configurable pricing tiers
  - Priority: **Must Have**
  - Acceptance Criteria: Plans displayed with retail price, offer price, saving %. Payment gateway integration (existing). [Ref: Confluence-5865505 — LH pricing: 3mo ₹249, 6mo ₹449, 1yr ₹699]

- **FR27:** Rewarded ad access — watch ad to unlock X pages/duration
  - Priority: **Should Have**
  - Acceptance Criteria: User watches 15-30s video ad, gets access to configurable number of pages for configurable duration. [Ref: Confluence-1525907458 — "Watch Rewarded Ad and access"]

#### 4.1.6 Notifications & Engagement

- **FR28:** Daily push notification when new edition is available
  - Priority: **Should Have**
  - Acceptance Criteria: Notification sent via MoEngage at configurable time (default: 6 AM IST). Deep links to today's front page. Personalised with user's preferred edition.

- **FR29:** Breaking news banner overlay on ePaper page (optional, config-driven)
  - Priority: **Nice to Have**
  - Acceptance Criteria: Banner appears at top with link to full story on site.

### 4.2 Non-Functional Requirements

#### 4.2.1 Performance
- **NFR1:** Page image load time < 3 seconds on 3G network | Metric: P95 load time via RUM | Target: < 3s
  - Notes: Use progressive JPEG, CDN (CloudFront/Akamai), image preloading for next 2 pages. [Ref: Confluence-1525907458 — "load within seconds even in 2g/3g"]
- **NFR2:** Time to Interactive (TTI) < 2 seconds on 4G | Metric: Lighthouse TTI | Target: < 2s
- **NFR3:** Smooth scrolling/zoom at 60fps | Metric: Frame rate via performance profiling | Target: 60fps
- **NFR4:** App cold start to ePaper front page < 4 seconds | Metric: App performance monitoring | Target: < 4s

#### 4.2.2 Usability
- **NFR5:** Support Devanagari (Hindi) and English UI with proper font rendering (NotoSansDevanagari or equivalent). [Ref: Amar Ujala uses NotoSansDevanagariUI-Medium]
- **NFR6:** Accessible via screen readers (WCAG 2.1 AA for web). Alt text for page images describing the page number and edition.
- **NFR7:** Offline reading support for downloaded pages (Apps only) — users can access downloaded editions without internet.

#### 4.2.3 Compatibility
- **NFR8:** Web: Chrome 90+, Firefox 90+, Safari 15+, Edge 90+ (Desktop + Mobile browsers)
- **NFR9:** Apps: Android 8.0+ (API 26), iOS 15+
- **NFR10:** Responsive design breakpoints: 320px, 360px, 375px, 414px, 480px, 667px, 768px, 800px, 960px, 1024px, 1280px, 1440px, 1920px [Ref: Amar Ujala responsive breakpoints]
- **NFR11:** Support low-end devices (2GB RAM, quad-core) without crash or excessive memory usage
- **NFR12:** Cross-site theming — each site (LM, HT, LH, PF) uses its own brand colours, logo, and fonts via a theme config

#### 4.2.4 Analytics
- **NFR13:** Track the following events (sent to GA4 + internal analytics pipeline):

| Event Name | Parameters | Trigger |
|------------|-----------|---------|
| `epaper_page_view` | edition, page_number, date, platform, site | Each page view |
| `epaper_session_start` | edition, platform, site, user_type (free/premium) | Session begins |
| `epaper_session_end` | duration, pages_viewed, edition | Session ends |
| `epaper_zoom` | zoom_level, page_number | User zooms |
| `epaper_swipe` | direction, from_page, to_page | Page turn |
| `epaper_edition_change` | from_edition, to_edition | Edition switch |
| `epaper_clip` | page_number, clip_area_size | User clips |
| `epaper_download_page` | page_number, format | Page download |
| `epaper_download_edition` | edition, date, format | Full edition download |
| `epaper_share` | page_number, share_channel | User shares |
| `epaper_bookmark` | page_number, action (add/remove) | Bookmark action |
| `epaper_paywall_hit` | wall_type, page_number, user_type | User hits paywall |
| `epaper_subscription_start` | plan_id, plan_duration, price | Subscription begins |
| `epaper_ad_impression` | ad_type, position, page_number | Ad shown |
| `epaper_ad_click` | ad_type, position | Ad clicked |
| `epaper_rewarded_ad_complete` | duration_watched | Rewarded ad finished |

#### 4.2.5 Security
- **NFR14:** All page images served over HTTPS with signed URLs (time-limited, 1 hour expiry) to prevent hotlinking/scraping
- **NFR15:** Download PDF watermarked with subscriber's email/phone for piracy deterrence
- **NFR16:** Rate limiting on API endpoints (100 requests/min per user)
- **NFR17:** CSRF protection on all authenticated endpoints [Ref: Amar Ujala uses csrf-token meta]

#### 4.2.6 Scalability
- **NFR18:** Support 500K concurrent users during peak (7-9 AM IST)
- **NFR19:** Auto-scaling infrastructure (CDN for images, container orchestration for APIs)
- **NFR20:** Image storage: ~50-100 pages/edition × ~20 editions/day × 4 sites = ~8,000 page images/day. Archival strategy for editions older than 1 year.

---

## 5. User Experience

### 5.1 User Flows

**Flow 1: First-Time User (Free Tier)**
1. User opens ePaper URL or taps ePaper icon in app
2. Default edition loads (based on geo-IP or most popular)
3. Front page displayed with thumbnail strip at bottom
4. User swipes through pages (up to configurable free limit, e.g., 8 pages)
5. Paywall appears → options: Login, Subscribe, or Watch Ad
6. User chooses "Watch Ad" → unlocks 5 more pages
7. After ad pages exhausted → subscription CTA

**Flow 2: Returning Subscriber**
1. User opens ePaper (auto-logged in via SSO token)
2. Last-read edition auto-loads with today's date
3. Full access: all pages, archive, download, clip
4. Ads shown (bottom sticky) but interstitials reduced/eliminated for premium

**Flow 3: Edition Discovery**
1. User taps edition dropdown
2. Favourite cities shown first, then full searchable list
3. User types "लखनऊ" or "Lucknow" → filtered results
4. User selects → edition loads from page 1

**Flow 4: Clip & Share**
1. User taps "Clip" icon in toolbar
2. Draggable selection rectangle appears on page
3. User selects area → preview popup
4. Options: Save to device, Share via WhatsApp/FB/Twitter, Copy image

### 5.2 Wireframes / Mockups

**[ACTION REQUIRED]** — Design team to provide:
- Figma prototype link (existing reference: https://www.figma.com/make/mGIhXub2InohL0zlItYKOI/Epaper-experience-design) [Ref: Confluence-1525907458]
- Mobile (App) reading view wireframe
- MWeb reading view wireframe
- Desktop reading view wireframe
- Paywall/subscription modal designs
- Edition selector dropdown design
- Hamburger menu design

### 5.3 Design Requirements

- **Typography:** NotoSansDevanagari for Hindi UI, system fonts for English. Minimum body size 14px.
- **Colour Scheme:** Per-site theming (LM: red/white, HT: blue/white, LH: orange/white, PF: green/white). Dark mode: Nice to Have.
- **Design Principles:**
  - Content-first: ePaper page image takes maximum viewport
  - Minimal chrome: toolbar auto-hides on scroll (mobile)
  - Gesture-native: Swipe, pinch, tap — no unexpected UI blocking gestures
  - Fast feedback: Loading spinners, skeleton screens, progressive image loading
  - Consistent across platforms: Same feature set, adapted for each form factor

---

## 6. Go-to-Market Strategy

### 6.1 Launch Plan

**Phase 1 — MVP (Soft Launch):**
- Single site: LH (Live Hindustan) — MWeb + Android App
- Core features: Page viewer, zoom, swipe, edition selector, SSO login, free tier (8 pages) + subscription
- Beta URL: epaperbeta25.livehindustan.com [Ref: HH-25295]
- Internal + closed beta with 500 users

**Phase 2 — Feature Complete (LH):**
- Add: Clipping, PDF download, bookmarks, push notifications, rewarded ads, iOS App
- Open to all LH users
- Marketing: In-app banners, push notification campaign, social media

**Phase 3 — Multi-Site Rollout:**
- Roll out to HT, LM, PF with site-specific theming
- Desktop Web support
- Archive/past editions feature

**Phase 4 — Optimisation:**
- A/B test paywall configurations
- Offline mode (Apps)
- Audio version of ePaper (Nice to Have) [Ref: Confluence-1525907458]
- Article-level click-through to story page

---

## 7. Constraints and Dependencies

### 7.1 Constraints

- **In-house build only** — no third-party ePaper vendors (confirmed by stakeholder)
- **Hindi-first** — UI must support Devanagari natively; English is secondary
- **Budget:** Engineering team allocation TBD — need dedicated frontend (React/Flutter) + backend + DevOps resources
- **App store compliance** — iOS App Store requires in-app purchase for subscriptions (30% Apple tax applies)
- **Content pipeline** — Daily newspaper page scans must be available by 5:30 AM IST for 6 AM push notification

### 7.2 Dependencies

| Dependency | Owner | Status | Impact |
|-----------|-------|--------|--------|
| SSO SDK integration | Engineering (SSO team) | Available [Ref: HT-44772] | Authentication for all platforms |
| Payment gateway (Razorpay/Juspay) | Subscription team | Existing | Subscription purchase flow |
| MoEngage SDK | Engagement team | Existing | Push notifications |
| CDN infrastructure (CloudFront) | DevOps | Existing | Image delivery performance |
| Newspaper page scan pipeline | Content/Prepress team | [ACTION REQUIRED] — needs API for automated upload | Page images must be available daily by 5:30 AM |
| BigQuery data pipeline | Data team | Existing | User preference storage & analytics |
| Ad platform (DFP/GAM) | Adops team | Existing [Ref: HH-24989] | Ad serving within ePaper |
| App Store / Play Store submission | DevOps/Mobile | Process exists | App release cycle |

### 7.3 Assumptions

- Newspaper page scans will be provided as high-resolution JPEG/PNG images via an automated pipeline (not manual upload)
- Edition list and configuration will be maintained via a CMS/API (not hardcoded)
- SSO infrastructure will handle the additional auth load from ePaper users
- Existing subscription billing system (accounts.hindustantimes.com) will be reused [Ref: Confluence-5865505]
- CDN can handle the additional image bandwidth (estimated 2-5 TB/day at scale)
- ePaper content is behind `isAccessibleForFree: false` schema [Ref: Amar Ujala structured data]

---

## 8. Approvals

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Product Manager | Anamika | | |
| Engineering Head | [ACTION REQUIRED] | | |
| Product Head | [ACTION REQUIRED] | | |
| Design Lead | [ACTION REQUIRED] | | |

---

## Appendices

### Appendix A: Amar Ujala ePaper Feature Breakdown (Reference)

Features extracted from https://epaper.amarujala.com/ :

| Feature | Implementation Detail |
|---------|---------------------|
| Page Image Viewer | HD images (`hdimage.jpg`), CDN-hosted |
| Thumbnail Strip | Bottom panel, horizontally scrollable |
| Pinch-Zoom | `pinch-zoom` container element |
| Page Navigation | Fixed-position prev/next arrows |
| Edition Selector | `magazine-select` dropdown |
| Date Picker | Calendar-based navigation |
| Article Clipping | `jcrop` library for area selection |
| Social Share | Facebook, Twitter, native share |
| PDF Download | Per-page and per-edition |
| Responsive Design | Breakpoints at 320-1920px |
| SSO Login | `sso.amarujala.com` integration |
| Fullscreen Mode | Browser fullscreen API |
| Devanagari Font | NotoSansDevanagariUI-Medium (WOFF2) |
| Progressive Loading | Low-res preview → HD image swap |
| CSRF Protection | Meta tag `csrf-token` |
| Schema.org Markup | `isAccessibleForFree: false` |

### Appendix B: Existing Jira Tickets (Cross-Reference)

| Key | Title | Status | Relevance to PRD |
|-----|-------|--------|-----------------|
| HH-24989 | LH App: Epaper as internal webview + Ads | Open | §4.1.5 Monetisation — Ads integration |
| HH-25049 | LH App: Epaper as internal webview + Ads | Closed | §4.1.1 Reading — Internal webview approach |
| HH-25152 | E-paper testing issues | Closed | §4.1.1 — Known bugs to avoid (cricket button, WhatsApp link) |
| HH-25295 | iOS testing build for epaper | Open | §6.1 — Beta URL reference |
| HH-3367 | Accounts page for LH Epaper Subscription | Closed | §4.1.4 FR21 — Profile page spec |
| HT-45087 | Remove E-Paper fixed position | Closed | §4.1.5 — ePaper placement on homepage |
| HT-44772 | SSO API Webclient Implementation | Closed | §4.1.4 FR20 — SSO dependency |
| LM-35871 | SSO Validation Token Cleanup | Closed | §4.1.4 — Token management |
| LM-36665 | New Subscription Entry Points | Open | §4.1.5 FR26 — Subscription flow |

### Appendix C: Existing Confluence PRDs (Cross-Reference)

| Page | Space | Relevance |
|------|-------|-----------|
| LH E-Paper PRD (Anamika) | Personal | Foundation — feature spec, reading experience, monetisation config |
| E-Paper PRD | SUB | LiveMint ePaper subscription model — pricing, FAQ, account page |
| LH e-paper subscription PRD | SUB | Subscription flow — paywall logic, user stories, pricing tiers |
| LH App Home Page PRD | AC | ePaper as habit-building product, homepage entry points |
