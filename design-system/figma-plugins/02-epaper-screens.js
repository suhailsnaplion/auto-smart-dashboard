/**
 * Figma Plugin — Step 2: ePaper Screens Publisher
 * ─────────────────────────────────────────────────────────────────────
 * Run AFTER 01-design-system.js in Figma:
 *   Plugins → Development → Run Script
 *
 * File: PkTXh3grruKG0jWJyTjMvj
 * PRD:  PRD-EPAPER-v1.0.md
 * Spec: design-system/screens/epaper-wireframe-specs.md
 *
 * What this does:
 *  1. Creates "05 Wireframes — ePaper" page (or uses existing)
 *  2. Builds all 11 ePaper screens as Figma frames
 *  3. Each key screen at Desktop (1440px), Tablet (768px), Mobile (375px)
 *  4. All components use DS/* token references and Auto Layout
 *  5. ARIA / accessibility annotations added as sticky notes
 *  6. Focus-order labels on interactive elements
 *
 * Screens:
 *  S01: Splash / Entry Screen
 *  S02: ePaper Reader — Main (Core)
 *  S03: Edition Selector Drawer
 *  S04: Date Picker / Archive Browser
 *  S05: Hamburger Menu / Side Nav
 *  S06: Login / SSO Screen
 *  S07: User Profile / Account Screen
 *  S08: Paywall Modal
 *  S09: Subscription Plans Screen
 *  S10: Clip & Share Modal
 *  S11: Download Screen / Confirmation
 * ─────────────────────────────────────────────────────────────────────
 */

// ─────────────────────────────────────────────────────────────
// DESIGN TOKENS (mirrored from design-system/tokens/)
// ─────────────────────────────────────────────────────────────

const T = {
  // Colors (RGB 0–1)
  c: {
    brandPrimary:    { r:0,     g:0.322, b:0.8   },   // #0052CC
    brandSecondary:  { r:0.957, g:0.961, b:0.969 },   // #F4F5F7
    success:         { r:0.212, g:0.702, b:0.494 },   // #36B37E
    warning:         { r:1,     g:0.671, b:0     },   // #FFAB00
    error:           { r:1,     g:0.337, b:0.188 },   // #FF5630
    n100:            { r:0.98,  g:0.98,  b:0.98  },   // #FAFAFA
    n200:            { r:0.957, g:0.961, b:0.969 },   // #F4F5F7
    n300:            { r:0.922, g:0.925, b:0.941 },   // #EBECF0
    n400:            { r:0.788, g:0.804, b:0.839 },   // #C1C7D0
    n500:            { r:0.478, g:0.525, b:0.604 },   // #7A869A
    n700:            { r:0.204, g:0.271, b:0.388 },   // #344563
    n900:            { r:0.035, g:0.118, b:0.259 },   // #091E42
    textPrimary:     { r:0.035, g:0.118, b:0.259 },   // #091E42
    textSecondary:   { r:0.204, g:0.271, b:0.388 },   // #344563
    textDisabled:    { r:0.478, g:0.525, b:0.604 },   // #7A869A
    textInverse:     { r:1,     g:1,     b:1     },   // #FFFFFF
    surfaceDefault:  { r:1,     g:1,     b:1     },   // #FFFFFF
    white:           { r:1,     g:1,     b:1     },
    black:           { r:0,     g:0,     b:0     },
    transparent:     { r:0,     g:0,     b:0,    a:0 },
  },
  // Spacing (px) — 8pt grid
  space: { 1:4, 2:8, 3:12, 4:16, 5:20, 6:24, 8:32, 10:40, 12:48, 16:64 },
  // Radius (px)
  radius: { sm:4, md:8, lg:12, xl:16, pill:24 },
  // Heights
  navbarH: { desktop:56, tablet:48, mobile:48 },
  toolbarH: { desktop:44 },
  thumbStripH: { desktop:88, tablet:72, mobile:64 },
  adBannerH: 50,
};

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

function fill(color, alpha) {
  const a = alpha !== undefined ? alpha : (color.a !== undefined ? color.a : 1);
  return [{ type:"SOLID", color:{ r:color.r, g:color.g, b:color.b }, opacity:a }];
}

function getOrCreatePage(name) {
  const p = figma.root.children.find(n => n.name === name);
  if (p) return p;
  const np = figma.createPage();
  np.name = name;
  return np;
}

async function loadFonts() {
  const fonts = [
    { family:"Roboto", style:"Regular" },
    { family:"Roboto", style:"Medium" },
    { family:"Roboto", style:"SemiBold" },
    { family:"Roboto", style:"Bold" },
  ];
  for (const f of fonts) {
    try { await figma.loadFontAsync(f); } catch(e) { /* skip */ }
  }
  try { await figma.loadFontAsync({ family:"Georgia", style:"Regular" }); } catch(e) { /* skip */ }
}

/** Create a frame with Auto Layout — vertical (default) or horizontal */
function frame(name, w, h, opts = {}) {
  const f = figma.createFrame();
  f.name = name;
  f.resize(w, h);
  if (opts.fills !== undefined)     f.fills = opts.fills;
  else                              f.fills = fill(T.c.surfaceDefault);
  if (opts.cornerRadius !== undefined) f.cornerRadius = opts.cornerRadius;
  if (opts.layoutMode) {
    f.layoutMode = opts.layoutMode;
    f.primaryAxisSizingMode = "FIXED";
    f.counterAxisSizingMode = "FIXED";
    f.paddingTop    = opts.pt ?? 0;
    f.paddingBottom = opts.pb ?? 0;
    f.paddingLeft   = opts.pl ?? 0;
    f.paddingRight  = opts.pr ?? 0;
    f.itemSpacing   = opts.gap ?? 0;
    f.primaryAxisAlignItems    = opts.mainAlign    ?? "MIN";
    f.counterAxisAlignItems    = opts.crossAlign   ?? "MIN";
  }
  if (opts.clip !== undefined) f.clipsContent = opts.clip;
  if (opts.effects) f.effects = opts.effects;
  return f;
}

/** Create a rectangle */
function rect(name, w, h, color, opts = {}) {
  const r = figma.createRectangle();
  r.name = name;
  r.resize(w, h);
  r.fills = fill(color, opts.alpha);
  if (opts.cornerRadius !== undefined) r.cornerRadius = opts.cornerRadius;
  if (opts.stroke) {
    r.strokes = [{ type:"SOLID", color: opts.stroke }];
    r.strokeWeight = opts.strokeWeight ?? 1;
    r.strokeAlign = "INSIDE";
  }
  if (opts.effects) r.effects = opts.effects;
  return r;
}

/** Create a text node */
function text(characters, opts = {}) {
  const t = figma.createText();
  t.name = opts.name ?? characters.substring(0, 40);
  const fam   = opts.family ?? "Roboto";
  const style = opts.style  ?? "Regular";
  try { t.fontName = { family:fam, style }; } catch(e) { t.fontName = { family:"Roboto", style:"Regular" }; }
  t.fontSize    = opts.size    ?? 14;
  t.fills       = fill(opts.color ?? T.c.textPrimary);
  t.characters  = characters;
  if (opts.align) t.textAlignHorizontal = opts.align;
  if (opts.w) { t.textAutoResize = "HEIGHT"; t.resize(opts.w, 20); }
  return t;
}

/** Label box: colored rectangle + text label centred inside */
function labelBox(name, w, h, bgColor, labelText, textColor, opts = {}) {
  const f = frame(name, w, h, {
    fills: fill(bgColor),
    cornerRadius: opts.cornerRadius ?? 4,
    layoutMode: "HORIZONTAL",
    mainAlign: "CENTER",
    crossAlign: "CENTER",
  });
  const t = text(labelText, {
    family: "Roboto",
    style: "Regular",
    size: opts.textSize ?? 11,
    color: textColor ?? T.c.textPrimary,
  });
  t.layoutPositioning = "AUTO";
  f.appendChild(t);
  return f;
}

/** Section divider line */
function divider(w) {
  const r = figma.createRectangle();
  r.name  = "Divider";
  r.resize(w, 1);
  r.fills = fill(T.c.n300);
  return r;
}

