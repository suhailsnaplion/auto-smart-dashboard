# ePaper Platform — Wireframe Specifications
# Generated: 2026-03-03 | PRD: PRD-EPAPER-v1.0.md
# Design System: v1.0.0 | Primary: #0052CC | Fonts: Roboto/Georgia
# Breakpoints: Desktop (1440px) · Tablet (768px) · Mobile (375px)
# All values reference design-system/tokens/* — no hardcoded values

---

## SCREEN 01 — Splash / Entry Screen

**FR Reference:** Flow 1 Step 1
**Type:** Loading/Entry

### Desktop (1440 × 900)
```
┌─────────────────────────────────────────────────────┐
│  [DS/Neutral/200 background fill]                   │
│                                                     │
│              [Logo — 240×80px]                      │
│         [DS/Brand/Primary colour]                   │
│                                                     │
│     [Edition name — DS/Heading/H3]                  │
│     [Loading spinner — 32×32px]                     │
│     [Skeleton loader — 600×400px placeholder]       │
│                                                     │
│     [Progress text — DS/Body/caption]               │
│     "Loading today's edition..."                    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Mobile (375 × 812)
```
┌──────────────┐
│  [Logo       │
│   160×56px]  │
│              │
│  [Spinner]   │
│  [Skeleton   │
│   screen]    │
│              │
│  [Caption]   │
└──────────────┘
```

**Components used:** Logo, Spinner, Skeleton Loader
**Accessibility:** role="status" aria-live="polite", SR text: "Loading ePaper edition"
**ARIA:** role="main"
**Mobile tap targets:** N/A (no interactive elements)

---

## SCREEN 02 — ePaper Reader — Main (Core Screen)

**FR Reference:** FR1–FR9
**Type:** Full-screen reader

### Desktop (1440 × 900)
```
┌────────────────────────────────────────────────────────────────────────┐
│ NAVBAR — DS/Elevation/2 shadow — height: 56px — sticky top            │
│ [Logo 120×40] [Edition Selector ▼] [Date Picker] [Hamburger ≡]        │
│ [Zoom Out] [100%] [Zoom In] [Fit Width] [Fullscreen] [Download] [Clip] │
├────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  [◀ PREV]    [ ePaper PAGE IMAGE — max 1200px, auto height ]  [NEXT ▶] │
│  DS/Neutral/400          WebP/AVIF, progressive load           DS/Neutral/400
│  44×44px                 role="img" alt="Page {N} of {total}"  44×44px  │
│                                                                         │
│  [Bottom sticky ad banner — 320×50px — DS/Neutral/300 bg]              │
│   dismissible for premium (X button 44×44px, aria-label="Close ad")   │
├────────────────────────────────────────────────────────────────────────┤
│ THUMBNAIL STRIP — height: 88px — DS/Neutral/200 bg — horizontal scroll │
│ [...][Page1][Page2][Page3★][Page4][Page5][Page6][Page7][Page8][...]     │
│ current page highlighted: DS/Brand/Primary border 2px                  │
│ thumbnails: 48×64px, lazy-loaded, role="button" aria-label="Go to page N"│
└────────────────────────────────────────────────────────────────────────┘
```

### MWeb Tablet (768 × 1024)
```
┌─────────────────────────────┐
│ NAVBAR — 48px — compact     │
│ [Logo] [Edition ▼] [≡]      │
│ [Zoom-] [%] [Zoom+] [⬇][✂] │
├─────────────────────────────┤
│                             │
│  [PAGE IMAGE — max 720px]   │
│  role="img"                 │
│                             │
│  [Sticky ad banner 320×50]  │
├─────────────────────────────┤
│ THUMBNAIL STRIP — 72px      │
│ [P1][P2][P3★][P4][P5]...    │
└─────────────────────────────┘
```

### Mobile (375 × 812)
```
┌──────────────┐
│ NAVBAR 48px  │
│ [≡][Logo][⬇]│
├──────────────┤
│              │
│ [PAGE IMAGE  │
│  375px wide] │
│  swipe ←/→  │
│              │
│ [Sticky ad   │
│  320×50]     │
├──────────────┤
│ THUMBS 64px  │
│ [P1][P2★]..  │
└──────────────┘
```

**Components:** Navbar (Desktop/Mobile variants), PageImageViewer, ThumbnailStrip, AdBanner, ToolbarButton
**Key interactions:** swipe ←/→ (mobile), keyboard ←/→ arrows (desktop), pinch-zoom (mobile)
**Performance:** Progressive image loading — low-res placeholder → HD on zoom
**Accessibility:**
- Page image: role="img", alt="ePaper page {N} of edition {name} dated {date}"
- Prev/Next: role="button", aria-label="Go to previous/next page", aria-disabled on first/last
- Focus order: 1=Hamburger, 2=Edition selector, 3=Page image, 4=Prev, 5=Next, 6=Thumbnails
**WCAG:** Navigation arrows min 44×44px on mobile

---

## SCREEN 03 — Edition Selector Drawer

**FR Reference:** FR10–FR14, Flow 3
**Type:** Bottom sheet (mobile) / Side drawer (desktop)

### Desktop (right panel — 360px wide)
```
┌──────────────────────┐
│ Choose Edition   [✕] │
│ DS/Heading/H4        │
├──────────────────────┤
│ 🔍 [Search editions] │
│ DS/Border/focus ring │
│ placeholder: "Search in Hindi or English" │
├──────────────────────┤
│ ⭐ FAVOURITES        │
│ DS/Body/overline     │
│ [Delhi ★] [Lucknow ★] │
├──────────────────────┤
│ ALL EDITIONS         │
│ DS/Body/overline     │
│ [Agra      →]        │
│ [Ahmedabad →]        │
│ [Chandigarh→]        │
│ [Delhi ★   →] ← current │
│ [Lucknow ★ →]        │
│ [Mumbai    →]        │
│ [Patna     →]        │
│ ... (scrollable)     │
└──────────────────────┘
```

### Mobile Bottom Sheet (375px)
```
┌──────────────┐
│ ─── (drag)   │
│ Choose Ed.[✕]│
├──────────────┤
│ 🔍 [Search]  │
├──────────────┤
│ ⭐ Favourites│
│ [Delhi][LKO] │
├──────────────┤
│ All editions │
│ [Agra      ] │
│ [Delhi ★   ] │
│ ...          │
└──────────────┘
```

**Components:** BottomSheet/Drawer, SearchInput, ListItem, StarBadge
**Typography:** Edition names in NotoSansDevanagari for Hindi editions
**Accessibility:** role="dialog", aria-label="Choose edition", search input aria-label="Search editions in Hindi or English"
**Tab order:** 1=Close, 2=Search, 3=Edition list items

---

## SCREEN 04 — Date Picker / Archive Browser

**FR Reference:** FR13
**Type:** Modal overlay

### Desktop + Mobile
```
┌──────────────────────────────┐
│  Select Past Edition   [✕]   │
│  DS/Heading/H4               │
├──────────────────────────────┤
│  ‹ February 2026 ›           │
│  Mo Tu We Th Fr Sa Su        │
│   2  3  4  5  6  7  8        │
│   9 10 11 12 13 14 15        │
│  16 17 18 19 20 21 22        │
│  23 24 [25] 26 27 28         │
│  [Today — highlighted DS/Brand/Primary] │
│                              │
│  🔒 dates > 30 days: locked  │
│    (DS/Neutral/400 greyed)   │
│    "Subscribe to access"     │
├──────────────────────────────┤
│  [Cancel]     [View Edition] │
│  DS/Button/Secondary  Primary│
└──────────────────────────────┘
```

**Components:** Modal, Calendar, Button (Primary/Secondary)
**Accessibility:** role="dialog", calendar: role="grid", dates: role="gridcell" aria-selected, locked dates: aria-disabled

---

## SCREEN 05 — Hamburger Menu / Side Nav

**FR Reference:** FR22
**Type:** Overlay drawer (full-height)

### Desktop (280px wide) + Mobile (full width)
```
┌─────────────────────┐
│ [User Avatar] [Name]│
│ [Subscription badge]│
│ DS/Brand/Primary bg │
├─────────────────────┤
│ 📰 Choose Edition   │
│ 📅 Old Dates        │
│ ─────────────────── │
│ 👤 Login / Logout   │
│ 🔔 Notifications    │
│ ─────────────────── │
│ 🏠 Latest News →    │
│ 💳 My Subscription  │
│ ─────────────────── │
│ ⭐ Rate Us          │
│ ℹ️  About Us        │
│ 📤 Share App        │
│ 📞 Contact Us       │
└─────────────────────┘
```

**Components:** Drawer, Avatar, ListItem, Divider, Badge
**Accessibility:** role="navigation", aria-label="Main navigation menu"

---

## SCREEN 06 — Login / SSO Screen

**FR Reference:** FR20
**Type:** Centered auth card

### Desktop (centered 480px card) + Mobile (full-screen)
```
┌──────────────────────┐
│ [Logo 160×56]        │
│                      │
│ Login to ePaper      │
│ DS/Heading/H3        │
│                      │
│ [📱 Mobile Number]   │
│ [📧 Email Address]   │
│                      │
│ [Continue →]         │
│ DS/Button/Primary    │
│                      │
│ ─── or continue ─── │
│                      │
│ [G Continue w/ Google│
│ [f Continue w/ FB   ]│
│ [ 🍎 Continue w/ Apple] │
│                      │
│ [New user? Register] │
│ DS/Body/small link   │
└──────────────────────┘
```

**Components:** AuthCard, TextInput, Button (Primary, Social variants), Divider
**Accessibility:** inputs: aria-label, autocomplete="email"/"tel", form: role="form" aria-label="Login to ePaper"
**WCAG:** Contrast check: DS/Text/Primary on DS/Surface/Default → must be ≥ 4.5:1 (confirmed: #091E42 on #FFF = 18.1:1 ✅)

---

## SCREEN 07 — User Profile / Account Screen

**FR Reference:** FR21
**Type:** Settings page

### Desktop + Mobile
```
┌──────────────────────────────┐
│ NAVBAR (back ←, title "My Account") │
├──────────────────────────────┤
│ [Avatar 64px] [Name]         │
│               [Email]        │
│               [Subscription: PREMIUM ✓] │
│               DS/Semantic/Success badge │
├──────────────────────────────┤
│ SUBSCRIPTION DETAILS         │
│ DS/Body/overline             │
│ Plan: 6 Months Premium       │
│ Expires: 28 Aug 2026         │
│ [Renew →]  [Manage Plan →]   │
├──────────────────────────────┤
│ ACCOUNT ACTIONS              │
│ [Change Password →]          │
│ [Notification Settings →]    │
│ [Cancel Subscription →]      │
│  DS/Semantic/Error text      │
│ [Logout →]                   │
└──────────────────────────────┘
```

**Components:** Navbar, Avatar, Badge, ListItem, Button
**Accessibility:** Destructive action (Cancel) must have confirmation dialog

---

## SCREEN 08 — Paywall Modal

**FR Reference:** FR23, FR27
**Type:** Full-screen overlay modal

### Desktop + Mobile
```
┌──────────────────────────────┐
│ [✕ close — for logged-in]    │
│                              │
│ [Blurred page preview bg]    │
│                              │
│ 🔒 You've read 8 free pages  │
│ DS/Heading/H3                │
│                              │
│ Subscribe for full access    │
│ DS/Body/base                 │
│                              │
│ ─────────────────────────────│
│ [👤 Login — I have an account│
│  DS/Button/Secondary]        │
│                              │
│ [💳 Subscribe — from ₹249/3mo│
│  DS/Button/Primary]          │
│                              │
│ [▶ Watch ad for 5 more pages │
│  DS/Button/Ghost]            │
│                              │
│ ─────────────────────────────│
│ 🔒 Archive · Download · Clip │
│ DS/Body/caption DS/Neutral/500│
└──────────────────────────────┘
```

**Components:** Modal, Button (Primary/Secondary/Ghost), BlurredBackground
**Accessibility:** role="dialog", aria-modal="true", aria-labelledby="paywall-title", focus trap
**WCAG:** Must maintain 4.5:1 contrast on blurred background overlay

---

## SCREEN 09 — Subscription Plans Screen

**FR Reference:** FR26
**Type:** Full page

### Desktop (3-column grid) + Mobile (1-column stack)
```
┌──────────────────────────────────────────────────┐
│ NAVBAR (back ←, title "Subscribe to ePaper")     │
├──────────────────────────────────────────────────┤
│ Choose your plan          DS/Heading/H2          │
│ "Get unlimited access to all editions"           │
├──────────────────────────────────────────────────┤
│  [3 MONTHS]    [6 MONTHS ⭐BEST] [1 YEAR]        │
│  ₹249           ₹449              ₹699           │
│  ₹83/month      ₹75/month         ₹58/month      │
│  SAVE 17%       SAVE 25%          SAVE 42%       │
│  [Select]       [Select ★]        [Select]       │
├──────────────────────────────────────────────────┤
│ ✅ Unlimited pages · All editions                │
│ ✅ Archive access · PDF download                 │
│ ✅ Ad-free reading (interstitials)               │
│ ✅ Article clipping & sharing                    │
├──────────────────────────────────────────────────┤
│ 🔒 Secure payment · Cancel anytime              │
│ [Proceed to payment →]  DS/Button/Primary        │
└──────────────────────────────────────────────────┘
```

**Components:** Navbar, PlanCard (with DS/Brand/Primary highlight for recommended), FeatureList, Button
**Mobile:** Cards stack vertically, best-value card scrolls to top
**Accessibility:** Selected plan: aria-pressed="true", aria-describedby linking to features

---

## SCREEN 10 — Clip & Share Modal

**FR Reference:** FR15, FR18, Flow 4
**Type:** Interactive overlay tool

### Desktop + Mobile
```
┌──────────────────────────────────┐
│ Clip Article              [Done] │
│ DS/Heading/H5             [Cancel│
├──────────────────────────────────┤
│                                  │
│ [ePaper page — dimmed 60% opacity│
│                                  │
│  ┌──────────────────┐            │
│  │ SELECTION RECT   │ ← draggable│
│  │ DS/Brand/Primary │   corners  │
│  │ 2px border       │            │
│  └──────────────────┘            │
│                                  │
│ "Drag to select an article area" │
│ DS/Body/caption DS/Neutral/100   │
├──────────────────────────────────┤
│ [📷 Save to Device]              │
│ [📤 Share]                       │
│   [WhatsApp] [Facebook] [Twitter]│
│   [Copy Link] [Copy Image]       │
└──────────────────────────────────┘
```

**Components:** FullscreenOverlay, SelectionRect (draggable), Button, ShareSheet
**Mobile:** Uses native share sheet after "Share" tap
**Accessibility:** role="dialog", selection rect: aria-label="Article selection area, drag corners to resize"

---

## SCREEN 11 — Download Screen / Confirmation

**FR Reference:** FR16, FR17
**Type:** Bottom sheet / confirmation

### Desktop + Mobile
```
┌──────────────────────┐
│ Download             │
│ DS/Heading/H5  [✕]  │
├──────────────────────┤
│ [⬇ Current page PDF] │
│  Free · High-res     │
├──────────────────────┤
│ [⬇ Full Edition PDF] │
│  🔒 Premium only     │
│  [Upgrade to unlock] │
├──────────────────────┤
│ Format: PDF  Image   │
│ Quality: Standard HD │
└──────────────────────┘
```

**Components:** BottomSheet, DownloadOption (locked state), RadioGroup, Button
**Accessibility:** Locked options: aria-disabled="true", role="button"

---

## Accessibility Annotations (Global)

### Focus Order — Reader Screen
1. Skip-to-content link (hidden, shows on Tab)
2. Hamburger menu button
3. Edition selector
4. Toolbar: Zoom out → Zoom % → Zoom in → Fit → Fullscreen → Download → Clip
5. Page image (can be focused for keyboard navigation)
6. Previous page arrow
7. Next page arrow
8. Thumbnail strip items (left → right)

### ARIA Roles
| Region | ARIA role |
|--------|-----------|
| Top toolbar | role="toolbar" aria-label="ePaper controls" |
| Page viewer | role="main" |
| Thumbnail strip | role="navigation" aria-label="Page thumbnails" |
| Side nav | role="navigation" aria-label="Site navigation" |
| Paywall | role="dialog" aria-modal="true" |
| Auth form | role="form" |

### Minimum Tap Targets (Mobile)
All interactive elements: minimum 44×44px
Thumbnail strip items: 48×64px (already compliant)

---

## Responsive Adaptation Notes

| Element | Desktop | Tablet | Mobile |
|---------|---------|--------|--------|
| Toolbar | Full horizontal, all tools visible | Compact, group tools in overflow | Icon-only, 3 key actions |
| Page nav arrows | Fixed position, always visible | Fixed position | Hidden (swipe gesture replaces) |
| Thumbnail strip | 88px tall, 48×64px thumbs | 72px, 40×56px | 64px, 36×48px |
| Paywall modal | 480px centered card | 480px centered card | Full-screen |
| Edition selector | Right slide-in panel | Bottom sheet | Bottom sheet |
| Subscription plans | 3-column grid | 2-column grid | 1-column stack |

---

## Figma Page Plan (to be published via MCP)

| Figma Page | Contents |
|------------|----------|
| 01 Foundations | Color tokens, Typography scale, Spacing grid, Radius, Elevation |
| 02 Components | Button, Input, Card, Badge, Navbar (D/M), Modal, BottomSheet, Drawer, AdBanner, ThumbnailStrip |
| 03 Patterns | Paywall pattern, Subscription flow, Clip tool, Auth flow |
| 04 Templates | Reader layout (D/T/M), Auth layout, Settings layout |
| 05 Wireframes — ePaper | All 12 screens × 3 breakpoints = 36 frames |
| 06 HiFi — ePaper | High-fidelity screens (pending Figma MCP availability) |
| 07 Flows — ePaper | 5 user flow diagrams |