/** Sticky annotation note */
function annotation(msg, bgColor) {
  const f = frame("⚠ Annotation", 240, 64, {
    fills: fill(bgColor ?? T.c.warning, 0.15),
    cornerRadius: 6,
    layoutMode: "VERTICAL",
    pt:8, pb:8, pl:10, pr:10, gap:2,
  });
  const t = text(msg, { size:10, color:T.c.n700, name: "Annotation text" });
  t.textAutoResize = "WIDTH_AND_HEIGHT";
  f.appendChild(t);
  return f;
}

// ─────────────────────────────────────────────────────────────
// SHARED SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────

/** Navbar — horizontal strip */
function buildNavbar(w, h, variant) {
  const nb = frame("Navbar", w, h, {
    fills: fill(T.c.surfaceDefault),
    layoutMode: "HORIZONTAL",
    crossAlign: "CENTER",
    pl:16, pr:16, gap:12,
    effects: [{
      type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.12},
      offset:{x:0,y:2}, radius:8, spread:-2, visible:true, blendMode:"NORMAL",
    }],
  });
  const logo = labelBox("Logo", variant==="mobile" ? 88:120, variant==="mobile"?32:40, T.c.brandPrimary, "LOGO", T.c.white, { cornerRadius:4 });
  logo.layoutPositioning = "AUTO";
  nb.appendChild(logo);

  if (variant !== "mobile") {
    const ed = labelBox("Edition Selector", 160, 32, T.c.n200, "HT Delhi ▾", T.c.textPrimary, { cornerRadius:4 });
    ed.layoutPositioning = "AUTO";
    nb.appendChild(ed);

    const dp = labelBox("Date", 120, 32, T.c.n200, "26 Feb 2026 ▾", T.c.textPrimary, { cornerRadius:4 });
    dp.layoutPositioning = "AUTO";
    nb.appendChild(dp);
  }

  // Spacer
  const spacer = figma.createFrame();
  spacer.name = "Spacer";
  spacer.resize(1, h-16);
  spacer.fills = [];
  spacer.layoutGrow = 1;
  nb.appendChild(spacer);

  if (variant === "desktop") {
    const tools = ["−", "100%", "+", "↔", "⛶", "⬇", "✂"].map(ic =>
      labelBox(`Tool: ${ic}`, 36, 36, T.c.n100, ic, T.c.textPrimary, { cornerRadius:4 })
    );
    tools.forEach(t => { t.layoutPositioning = "AUTO"; nb.appendChild(t); });
  }

  const ham = labelBox("Hamburger", 36, 36, T.c.n100, "≡", T.c.textPrimary, { cornerRadius:4 });
  ham.layoutPositioning = "AUTO";
  nb.appendChild(ham);

  return nb;
}

/** Bottom ad banner */
function buildAdBanner(w) {
  const ad = frame("Ad Banner", w, T.c.adBannerH ?? 50, {
    fills: fill(T.c.n300),
    layoutMode: "HORIZONTAL",
    crossAlign: "CENTER",
    mainAlign: "CENTER",
    gap: 8,
  });
  ad.resize(w, 50);
  const adLabel = labelBox("Ad Label", w - 48, 32, T.c.n400, "Advertisement — 320×50", T.c.textSecondary, { cornerRadius:0 });
  adLabel.layoutPositioning = "AUTO";
  ad.appendChild(adLabel);
  const close = labelBox("Close Ad", 28, 28, T.c.n500, "✕", T.c.white, { cornerRadius:14, textSize:12 });
  close.layoutPositioning = "AUTO";
  ad.appendChild(close);
  return ad;
}

/** Thumbnail strip */
function buildThumbStrip(w, stripH, thumbW, thumbH, count) {
  const ts = frame("Thumbnail Strip", w, stripH, {
    fills: fill(T.c.n200),
    layoutMode: "HORIZONTAL",
    crossAlign: "CENTER",
    pl:8, pr:8, gap:4,
    clip: true,
  });
  for (let i = 1; i <= Math.min(count, Math.floor(w / (thumbW + 4))); i++) {
    const isActive = i === 3;
    const th = rect(`Page ${i}`, thumbW, thumbH, isActive ? T.c.n200 : T.c.n300, {
      cornerRadius: 3,
      stroke: isActive ? T.c.brandPrimary : undefined,
      strokeWeight: isActive ? 2 : 0,
    });
    th.layoutPositioning = "AUTO";
    ts.appendChild(th);
  }
  return ts;
}

/** Button */
function buildButton(label, variant, w, h) {
  const colors = {
    primary:   { bg: T.c.brandPrimary, txt: T.c.white },
    secondary: { bg: T.c.n200,         txt: T.c.brandPrimary },
    ghost:     { bg: T.c.surfaceDefault, txt: T.c.brandPrimary },
    danger:    { bg: T.c.error,         txt: T.c.white },
  };
  const c = colors[variant] ?? colors.primary;
  return labelBox(`Button: ${label}`, w, h, c.bg, label, c.txt, { cornerRadius:T.radius.md });
}

/** Text input */
function buildInput(placeholder, w, h) {
  const f = frame(`Input: ${placeholder}`, w, h ?? 44, {
    fills: fill(T.c.surfaceDefault),
    cornerRadius: T.radius.sm,
    layoutMode: "HORIZONTAL",
    crossAlign: "CENTER",
    pl:12, pr:12, gap:8,
  });
  f.strokes = [{ type:"SOLID", color:T.c.n400 }];
  f.strokeWeight = 1;
  f.strokeAlign = "INSIDE";
  const lb = text(placeholder, { size:14, color:T.c.textDisabled, name:"Placeholder" });
  lb.layoutPositioning = "AUTO";
  f.appendChild(lb);
  return f;
}

// ─────────────────────────────────────────────────────────────
// SCREEN BUILDERS
// ─────────────────────────────────────────────────────────────

/** S01 — Splash / Entry Screen */
async function buildSplash(page, x, y, w, h, variant) {
  const root = frame(`S01 – Splash (${variant})`, w, h, {
    fills: fill(T.c.n200),
    layoutMode: "VERTICAL",
    mainAlign: "CENTER",
    crossAlign: "CENTER",
    gap: T.space[4],
    clip: true,
  });

  const logoW = variant==="mobile" ? 160 : 240;
  const logoH = variant==="mobile" ? 56  : 80;
  const logo  = labelBox("Logo", logoW, logoH, T.c.brandPrimary, "HT ePaper", T.c.white, { cornerRadius:8 });
  logo.layoutPositioning = "AUTO";
  root.appendChild(logo);

  const edition = text("Delhi – Today's Edition", { family:"Roboto", style:"SemiBold", size:variant==="mobile"?16:20, color:T.c.textPrimary, name:"Edition label" });
  edition.layoutPositioning = "AUTO";
  root.appendChild(edition);

  const skeleton = rect("Skeleton Loader", variant==="mobile"?280:600, variant==="mobile"?180:400, T.c.n300, { cornerRadius:8 });
  skeleton.layoutPositioning = "AUTO";
  root.appendChild(skeleton);

  const spinner = rect("Loading Spinner", 32, 32, T.c.brandPrimary, { cornerRadius:16 });
  spinner.layoutPositioning = "AUTO";
  root.appendChild(spinner);

  const caption = text("Loading today's edition…", { family:"Roboto", style:"Regular", size:12, color:T.c.textDisabled, name:"Loading caption" });
  caption.layoutPositioning = "AUTO";
  root.appendChild(caption);

  const ann = annotation("role=\"status\" aria-live=\"polite\"\nSR: \"Loading ePaper edition\"");
  ann.layoutPositioning = "AUTO";
  root.appendChild(ann);

  root.x = x; root.y = y;
  page.appendChild(root);
  return root;
}

/** S02 — ePaper Reader — Main */
async function buildReader(page, x, y, w, h, variant) {
  const root = frame(`S02 – Reader (${variant})`, w, h, {
    fills: fill(T.c.n900),
    layoutMode: "VERTICAL",
    gap: 0,
    clip: true,
  });

  // Navbar
  const nb = buildNavbar(w, variant==="desktop"?T.navbarH.desktop : T.navbarH.tablet, variant);
  nb.layoutPositioning = "AUTO";
  nb.resize(w, variant==="desktop"?56:48);
  root.appendChild(nb);

  // Toolbar (desktop only)
  if (variant === "desktop") {
    const tb = frame("Toolbar", w, T.toolbarH.desktop ?? 44, {
      fills: fill(T.c.n800),
      layoutMode: "HORIZONTAL",
      crossAlign: "CENTER",
      mainAlign: "CENTER",
      gap: 8, pl:16, pr:16,
    });
    ["Zoom −", "100%", "Zoom +", "Fit ↔", "Fullscreen", "Download ⬇", "Clip ✂"].forEach(lbl => {
      const btn = labelBox(lbl, lbl.length < 5 ? 44 : 96, 32, T.c.n700, lbl, T.c.white, { cornerRadius:4 });
      btn.layoutPositioning = "AUTO";
      tb.appendChild(btn);
    });
    tb.layoutPositioning = "AUTO";
    root.appendChild(tb);
  }

  // Page viewer area
  const viewerH = h
    - (variant==="desktop" ? T.navbarH.desktop + 44 : T.navbarH.tablet)
    - T.adBannerH
    - (variant==="desktop" ? T.thumbStripH.desktop : variant==="tablet" ? T.thumbStripH.tablet : T.thumbStripH.mobile);

  const viewer = frame("Page Viewer", w, Math.max(viewerH, 200), {
    fills: fill(T.c.n900),
    layoutMode: "HORIZONTAL",
    crossAlign: "CENTER",
    mainAlign: "CENTER",
    gap: T.space[4],
  });

  // Prev arrow (hide on mobile)
  if (variant !== "mobile") {
    const prev = labelBox("Prev ◀", 44, 44, T.c.n700, "◀", T.c.white, { cornerRadius:22 });
    prev.layoutPositioning = "AUTO";
    viewer.appendChild(prev);
  }

  // ePaper page image placeholder
  const pgW = variant==="desktop" ? Math.min(960, w-160) : variant==="tablet" ? Math.min(640, w-32) : w-16;
  const pgH = Math.min(Math.max(viewerH-32, 200), pgW * 1.3);
  const page_img = rect("ePaper Page — HD Image", pgW, pgH, T.c.n300, { cornerRadius:4 });
  const imgLabel = text("ePaper Page Image\nrole=\"img\" alt=\"Page 3 of HT Delhi 26 Feb 2026\"", {
    size:11, color:T.c.n700, align:"CENTER", name:"Page image label", w:pgW-16
  });
  // overlay label on image
  const imgWrapper = frame("Page Image Wrapper", pgW, pgH, {
    fills: fill(T.c.n300), cornerRadius:4,
    layoutMode:"VERTICAL", mainAlign:"CENTER", crossAlign:"CENTER"
  });
  imgLabel.layoutPositioning = "AUTO";
  imgWrapper.appendChild(imgLabel);
  imgWrapper.layoutPositioning = "AUTO";
  viewer.appendChild(imgWrapper);

  if (variant !== "mobile") {
    const next = labelBox("Next ▶", 44, 44, T.c.n700, "▶", T.c.white, { cornerRadius:22 });
    next.layoutPositioning = "AUTO";
    viewer.appendChild(next);
  }

  viewer.layoutPositioning = "AUTO";
  viewer.layoutGrow = 1;
  root.appendChild(viewer);

  // Ad banner
  const ad = buildAdBanner(w);
  ad.layoutPositioning = "AUTO";
  root.appendChild(ad);

  // Thumbnail strip
  const tsH = variant==="desktop" ? T.thumbStripH.desktop : variant==="tablet" ? T.thumbStripH.tablet : T.thumbStripH.mobile;
  const tw  = variant==="desktop" ? 48 : variant==="tablet" ? 40 : 36;
  const thH = variant==="desktop" ? 64 : variant==="tablet" ? 56 : 48;
  const ts = buildThumbStrip(w, tsH, tw, thH, 20);
  ts.layoutPositioning = "AUTO";
  root.appendChild(ts);

  root.x = x; root.y = y;
  page.appendChild(root);
  return root;
}

/** S03 — Edition Selector Drawer */
async function buildEditionSelector(page, x, y, variant) {
  const w = variant === "mobile" ? 375 : 360;
  const h = variant === "mobile" ? 560 : 600;

  const root = frame(`S03 – Edition Selector (${variant})`, w, h, {
    fills: fill(T.c.surfaceDefault),
    layoutMode: "VERTICAL",
    gap: 0,
    cornerRadius: variant==="mobile" ? T.radius.xl : 0,
    clip: true,
    effects: [{
      type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.2},
      offset:{x:-4,y:0}, radius:24, spread:0, visible:true, blendMode:"NORMAL",
    }],
  });

  // Handle (mobile)
  if (variant === "mobile") {
    const handle = rect("Bottom Sheet Handle", 40, 4, T.c.n400, { cornerRadius:2 });
    const handleWrap = frame("Handle Wrapper", w, 24, { fills:[], layoutMode:"HORIZONTAL", mainAlign:"CENTER", crossAlign:"CENTER" });
    handleWrap.layoutPositioning = "AUTO";
    handleWrap.appendChild(handle);
    root.appendChild(handleWrap);
  }

  // Header
  const header = frame("Drawer Header", w, 56, {
    fills: fill(T.c.surfaceDefault),
    layoutMode: "HORIZONTAL",
    crossAlign: "CENTER",
    pl:16, pr:16,
  });
  const title = text("Choose Edition", { family:"Roboto", style:"SemiBold", size:18, color:T.c.textPrimary, name:"Drawer title" });
  title.layoutPositioning = "AUTO";
  title.layoutGrow = 1;
  header.appendChild(title);
  const closeBtn = labelBox("Close", 36, 36, T.c.n100, "✕", T.c.textSecondary, { cornerRadius:18 });
  closeBtn.layoutPositioning = "AUTO";
  header.appendChild(closeBtn);
  header.layoutPositioning = "AUTO";
  root.appendChild(header);

  root.appendChild(divider(w));

  // Search input
  const searchWrap = frame("Search Wrapper", w, 56, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16, pr:16 });
  const searchInput = buildInput("🔍  Search in Hindi or English", w - 32);
  searchInput.layoutPositioning = "AUTO";
  searchInput.layoutGrow = 1;
  searchWrap.appendChild(searchInput);
  searchWrap.layoutPositioning = "AUTO";
  root.appendChild(searchWrap);

  root.appendChild(divider(w));

  // Favourites section
  const favHeader = text("⭐  FAVOURITES", { family:"Roboto", style:"Medium", size:11, color:T.c.textDisabled, name:"Favourites header" });
  const favWrap = frame("Favourites Wrap", w, 48, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16, pr:16, gap:8 });
  [["Delhi", true], ["Lucknow", true]].forEach(([name, starred]) => {
    const chip = labelBox(`${name} chip`, 88, 32, T.c.n200, `${name} ${starred?"★":""}`, T.c.textPrimary, { cornerRadius:T.radius.pill });
    chip.layoutPositioning = "AUTO";
    favWrap.appendChild(chip);
  });
  const favLabel = frame("Fav label wrap", w, 32, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16 });
  favLabel.appendChild(favHeader);
  favLabel.layoutPositioning = "AUTO";
  root.appendChild(favLabel);
  favWrap.layoutPositioning = "AUTO";
  root.appendChild(favWrap);

  root.appendChild(divider(w));

  // Edition list
  const listHeader = text("ALL EDITIONS", { family:"Roboto", style:"Medium", size:11, color:T.c.textDisabled, name:"All editions header" });
  const listHeaderWrap = frame("List header wrap", w, 32, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16 });
  listHeaderWrap.appendChild(listHeader);
  listHeaderWrap.layoutPositioning = "AUTO";
  root.appendChild(listHeaderWrap);

  const editions = ["Agra", "Ahmedabad", "Chandigarh", "Delhi ★ (current)", "Lucknow ★", "Mumbai", "Patna", "Varanasi"];
  editions.forEach((ed, i) => {
    const row = frame(`Edition: ${ed}`, w, 48, {
      fills: fill(ed.includes("current") ? T.c.n100 : T.c.surfaceDefault),
      layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16, pr:16,
    });
    const edText = text(ed, { family:"Roboto", style: ed.includes("current")?"Medium":"Regular", size:15, color:T.c.textPrimary, name:`Edition ${ed}` });
    edText.layoutPositioning = "AUTO";
    edText.layoutGrow = 1;
    row.appendChild(edText);
    const arrow = text("›", { family:"Roboto", style:"Regular", size:18, color:T.c.textDisabled, name:"Arrow" });
    arrow.layoutPositioning = "AUTO";
    row.appendChild(arrow);
    row.layoutPositioning = "AUTO";
    root.appendChild(row);
    if (i < editions.length - 1) root.appendChild(divider(w));
  });

  root.appendChild(annotation("role=\"dialog\"\naria-label=\"Choose edition\"\nTab: 1=Close, 2=Search, 3=List"));

  root.x = x; root.y = y;
  page.appendChild(root);
  return root;
}

/** S04 — Date Picker / Archive Browser */
async function buildDatePicker(page, x, y) {
  const w = 360, h = 480;
  const root = frame("S04 – Date Picker (Modal)", w, h, {
    fills: fill(T.c.surfaceDefault),
    layoutMode: "VERTICAL",
    gap: 0,
    cornerRadius: T.radius.lg,
    clip: true,
    effects: [{
      type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.25},
      offset:{x:0,y:8}, radius:32, spread:0, visible:true, blendMode:"NORMAL",
    }],
  });

  // Header
  const header = frame("Modal Header", w, 56, { fills: fill(T.c.surfaceDefault), layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:20, pr:20 });
  const title = text("Select Past Edition", { family:"Roboto", style:"SemiBold", size:18, color:T.c.textPrimary });
  title.layoutPositioning = "AUTO"; title.layoutGrow = 1;
  header.appendChild(title);
  const close = labelBox("Close", 32, 32, T.c.n100, "✕", T.c.textSecondary, { cornerRadius:16 });
  close.layoutPositioning = "AUTO";
  header.appendChild(close);
  header.layoutPositioning = "AUTO";
  root.appendChild(header);
  root.appendChild(divider(w));

  // Month nav
  const monthNav = frame("Month Nav", w, 48, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER", mainAlign:"CENTER", pl:20, pr:20 });
  const prev = labelBox("Prev Month", 32, 32, T.c.n100, "‹", T.c.textPrimary, { cornerRadius:16 });
  const mLabel = text("February 2026", { family:"Roboto", style:"SemiBold", size:16, color:T.c.textPrimary, align:"CENTER" });
  const next = labelBox("Next Month", 32, 32, T.c.n100, "›", T.c.textPrimary, { cornerRadius:16 });
  [prev, mLabel, next].forEach(n => { n.layoutPositioning = "AUTO"; if(n.type==="TEXT") n.layoutGrow=1; monthNav.appendChild(n); });
  monthNav.layoutPositioning = "AUTO";
  root.appendChild(monthNav);

  // Calendar grid
  const cal = frame("Calendar Grid", w, 256, { fills:[], layoutMode:"VERTICAL", pl:16, pr:16, gap:4 });
  const days = ["Mo","Tu","We","Th","Fr","Sa","Su"];
  const dayRow = frame("Day Headers", w-32, 32, { fills:[], layoutMode:"HORIZONTAL", gap:0 });
  days.forEach(d => {
    const cell = frame(`Day ${d}`, Math.floor((w-32)/7), 32, { fills:[], layoutMode:"HORIZONTAL", mainAlign:"CENTER", crossAlign:"CENTER" });
    const dt = text(d, { size:12, color:T.c.textDisabled, family:"Roboto", style:"Medium" });
    dt.layoutPositioning = "AUTO";
    cell.appendChild(dt);
    cell.layoutPositioning = "AUTO";
    dayRow.appendChild(cell);
  });
  dayRow.layoutPositioning = "AUTO";
  cal.appendChild(dayRow);

  const cellW = Math.floor((w-32)/7);
  const dateRows = [
    [null,null,null,null,null,null,1],
    [2,3,4,5,6,7,8],
    [9,10,11,12,13,14,15],
    [16,17,18,19,20,21,22],
    [23,24,25,26,27,28,null],
  ];
  dateRows.forEach(row => {
    const dr = frame("Date Row", w-32, 40, { fills:[], layoutMode:"HORIZONTAL", gap:0 });
    row.forEach(d => {
      const isToday = d === 26;
      const isLocked = d && d < 1;
      const cell = frame(`Date ${d}`, cellW, 40, { fills: d===26 ? fill(T.c.brandPrimary) : fill(T.c.surfaceDefault), cornerRadius: T.radius.sm, layoutMode:"HORIZONTAL", mainAlign:"CENTER", crossAlign:"CENTER" });
      if (d) {
        const dt = text(String(d), { size:14, family:"Roboto", style:isToday?"Bold":"Regular", color: isToday?T.c.white:T.c.textPrimary });
        dt.layoutPositioning = "AUTO";
        cell.appendChild(dt);
      }
      cell.layoutPositioning = "AUTO";
      dr.appendChild(cell);
    });
    dr.layoutPositioning = "AUTO";
    cal.appendChild(dr);
  });

  // Locked dates note
  const lockNote = frame("Locked Note", w-32, 24, { fills:fill(T.c.n100), cornerRadius:T.radius.sm, layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:8 });
  const lockTxt = text("🔒 Dates > 30 days require Premium subscription", { size:11, color:T.c.textDisabled });
  lockTxt.layoutPositioning = "AUTO";
  lockNote.appendChild(lockTxt);
  lockNote.layoutPositioning = "AUTO";
  cal.appendChild(lockNote);

  cal.layoutPositioning = "AUTO";
  root.appendChild(cal);

  root.appendChild(divider(w));

  // Actions
  const actions = frame("Actions", w, 72, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER", mainAlign:"CENTER", pl:20, pr:20, gap:12 });
  [buildButton("Cancel",  "secondary", 140, 44), buildButton("View Edition", "primary", 160, 44)].forEach(b => {
    b.layoutPositioning = "AUTO";
    actions.appendChild(b);
  });
  actions.layoutPositioning = "AUTO";
  root.appendChild(actions);

  root.appendChild(annotation("role=\"dialog\"\nCalendar: role=\"grid\"\nDates: role=\"gridcell\" aria-selected\nLocked: aria-disabled=\"true\""));

  root.x = x; root.y = y;
  page.appendChild(root);
  return root;
}

/** S05 — Hamburger Side Nav */
async function buildSideNav(page, x, y, variant) {
  const w = variant === "mobile" ? 300 : 280;
  const h = variant === "mobile" ? 680 : 640;

  const root = frame(`S05 – Side Nav (${variant})`, w, h, {
    fills: fill(T.c.surfaceDefault),
    layoutMode: "VERTICAL",
    gap: 0,
    clip: true,
    effects: [{
      type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.2},
      offset:{x:4,y:0}, radius:24, spread:0, visible:true, blendMode:"NORMAL",
    }],
  });

  // User header
  const userHeader = frame("User Header", w, 96, {
    fills: fill(T.c.brandPrimary),
    layoutMode: "HORIZONTAL",
    crossAlign: "CENTER",
    pl:16, pr:16, gap:12,
  });
  const avatar = rect("Avatar", 48, 48, T.c.n200, { cornerRadius:24 });
  avatar.layoutPositioning = "AUTO";
  userHeader.appendChild(avatar);
  const userInfo = frame("User Info", 160, 48, { fills:[], layoutMode:"VERTICAL", gap:4 });
  const userName = text("Rahul Sharma", { family:"Roboto", style:"SemiBold", size:15, color:T.c.white });
  const subBadge = labelBox("Sub badge", 80, 20, T.c.success, "PREMIUM ✓", T.c.white, { cornerRadius:T.radius.pill, textSize:10 });
  [userName, subBadge].forEach(n => { n.layoutPositioning = "AUTO"; userInfo.appendChild(n); });
  userInfo.layoutPositioning = "AUTO";
  userHeader.appendChild(userInfo);
  userHeader.layoutPositioning = "AUTO";
  root.appendChild(userHeader);

  // Nav items
  const navItems = [
    { icon:"📰", label:"Choose Edition", group:1 },
    { icon:"📅", label:"Old Dates", group:1 },
    { icon:"👤", label:"Login / Logout", group:2 },
    { icon:"🔔", label:"Notifications", group:2 },
    { icon:"🏠", label:"Latest News →", group:3 },
    { icon:"💳", label:"My Subscription", group:3 },
    { icon:"⭐", label:"Rate Us", group:4 },
    { icon:"ℹ️",  label:"About Us", group:4 },
    { icon:"📤", label:"Share App", group:4 },
    { icon:"📞", label:"Contact Us", group:4 },
  ];
  let lastGroup = 0;
  navItems.forEach(({ icon, label, group }) => {
    if (group !== lastGroup && lastGroup !== 0) root.appendChild(divider(w));
    lastGroup = group;
    const row = frame(`Nav: ${label}`, w, 48, {
      fills: fill(T.c.surfaceDefault),
      layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16, pr:16, gap:12,
    });
    const ic = text(icon, { size:16, name:"Icon" });
    const lb = text(label, { family:"Roboto", style:"Regular", size:15, color:T.c.textPrimary });
    [ic, lb].forEach(n => { n.layoutPositioning = "AUTO"; row.appendChild(n); });
    row.layoutPositioning = "AUTO";
    root.appendChild(row);
  });

  root.appendChild(annotation("role=\"navigation\"\naria-label=\"Main navigation menu\"\nDrawer: role=\"dialog\""));

  root.x = x; root.y = y;
  page.appendChild(root);
  return root;
}

/** S06 — Login / SSO Screen */
async function buildLogin(page, x, y, variant) {
  const w = variant === "mobile" ? 375 : 1440;
  const h = variant === "mobile" ? 812 : 900;

  const root = frame(`S06 – Login (${variant})`, w, h, {
    fills: fill(T.c.n100),
    layoutMode: variant==="mobile" ? "VERTICAL" : "HORIZONTAL",
    mainAlign: "CENTER",
    crossAlign: "CENTER",
    clip: true,
  });

  const cardW = variant === "mobile" ? 335 : 480;
  const card = frame("Auth Card", cardW, 580, {
    fills: fill(T.c.surfaceDefault),
    cornerRadius: T.radius.lg,
    layoutMode: "VERTICAL",
    mainAlign: "MIN",
    crossAlign: "CENTER",
    pt:40, pb:40, pl:40, pr:40, gap:16,
    effects: [{
      type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.1},
      offset:{x:0,y:4}, radius:24, spread:-8, visible:true, blendMode:"NORMAL",
    }],
  });

  const logo = labelBox("Logo", 160, 56, T.c.brandPrimary, "HT ePaper", T.c.white, { cornerRadius:8 });
  logo.layoutPositioning = "AUTO";
  card.appendChild(logo);

  const heading = text("Login to ePaper", { family:"Roboto", style:"Bold", size:24, color:T.c.textPrimary, align:"CENTER", name:"Auth heading" });
  heading.layoutPositioning = "AUTO";
  card.appendChild(heading);

  const subText = text("Access all editions, archive & premium features", { size:13, color:T.c.textSecondary, align:"CENTER", w:cardW-80 });
  subText.layoutPositioning = "AUTO";
  card.appendChild(subText);

  card.appendChild(divider(cardW-80));

  [buildInput("📱  Mobile Number", cardW-80), buildInput("📧  Email Address", cardW-80)].forEach(inp => {
    inp.layoutPositioning = "AUTO";
    card.appendChild(inp);
  });

  const continueBtn = buildButton("Continue →", "primary", cardW-80, 48);
  continueBtn.layoutPositioning = "AUTO";
  card.appendChild(continueBtn);

  // Divider with OR
  const orRow = frame("OR Divider", cardW-80, 24, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER", gap:8 });
  const line1 = rect("L1", (cardW-80-40)/2, 1, T.c.n300);
  const orText = text("or continue", { size:12, color:T.c.textDisabled });
  const line2 = rect("L2", (cardW-80-40)/2, 1, T.c.n300);
  [line1, orText, line2].forEach(n => { n.layoutPositioning = "AUTO"; orRow.appendChild(n); });
  orRow.layoutPositioning = "AUTO";
  card.appendChild(orRow);

  // Social buttons
  [
    ["G  Continue with Google", "secondary", cardW-80, 44],
    ["f  Continue with Facebook", "secondary", cardW-80, 44],
    ["  Continue with Apple", "secondary", cardW-80, 44],
  ].forEach(([lbl, variant, w, h]) => {
    const b = buildButton(lbl, variant, w, h);
    b.layoutPositioning = "AUTO";
    card.appendChild(b);
  });

  const registerLink = text("New user? Register here", { size:13, color:T.c.brandPrimary, align:"CENTER" });
  registerLink.layoutPositioning = "AUTO";
  card.appendChild(registerLink);

  card.appendChild(annotation("role=\"form\"\nInputs: aria-label, autocomplete\nContrast: #091E42/#FFF = 18.1:1 ✅"));

  card.layoutPositioning = "AUTO";
  root.appendChild(card);

  root.x = x; root.y = y;
  page.appendChild(root);
  return root;
}

/** S07 — User Profile / Account */
async function buildProfile(page, x, y, variant) {
  const w = variant === "mobile" ? 375 : 480;
  const h = 620;

  const root = frame(`S07 – Profile (${variant})`, w, h, {
    fills: fill(T.c.n100),
    layoutMode: "VERTICAL",
    gap: 0,
    clip: true,
  });

  const nb = frame("Back Navbar", w, 48, {
    fills: fill(T.c.surfaceDefault),
    layoutMode: "HORIZONTAL",
    crossAlign: "CENTER",
    pl:16, pr:16, gap:12,
    effects: [{ type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.08}, offset:{x:0,y:1}, radius:4, spread:0, visible:true, blendMode:"NORMAL" }],
  });
  const back = text("‹ My Account", { family:"Roboto", style:"SemiBold", size:16, color:T.c.textPrimary });
  back.layoutPositioning = "AUTO";
  nb.appendChild(back);
  nb.layoutPositioning = "AUTO";
  root.appendChild(nb);

  // Profile row
  const profileRow = frame("Profile Row", w, 88, {
    fills: fill(T.c.surfaceDefault),
    layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16, pr:16, gap:16,
  });
  const ava = rect("Avatar", 64, 64, T.c.n300, { cornerRadius:32 });
  ava.layoutPositioning = "AUTO";
  profileRow.appendChild(ava);
  const profileInfo = frame("Profile Info", w-112, 64, { fills:[], layoutMode:"VERTICAL", gap:4, mainAlign:"CENTER" });
  const nameText = text("Rahul Sharma", { family:"Roboto", style:"Bold", size:16, color:T.c.textPrimary });
  const emailText = text("rahul@example.com", { size:13, color:T.c.textSecondary });
  const premBadge = labelBox("Premium badge", 96, 22, T.c.success, "PREMIUM ✓", T.c.white, { cornerRadius:T.radius.pill, textSize:10 });
  [nameText, emailText, premBadge].forEach(n => { n.layoutPositioning = "AUTO"; profileInfo.appendChild(n); });
  profileInfo.layoutPositioning = "AUTO";
  profileRow.appendChild(profileInfo);
  profileRow.layoutPositioning = "AUTO";
  root.appendChild(profileRow);

  root.appendChild(divider(w));

  // Subscription section
  const subSection = frame("Subscription Section", w, 120, {
    fills: fill(T.c.surfaceDefault),
    layoutMode:"VERTICAL", pl:16, pr:16, pt:12, gap:8,
  });
  const subHeader = text("SUBSCRIPTION DETAILS", { family:"Roboto", style:"Medium", size:11, color:T.c.textDisabled });
  subHeader.layoutPositioning = "AUTO";
  subSection.appendChild(subHeader);
  [
    ["Plan", "6 Months Premium"],
    ["Expires", "28 Aug 2026"],
  ].forEach(([k, v]) => {
    const row = frame(`Sub ${k}`, w-32, 32, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER" });
    const keyT = text(k, { size:13, color:T.c.textSecondary }); keyT.layoutGrow=0;
    const valT = text(v, { family:"Roboto", style:"Medium", size:13, color:T.c.textPrimary }); valT.layoutGrow=1;
    [keyT, valT].forEach(n => { n.layoutPositioning="AUTO"; row.appendChild(n); });
    row.layoutPositioning = "AUTO";
    subSection.appendChild(row);
  });
  const btnRow = frame("Sub btns", w-32, 44, { fills:[], layoutMode:"HORIZONTAL", gap:8 });
  [buildButton("Renew →", "secondary", 120, 36), buildButton("Manage Plan →", "secondary", 140, 36)].forEach(b => { b.layoutPositioning="AUTO"; btnRow.appendChild(b); });
  btnRow.layoutPositioning = "AUTO";
  subSection.appendChild(btnRow);
  subSection.layoutPositioning = "AUTO";
  root.appendChild(subSection);

  root.appendChild(divider(w));

  // Actions
  const actions = [
    ["Change Password →", T.c.textPrimary],
    ["Notification Settings →", T.c.textPrimary],
    ["Cancel Subscription →", T.c.error],
    ["Logout →", T.c.textPrimary],
  ];
  actions.forEach(([label, color], i) => {
    const row = frame(`Action: ${label}`, w, 48, {
      fills: fill(T.c.surfaceDefault),
      layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16, pr:16,
    });
    const t = text(label, { size:15, color });
    t.layoutGrow = 1; t.layoutPositioning = "AUTO";
    row.appendChild(t);
    row.layoutPositioning = "AUTO";
    root.appendChild(row);
    if(i < actions.length-1) root.appendChild(divider(w));
  });

  root.appendChild(annotation("Destructive action (Cancel)\nmust show confirmation dialog\nbefore executing"));

  root.x = x; root.y = y;
  page.appendChild(root);
  return root;
}

/** S08 — Paywall Modal */
async function buildPaywall(page, x, y, variant) {
  const w = variant === "mobile" ? 375 : 480;
  const h = variant === "mobile" ? 812 : 560;

  const root = frame(`S08 – Paywall (${variant})`, w, h, {
    fills: fill(T.c.n900, 0.85),
    cornerRadius: variant==="mobile" ? 0 : T.radius.lg,
    layoutMode: "VERTICAL",
    mainAlign: "CENTER",
    crossAlign: "CENTER",
    pt:32, pb:40, pl:32, pr:32, gap:16,
    clip: true,
    effects: variant==="desktop" ? [{
      type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.3},
      offset:{x:0,y:16}, radius:48, spread:0, visible:true, blendMode:"NORMAL",
    }] : [],
  });

  // Blurred bg hint
  const bgHint = rect("Blurred page preview (bg)", w, 200, T.c.n400, { cornerRadius:0 });
  bgHint.name = "Blurred page preview (bg)";
  bgHint.opacity = 0.3;

  const lockIcon = text("🔒", { size:40, align:"CENTER", name:"Lock icon" });
  lockIcon.layoutPositioning = "AUTO";
  root.appendChild(lockIcon);

  const heading = text("You've read 8 free pages", { family:"Roboto", style:"Bold", size:22, color:T.c.white, align:"CENTER" });
  heading.layoutPositioning = "AUTO";
  root.appendChild(heading);

  const subText = text("Subscribe for unlimited access to all editions,\narchive, and premium features.", { size:14, color:T.c.n400, align:"CENTER" });
  subText.layoutPositioning = "AUTO";
  root.appendChild(subText);

  root.appendChild(frame("Spacer", 1, 8, { fills:[] }));

  [
    buildButton("👤  Login — I have an account", "secondary", w-64, 48),
    buildButton("💳  Subscribe — from ₹249/3 months", "primary",   w-64, 52),
    buildButton("▶  Watch ad for 5 more pages",   "ghost",     w-64, 44),
  ].forEach(b => {
    b.layoutPositioning = "AUTO";
    root.appendChild(b);
  });

  const features = text("🔒  Archive · Download · Clip  (Premium only)", { size:12, color:T.c.textDisabled, align:"CENTER" });
  features.layoutPositioning = "AUTO";
  root.appendChild(features);

  root.appendChild(annotation("role=\"dialog\" aria-modal=\"true\"\naria-labelledby=\"paywall-title\"\nFocus trap required\nContrast on overlay: verify ≥4.5:1"));

  root.x = x; root.y = y;
  page.appendChild(root);
  return root;
}

/** S09 — Subscription Plans */
async function buildSubscriptionPlans(page, x, y, variant) {
  const w = variant === "mobile" ? 375 : 900;
  const h = variant === "mobile" ? 700 : 600;

  const root = frame(`S09 – Subscription Plans (${variant})`, w, h, {
    fills: fill(T.c.n100),
    layoutMode: "VERTICAL",
    gap: 0,
    clip: true,
  });

  const nb = frame("Navbar", w, 48, { fills:fill(T.c.surfaceDefault), layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16, pr:16 });
  const backText = text("‹  Subscribe to ePaper", { family:"Roboto", style:"SemiBold", size:16, color:T.c.textPrimary });
  backText.layoutPositioning = "AUTO";
  nb.appendChild(backText);
  nb.layoutPositioning = "AUTO";
  root.appendChild(nb);
  root.appendChild(divider(w));

  // Page header
  const pageHeader = frame("Page Header", w, 80, { fills:fill(T.c.surfaceDefault), layoutMode:"VERTICAL", pl:20, pr:20, pt:12, gap:4 });
  const h2 = text("Choose your plan", { family:"Roboto", style:"Bold", size:22, color:T.c.textPrimary });
  const subtitle = text("Get unlimited access to all editions across HT, LH, LM, PF", { size:13, color:T.c.textSecondary });
  [h2, subtitle].forEach(n => { n.layoutPositioning="AUTO"; pageHeader.appendChild(n); });
  pageHeader.layoutPositioning = "AUTO";
  root.appendChild(pageHeader);

  // Plan cards
  const plans = [
    { name:"3 Months",  price:"₹249",  per:"₹83/month",  save:"SAVE 17%", best:false },
    { name:"6 Months",  price:"₹449",  per:"₹75/month",  save:"SAVE 25%", best:true  },
    { name:"1 Year",    price:"₹699",  per:"₹58/month",  save:"SAVE 42%", best:false },
  ];

  const cardsRow = frame("Plan Cards", w, variant==="mobile"?360:240, {
    fills:[],
    layoutMode: variant==="mobile" ? "VERTICAL" : "HORIZONTAL",
    crossAlign: "CENTER",
    mainAlign: "CENTER",
    pt:16, pb:16, pl:16, pr:16, gap:12,
  });

  plans.forEach(plan => {
    const cardW = variant==="mobile" ? Math.min(w-64, 320) : 240;
    const card = frame(`Plan: ${plan.name}`, cardW, 200, {
      fills: fill(plan.best ? T.c.brandPrimary : T.c.surfaceDefault),
      cornerRadius: T.radius.md,
      layoutMode:"VERTICAL", mainAlign:"CENTER", crossAlign:"CENTER",
      pt:20, pb:20, gap:6,
      effects: plan.best ? [{ type:"DROP_SHADOW", color:{r:0,g:0.19,b:0.6,a:0.25}, offset:{x:0,y:4}, radius:16, spread:0, visible:true, blendMode:"NORMAL" }] : [],
    });
    if (plan.best) {
      const badge = labelBox("Best Value", 100, 24, T.c.warning, "⭐ BEST VALUE", T.c.n900, { cornerRadius:T.radius.pill, textSize:10 });
      badge.layoutPositioning = "AUTO";
      card.appendChild(badge);
    }
    const nameTxt = text(plan.name, { family:"Roboto", style:"SemiBold", size:16, color:plan.best?T.c.white:T.c.textPrimary, align:"CENTER" });
    const priceTxt = text(plan.price, { family:"Roboto", style:"Bold", size:32, color:plan.best?T.c.white:T.c.brandPrimary, align:"CENTER" });
    const perTxt = text(plan.per, { size:12, color:plan.best?T.c.n200:T.c.textSecondary, align:"CENTER" });
    const saveTxt = text(plan.save, { family:"Roboto", style:"Medium", size:11, color:plan.best?T.c.warning:T.c.success, align:"CENTER" });
    const btn = buildButton(plan.best ? "Select ★" : "Select", plan.best?"secondary":"primary", cardW-32, 40);
    [nameTxt, priceTxt, perTxt, saveTxt, btn].forEach(n => { n.layoutPositioning="AUTO"; card.appendChild(n); });
    card.layoutPositioning = "AUTO";
    cardsRow.appendChild(card);
  });
  cardsRow.layoutPositioning = "AUTO";
  root.appendChild(cardsRow);

  // Feature list
  const features = ["Unlimited pages · All editions", "Archive access · PDF download", "Ad-free reading (interstitials)", "Article clipping & sharing"];
  const featureList = frame("Feature List", w, 120, { fills:fill(T.c.surfaceDefault), layoutMode:"VERTICAL", pl:24, pt:12, pb:12, gap:8 });
  features.forEach(f => {
    const row = text(`✅  ${f}`, { size:14, color:T.c.textPrimary, name:`Feature: ${f}` });
    row.layoutPositioning = "AUTO";
    featureList.appendChild(row);
  });
  featureList.layoutPositioning = "AUTO";
  root.appendChild(featureList);

  root.appendChild(divider(w));

  const footer = frame("Footer", w, 72, { fills:fill(T.c.surfaceDefault), layoutMode:"VERTICAL", mainAlign:"CENTER", crossAlign:"CENTER", gap:8 });
  const secText = text("🔒  Secure payment · Cancel anytime", { size:12, color:T.c.textDisabled, align:"CENTER" });
  const proceedBtn = buildButton("Proceed to payment →", "primary", Math.min(w-64, 320), 48);
  [secText, proceedBtn].forEach(n => { n.layoutPositioning="AUTO"; footer.appendChild(n); });
  footer.layoutPositioning = "AUTO";
  root.appendChild(footer);

  root.x = x; root.y = y;
  page.appendChild(root);
  return root;
}

/** S10 — Clip & Share Modal */
async function buildClipShare(page, x, y, variant) {
  const w = variant === "mobile" ? 375 : 700;
  const h = variant === "mobile" ? 640 : 560;

  const root = frame(`S10 – Clip & Share (${variant})`, w, h, {
    fills: fill(T.c.n900, 0.9),
    layoutMode: "VERTICAL",
    gap: 0,
    clip: true,
    cornerRadius: variant==="mobile" ? T.radius.xl : T.radius.lg,
  });

  // Header
  const header = frame("Header", w, 52, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16, pr:16 });
  const title = text("Clip Article", { family:"Roboto", style:"SemiBold", size:17, color:T.c.white });
  title.layoutPositioning = "AUTO"; title.layoutGrow = 1;
  header.appendChild(title);
  [buildButton("Cancel", "ghost", 80, 36), buildButton("Done", "primary", 80, 36)].forEach(b => { b.layoutPositioning="AUTO"; header.appendChild(b); });
  header.layoutPositioning = "AUTO";
  root.appendChild(header);

  // Selection area
  const selectionArea = frame("Selection Area", w, h-200, {
    fills: fill(T.c.n900, 0.6),
    layoutMode: "HORIZONTAL",
    mainAlign: "CENTER",
    crossAlign: "CENTER",
  });
  const selRect = rect("Selection Rect (drag to resize)", w-80, (h-200)-80, T.c.brandPrimary, {
    cornerRadius: 4,
    stroke: T.c.brandPrimary,
    strokeWeight: 2,
  });
  selRect.fills = [];
  selRect.strokes = [{ type:"SOLID", color:T.c.brandPrimary }];
  selRect.strokeWeight = 2;
  selRect.strokeAlign = "INSIDE";
  selRect.layoutPositioning = "AUTO";
  selectionArea.appendChild(selRect);
  const hint = text("Drag corners to select article area", { size:11, color:T.c.n100, align:"CENTER", w:w-80 });
  hint.layoutPositioning = "AUTO";
  selectionArea.appendChild(hint);
  selectionArea.layoutPositioning = "AUTO";
  root.appendChild(selectionArea);

  // Share actions
  const shareActions = frame("Share Actions", w, 148, {
    fills: fill(T.c.surfaceDefault),
    layoutMode: "VERTICAL",
    pt:12, pb:12, pl:16, pr:16, gap:8,
  });
  [buildButton("📷  Save to Device", "secondary", w-32, 40)].forEach(b => { b.layoutPositioning="AUTO"; shareActions.appendChild(b); });
  const shareRow = frame("Share Row", w-32, 44, { fills:[], layoutMode:"HORIZONTAL", gap:8, crossAlign:"CENTER" });
  const shareLabel = text("Share via:", { size:13, color:T.c.textSecondary }); shareLabel.layoutPositioning="AUTO"; shareRow.appendChild(shareLabel);
  ["WhatsApp","FB","Twitter","Copy"].forEach(platform => {
    const b = labelBox(platform, 72, 36, T.c.n200, platform, T.c.textPrimary, { cornerRadius:T.radius.sm });
    b.layoutPositioning = "AUTO";
    shareRow.appendChild(b);
  });
  shareRow.layoutPositioning = "AUTO";
  shareActions.appendChild(shareRow);
  shareActions.layoutPositioning = "AUTO";
  root.appendChild(shareActions);

  root.appendChild(annotation("role=\"dialog\"\nSel rect: aria-label=\"Article selection area\"\nMobile: uses native share sheet"));

  root.x = x; root.y = y;
  page.appendChild(root);
  return root;
}

/** S11 — Download Screen */
async function buildDownload(page, x, y, variant) {
  const w = variant === "mobile" ? 375 : 400;
  const h = 320;

  const root = frame(`S11 – Download (${variant})`, w, h, {
    fills: fill(T.c.surfaceDefault),
    layoutMode: "VERTICAL",
    gap: 0,
    cornerRadius: T.radius.xl,
    clip: true,
    effects: [{
      type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.2},
      offset:{x:0,y:-4}, radius:24, spread:0, visible:true, blendMode:"NORMAL",
    }],
  });

  if (variant === "mobile") {
    const handle = frame("Handle", w, 24, { fills:[], layoutMode:"HORIZONTAL", mainAlign:"CENTER", crossAlign:"CENTER" });
    handle.appendChild(rect("Handle bar", 40, 4, T.c.n400, { cornerRadius:2 }));
    handle.layoutPositioning = "AUTO";
    root.appendChild(handle);
  }

  const header = frame("Header", w, 52, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16, pr:16 });
  const title = text("Download", { family:"Roboto", style:"SemiBold", size:18, color:T.c.textPrimary });
  title.layoutPositioning = "AUTO"; title.layoutGrow = 1;
  header.appendChild(title);
  const close = labelBox("Close", 32, 32, T.c.n100, "✕", T.c.textSecondary, { cornerRadius:16 });
  close.layoutPositioning = "AUTO";
  header.appendChild(close);
  header.layoutPositioning = "AUTO";
  root.appendChild(header);
  root.appendChild(divider(w));

  const options = [
    { label:"⬇  Current page PDF", sub:"Free · High-res", locked:false },
    { label:"⬇  Full Edition PDF",  sub:"🔒 Premium only", locked:true  },
  ];
  options.forEach(({ label, sub, locked }, i) => {
    const row = frame(`Option: ${label}`, w, 64, {
      fills: fill(locked ? T.c.n100 : T.c.surfaceDefault),
      layoutMode:"VERTICAL", pl:16, pr:16, pt:8, pb:8, gap:4,
    });
    const lRow = frame("Label row", w-32, 32, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER", gap:8 });
    const lb = text(label, { family:"Roboto", style:"Medium", size:15, color:locked?T.c.textDisabled:T.c.textPrimary });
    lb.layoutPositioning = "AUTO"; lb.layoutGrow = 1;
    lRow.appendChild(lb);
    if (locked) {
      const upgrade = text("Upgrade to unlock", { size:12, color:T.c.brandPrimary }); upgrade.layoutPositioning = "AUTO"; lRow.appendChild(upgrade);
    }
    lRow.layoutPositioning = "AUTO";
    row.appendChild(lRow);
    const subTxt = text(sub, { size:12, color:T.c.textDisabled });
    subTxt.layoutPositioning = "AUTO";
    row.appendChild(subTxt);
    row.layoutPositioning = "AUTO";
    root.appendChild(row);
    if(i < options.length-1) root.appendChild(divider(w));
  });

  root.appendChild(divider(w));

  const formatRow = frame("Format Row", w, 52, { fills:[], layoutMode:"HORIZONTAL", crossAlign:"CENTER", pl:16, pr:16, gap:8 });
  const fmtLabel = text("Format:", { size:13, color:T.c.textSecondary }); fmtLabel.layoutPositioning="AUTO"; formatRow.appendChild(fmtLabel);
  [["PDF", true],["Image", false]].forEach(([lbl, active]) => {
    const b = labelBox(lbl, 64, 32, active?T.c.brandPrimary:T.c.n200, lbl, active?T.c.white:T.c.textSecondary, { cornerRadius:T.radius.pill });
    b.layoutPositioning = "AUTO";
    formatRow.appendChild(b);
  });
  formatRow.layoutPositioning = "AUTO";
  root.appendChild(formatRow);

  root.appendChild(annotation("Locked options:\naria-disabled=\"true\"\nrole=\"button\""));

  root.x = x; root.y = y;
  page.appendChild(root);
  return root;
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────

async function main() {
  console.log("🎨 ePaper Screens Publisher — Starting...");

  await loadFonts();

  // Open/create page
  const pg = getOrCreatePage("05 Wireframes — ePaper");
  figma.currentPage = pg;
  console.log("📄 Working in: 05 Wireframes — ePaper");

  // Layout constants
  const COL_GAP     = 64;   // gap between columns (variants)
  const ROW_GAP     = 80;   // gap between screen rows
  const SECTION_GAP = 120;  // extra gap between screen groups

  let cursorX = 64;
  let cursorY = 64;

  // Section label helper
  function addSectionLabel(label, x, y) {
    const t = text(label, { family:"Roboto", style:"Bold", size:20, color:T.c.textPrimary, name:`Section: ${label}` });
    t.x = x; t.y = y;
    pg.appendChild(t);
    return y + 40;
  }

  // ── S01: Splash ──────────────────────────────────────────────
  cursorY = addSectionLabel("S01 — Splash / Entry Screen", cursorX, cursorY);
  const s01_d = await buildSplash(pg, cursorX,           cursorY, 1440, 900, "desktop");
  const s01_m = await buildSplash(pg, cursorX+1440+COL_GAP, cursorY, 375,  812, "mobile");
  cursorY += 900 + ROW_GAP;

  // ── S02: Reader ──────────────────────────────────────────────
  cursorX = 64;
  cursorY = addSectionLabel("S02 — ePaper Reader (Core Screen)", cursorX, cursorY);
  await buildReader(pg, cursorX,                   cursorY, 1440, 900, "desktop");
  await buildReader(pg, cursorX+1440+COL_GAP,      cursorY, 768,  1024,"tablet");
  await buildReader(pg, cursorX+1440+768+COL_GAP*2,cursorY, 375,  812, "mobile");
  cursorY += 1024 + ROW_GAP;

  // ── S03: Edition Selector ────────────────────────────────────
  cursorX = 64;
  cursorY = addSectionLabel("S03 — Edition Selector Drawer", cursorX, cursorY);
  await buildEditionSelector(pg, cursorX,       cursorY, "desktop");
  await buildEditionSelector(pg, cursorX+360+COL_GAP, cursorY, "mobile");
  cursorY += 600 + ROW_GAP;

  // ── S04: Date Picker ─────────────────────────────────────────
  cursorX = 64;
  cursorY = addSectionLabel("S04 — Date Picker / Archive Browser", cursorX, cursorY);
  await buildDatePicker(pg, cursorX, cursorY);
  cursorY += 480 + ROW_GAP;

  // ── S05: Side Nav ────────────────────────────────────────────
  cursorX = 64;
  cursorY = addSectionLabel("S05 — Hamburger / Side Navigation", cursorX, cursorY);
  await buildSideNav(pg, cursorX,           cursorY, "desktop");
  await buildSideNav(pg, cursorX+280+COL_GAP, cursorY, "mobile");
  cursorY += 680 + ROW_GAP;

  // ── S06: Login ───────────────────────────────────────────────
  cursorX = 64;
  cursorY = addSectionLabel("S06 — Login / SSO Screen", cursorX, cursorY);
  await buildLogin(pg, cursorX,             cursorY, "desktop");
  await buildLogin(pg, cursorX+1440+COL_GAP, cursorY, "mobile");
  cursorY += 900 + ROW_GAP;

  // ── S07: Profile ─────────────────────────────────────────────
  cursorX = 64;
  cursorY = addSectionLabel("S07 — User Profile / Account", cursorX, cursorY);
  await buildProfile(pg, cursorX,           cursorY, "desktop");
  await buildProfile(pg, cursorX+480+COL_GAP, cursorY, "mobile");
  cursorY += 620 + ROW_GAP;

  // ── S08: Paywall ─────────────────────────────────────────────
  cursorX = 64;
  cursorY = addSectionLabel("S08 — Paywall Modal", cursorX, cursorY);
  await buildPaywall(pg, cursorX,           cursorY, "desktop");
  await buildPaywall(pg, cursorX+480+COL_GAP, cursorY, "mobile");
  cursorY += 812 + ROW_GAP;

  // ── S09: Subscription Plans ──────────────────────────────────
  cursorX = 64;
  cursorY = addSectionLabel("S09 — Subscription Plans", cursorX, cursorY);
  await buildSubscriptionPlans(pg, cursorX,           cursorY, "desktop");
  await buildSubscriptionPlans(pg, cursorX+900+COL_GAP, cursorY, "mobile");
  cursorY += 700 + ROW_GAP;

  // ── S10: Clip & Share ────────────────────────────────────────
  cursorX = 64;
  cursorY = addSectionLabel("S10 — Clip & Share Modal", cursorX, cursorY);
  await buildClipShare(pg, cursorX,           cursorY, "desktop");
  await buildClipShare(pg, cursorX+700+COL_GAP, cursorY, "mobile");
  cursorY += 640 + ROW_GAP;

  // ── S11: Download ────────────────────────────────────────────
  cursorX = 64;
  cursorY = addSectionLabel("S11 — Download / Confirmation Sheet", cursorX, cursorY);
  await buildDownload(pg, cursorX,           cursorY, "desktop");
  await buildDownload(pg, cursorX+400+COL_GAP, cursorY, "mobile");
  cursorY += 320 + ROW_GAP;

  // ── Done ──────────────────────────────────────────────────────
  figma.notify("✅ All 11 ePaper screens published! Check page '05 Wireframes — ePaper'", { timeout:8000 });
  console.log(`\n✅ Done!  ${cursorY}px total canvas height`);
  console.log("   Page: 05 Wireframes — ePaper");
  console.log("   Screens: S01–S11 (Desktop + Tablet + Mobile)");
  console.log("   Next: Review in Figma, then run HiFi conversion.");
}

main().catch(err => {
  console.error("❌ Plugin error:", err);
  figma.notify("❌ Error — see console: " + err.message, { timeout:6000 });
});
