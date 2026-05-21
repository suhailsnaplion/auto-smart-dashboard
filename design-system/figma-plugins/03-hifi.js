/**
 * Figma Plugin — Step 3: ePaper High-Fidelity Publisher
 * Run AFTER 02-wireframes.js (and after user approves wireframes)
 * Plugins → Development → Run Script → paste this file
 *
 * Converts each wireframe to high-fidelity using design system tokens.
 * Applies: colours · typography · spacing · elevation · components
 */

// ─────────────────────────────────────────────────────────────
// TOKEN REFERENCES (must match 01-design-system.js)
// ─────────────────────────────────────────────────────────────

const DS = {
  colors: {
    primary:     { r:0,     g:0.322, b:0.8   },
    primaryDark: { r:0,     g:0.235, b:0.588 },
    secondary:   { r:0.957, g:0.961, b:0.969 },
    white:       { r:1,     g:1,     b:1     },
    surface:     { r:1,     g:1,     b:1     },
    surfaceRaised:{ r:0.98, g:0.98,  b:0.98  },
    neutral100:  { r:0.98,  g:0.98,  b:0.98  },
    neutral200:  { r:0.957, g:0.961, b:0.969 },
    neutral300:  { r:0.922, g:0.925, b:0.941 },
    neutral500:  { r:0.478, g:0.525, b:0.604 },
    neutral700:  { r:0.204, g:0.271, b:0.388 },
    neutral900:  { r:0.035, g:0.118, b:0.259 },
    success:     { r:0.212, g:0.702, b:0.494 },
    warning:     { r:1,     g:0.671, b:0     },
    error:       { r:1,     g:0.337, b:0.188 },
  },
  spacing: { 1:4, 2:8, 3:12, 4:16, 6:24, 8:32, 10:40, 12:48, 16:64 },
  radius:  { sm:4, md:8, lg:12, xl:16, pill:9999 },
  shadow: {
    sm:  [{ type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.10}, offset:{x:0,y:1}, radius:4,  spread:-1, visible:true, blendMode:"NORMAL" }],
    md:  [{ type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.12}, offset:{x:0,y:2}, radius:8,  spread:-2, visible:true, blendMode:"NORMAL" }],
    lg:  [{ type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.14}, offset:{x:0,y:4}, radius:16, spread:-4, visible:true, blendMode:"NORMAL" }],
  },
};

const BREAKPOINTS = [
  { name:"Desktop", w:1440, h:900  },
  { name:"Tablet",  w:768,  h:1024 },
  { name:"Mobile",  w:375,  h:812  },
];

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

async function loadFonts() {
  for (const [family, style] of [
    ["Roboto","Bold"],["Roboto","SemiBold"],["Roboto","Medium"],["Roboto","Regular"],
    ["Georgia","Regular"],["Georgia","Bold"],
  ]) {
    try { await figma.loadFontAsync({ family, style }); } catch(e) { /* skip */ }
  }
}

function fill(color) { return [{ type:"SOLID", color }]; }
function fillAlpha(color, opacity) { return [{ type:"SOLID", color, opacity }]; }

function addText(parent, txt, x, y, size, color, weight, maxW) {
  const t = figma.createText();
  const family = size >= 20 ? "Roboto" : "Roboto";
  t.fontName = { family, style: weight || "Regular" };
  t.fontSize = size;
  t.characters = txt;
  t.fills = fill(color || DS.colors.neutral900);
  t.x = x; t.y = y;
  if (maxW) { t.textAutoResize = "HEIGHT"; t.resize(maxW, t.height); }
  parent.appendChild(t);
  return t;
}

function addBtn(parent, label, x, y, w, h, bgColor, textColor, radius) {
  const btn = figma.createFrame();
  btn.resize(w, h);
  btn.x = x; btn.y = y;
  btn.fills = fill(bgColor || DS.colors.primary);
  btn.cornerRadius = radius || DS.radius.md;
  btn.layoutMode = "HORIZONTAL";
  btn.primaryAxisAlignItems = "CENTER";
  btn.counterAxisAlignItems = "CENTER";
  btn.name = `Button / ${label}`;
  parent.appendChild(btn);
  const t = figma.createText();
  t.fontName = { family:"Roboto", style:"SemiBold" };
  t.fontSize = 14;
  t.characters = label;
  t.fills = fill(textColor || DS.colors.white);
  btn.appendChild(t);
  return btn;
}

function addCard(parent, x, y, w, h, shadow) {
  const card = figma.createFrame();
  card.resize(w, h);
  card.x = x; card.y = y;
  card.fills = fill(DS.colors.white);
  card.cornerRadius = DS.radius.md;
  card.effects = shadow || DS.shadow.md;
  parent.appendChild(card);
  return card;
}

function addNavbar(parent, bpW, isMobile, isTablet) {
  const pad = isMobile ? 16 : isTablet ? 24 : 32;
  const nav = figma.createFrame();
  nav.resize(bpW, 56);
  nav.x = 0; nav.y = 0;
  nav.fills = fill(DS.colors.white);
  nav.effects = DS.shadow.sm;
  nav.name = "Navbar";
  parent.appendChild(nav);

  // Logo placeholder
  const logo = figma.createRectangle();
  logo.resize(isMobile ? 72:96, 28);
  logo.x = pad; logo.y = 14;
  logo.fills = fill(DS.colors.primary);
  logo.cornerRadius = 4;
  logo.name = "Logo";
  nav.appendChild(logo);

  // Edition selector (desktop/tablet)
  if (!isMobile) {
    const ed = figma.createFrame();
    ed.resize(160, 32);
    ed.x = pad + 112; ed.y = 12;
    ed.fills = fill(DS.colors.neutral200);
    ed.cornerRadius = DS.radius.sm;
    ed.name = "Edition Selector";
    parent.appendChild(ed);
  }

  // Menu / hamburger
  const menu = figma.createRectangle();
  menu.resize(isMobile ? 32:40, 32);
  menu.x = bpW - pad - (isMobile ? 32:40); menu.y = 12;
  menu.fills = fill(DS.colors.neutral300);
  menu.cornerRadius = DS.radius.sm;
  menu.name = isMobile ? "Hamburger" : "Nav Actions";
  nav.appendChild(menu);
  return nav;
}

// ─────────────────────────────────────────────────────────────
// PER-SCREEN HIFI BUILDERS
// ─────────────────────────────────────────────────────────────

async function buildScreen01(parent, bp) {
  const isMobile = bp.name === "Mobile";
  parent.fills = fill(DS.colors.neutral100);

  const cx = bp.w / 2;

  // Logo
  const logo = figma.createRectangle();
  const lw = isMobile ? 160 : 240; const lh = isMobile ? 48:72;
  logo.resize(lw, lh);
  logo.x = cx - lw/2; logo.y = bp.h * 0.25;
  logo.fills = fill(DS.colors.primary);
  logo.cornerRadius = DS.radius.sm;
  logo.name = "Brand Logo";
  parent.appendChild(logo);

  // Edition name
  addText(parent, "Hindustan Times — ePaper", cx - 160, logo.y + lh + 24, isMobile ? 16:20, DS.colors.neutral700, "Medium");

  // Skeleton loader card
  const skelW = Math.min(bp.w * 0.7, 560); const skelH = skelW * 1.4;
  const skel = figma.createRectangle();
  skel.resize(skelW, skelH);
  skel.x = cx - skelW/2; skel.y = logo.y + lh + 64;
  skel.fills = fill(DS.colors.neutral300);
  skel.cornerRadius = DS.radius.sm;
  skel.name = "Skeleton Loader — ePaper Page";
  parent.appendChild(skel);

  // Spinner circle
  const spin = figma.createEllipse();
  spin.resize(32, 32);
  spin.x = cx - 16; spin.y = skel.y + skelH + 24;
  spin.fills = fill(DS.colors.primary);
  spin.name = "Loading Spinner";
  parent.appendChild(spin);

  addText(parent, "Loading today's edition...", cx - 90, spin.y + 40, 12, DS.colors.neutral500, "Regular");
}

async function buildScreen02(parent, bp) {
  const isMobile = bp.name === "Mobile";
  const isTablet = bp.name === "Tablet";
  parent.fills = fill(DS.colors.neutral900); // dark reader bg

  addNavbar(parent, bp.w, isMobile, isTablet);

  // Toolbar strip
  const tb = figma.createFrame();
  tb.resize(bp.w, 44);
  tb.x = 0; tb.y = 56;
  tb.fills = fill(DS.colors.neutral800);
  tb.name = "Toolbar";
  parent.appendChild(tb);
  const tools = isMobile ? ["Zoom−","100%","Zoom+","⬇︎","✂"] : ["Zoom−","100%","Zoom+","⟷","⛶","⬇︎","✂","Share"];
  let tx = 8;
  for (const tool of tools) {
    const btn = figma.createRectangle();
    btn.resize(36, 28); btn.x = tx; btn.y = 8;
    btn.fills = fill(DS.colors.neutral700);
    btn.cornerRadius = DS.radius.sm;
    btn.name = `Toolbar/${tool}`;
    tb.appendChild(btn);
    tx += 44;
  }

  // ePaper image area
  const imgY = 100;
  const imgW = isMobile ? bp.w - 16 : bp.w - 120;
  const imgH = bp.h - imgY - 120;
  const imgX = isMobile ? 8 : 60;

  const img = figma.createRectangle();
  img.resize(imgW, imgH);
  img.x = imgX; img.y = imgY;
  img.fills = fill(DS.colors.white);
  img.cornerRadius = DS.radius.sm;
  img.effects = DS.shadow.lg;
  img.name = "ePaper Page Image";
  parent.appendChild(img);

  addText(parent, "Page 1 of 24", imgX + 8, imgY + imgH - 24, 10, DS.colors.neutral500);

  // Prev/Next nav arrows
  if (!isMobile) {
    const prev = figma.createEllipse(); prev.resize(44,44); prev.x = 8; prev.y = imgY + imgH/2 - 22;
    prev.fills = fillAlpha(DS.colors.white, 0.9); prev.name = "Nav / Prev"; parent.appendChild(prev);
    const next = figma.createEllipse(); next.resize(44,44); next.x = bp.w - 52; next.y = imgY + imgH/2 - 22;
    next.fills = fillAlpha(DS.colors.white, 0.9); next.name = "Nav / Next"; parent.appendChild(next);
  }

  // Thumbnail strip
  const strip = figma.createFrame();
  strip.resize(bp.w, 80);
  strip.x = 0; strip.y = bp.h - 80;
  strip.fills = fill(DS.colors.neutral800);
  strip.name = "Thumbnail Strip";
  parent.appendChild(strip);
  for (let i = 0; i < (isMobile ? 5:10); i++) {
    const thumb = figma.createRectangle();
    thumb.resize(48, 64); thumb.x = 8 + i*56; thumb.y = 8;
    thumb.fills = fill(i===2 ? DS.colors.neutral600 : DS.colors.neutral700);
    thumb.cornerRadius = 2;
    if (i===2) { thumb.strokes=[{type:"SOLID",color:DS.colors.primary}]; thumb.strokeWeight=2; }
    thumb.name = `Thumb/${i+1}`;
    strip.appendChild(thumb);
  }
}

async function buildScreen06(parent, bp) {
  const isMobile = bp.name === "Mobile";
  parent.fills = fill(DS.colors.neutral200);

  const cw = isMobile ? bp.w - 32 : 480;
  const cx = bp.w/2 - cw/2;
  const cy = isMobile ? 24 : bp.h/2 - 280;

  const card = addCard(parent, cx, cy, cw, isMobile ? bp.h-48 : 560, DS.shadow.lg);

  const pad = 32;
  let iy = pad;

  // Logo
  const logo = figma.createRectangle();
  logo.resize(96, 32); logo.x = cw/2-48; logo.y = iy;
  logo.fills = fill(DS.colors.primary); logo.cornerRadius = DS.radius.sm;
  card.appendChild(logo);
  iy += 56;

  addText(card, "Sign in to continue", pad, iy, 20, DS.colors.neutral900, "Bold"); iy += 40;

  // SSO buttons
  const ssoProviders = ["Continue with Google","Continue with Apple","Continue with Facebook"];
  for (const provider of ssoProviders) {
    const btn = figma.createFrame();
    btn.resize(cw - pad*2, 44); btn.x = pad; btn.y = iy;
    btn.fills = fill(DS.colors.white);
    btn.cornerRadius = DS.radius.sm;
    btn.effects = DS.shadow.sm;
    btn.name = provider;
    card.appendChild(btn);
    iy += 52;
  }

  // Divider
  const div = figma.createLine();
  div.resize(cw - pad*2, 0); div.x = pad; div.y = iy + 8;
  div.strokes = [{ type:"SOLID", color:DS.colors.neutral300 }];
  div.strokeWeight = 1;
  card.appendChild(div);
  addText(card, "OR", cw/2-8, iy+2, 12, DS.colors.neutral500); iy += 32;

  // Email & password inputs
  for (const [placeholder, type] of [["Email address","email"],["Password","password"]]) {
    const inp = figma.createFrame();
    inp.resize(cw - pad*2, 44); inp.x = pad; inp.y = iy;
    inp.fills = fill(DS.colors.white);
    inp.cornerRadius = DS.radius.sm;
    inp.strokes = [{ type:"SOLID", color:DS.colors.neutral300 }];
    inp.strokeWeight = 1;
    inp.name = `Input / ${type}`;
    card.appendChild(inp);
    addText(card, placeholder, pad + 12, iy + 14, 14, DS.colors.neutral500);
    iy += 52;
  }

  addBtn(card, "Sign In", pad, iy, cw - pad*2, 48, DS.colors.primary, DS.colors.white); iy += 60;
  addText(card, "Forgot password?", pad, iy, 13, DS.colors.primary); iy += 24;
  addText(card, "Don't have an account? Register", pad, iy, 13, DS.colors.neutral500);
}

async function buildScreen08(parent, bp) {
  const isMobile = bp.name === "Mobile";
  parent.fills = fillAlpha(DS.colors.neutral900, 0.7);

  const cw = isMobile ? bp.w - 32:480;
  const cx = bp.w/2 - cw/2;
  const cy = isMobile ? 60 : bp.h/2 - 240;

  const card = addCard(parent, cx, cy, cw, isMobile ? bp.h-80:480, DS.shadow.lg);

  const pad = 32; let iy = pad;

  // Close
  addText(card, "✕", cw - pad + 4, 12, 16, DS.colors.neutral500);

  // Icon
  const icon = figma.createEllipse();
  icon.resize(64,64); icon.x = cw/2-32; icon.y = iy;
  icon.fills = fill(DS.colors.primary);
  card.appendChild(icon);
  iy += 80;

  addText(card, "Unlock Full Access", pad, iy, 22, DS.colors.neutral900, "Bold", cw-pad*2); iy += 40;
  addText(card, "Subscribe to read the complete ePaper with all features.", pad, iy, 14, DS.colors.neutral700, "Regular", cw-pad*2); iy += 48;

  // Benefits
  for (const b of ["✓ Full newspaper — all pages","✓ Offline reading","✓ Clip & share articles"]) {
    addText(card, b, pad, iy, 14, DS.colors.success, "Medium"); iy += 28;
  }
  iy += 16;

  addBtn(card, "Subscribe Now", pad, iy, cw-pad*2, 48, DS.colors.primary, DS.colors.white); iy += 60;
  addText(card, "Already a subscriber? Log In", cw/2-80, iy, 13, DS.colors.primary);
}

// Generic fallback HiFi screen
async function buildGenericHifi(parent, bp, screenId, screenName) {
  const isMobile = bp.name === "Mobile";
  const isTablet = bp.name === "Tablet";
  const pad = isMobile ? 16 : isTablet ? 24 : 48;

  parent.fills = fill(DS.colors.surfaceRaised);
  addNavbar(parent, bp.w, isMobile, isTablet);

  let cy = 80;
  const contentW = bp.w - pad*2;

  // Page heading
  addText(parent, screenName, pad, cy, isMobile ? 20:28, DS.colors.neutral900, "Bold"); cy += isMobile ? 36:48;

  // Content cards
  const cols = isMobile ? 1 : isTablet ? 2 : 3;
  const cardW = Math.floor((contentW - DS.spacing[4]*(cols-1)) / cols);
  const cardH = 160;

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < cols; col++) {
      const card = addCard(parent,
        pad + col*(cardW + DS.spacing[4]),
        cy + row*(cardH + DS.spacing[4]),
        cardW, cardH, DS.shadow.md
      );
      // Card header accent
      const accent = figma.createRectangle();
      accent.resize(cardW, 4); accent.x = 0; accent.y = 0;
      accent.fills = fill(DS.colors.primary);
      accent.cornerRadius = DS.radius.sm;
      card.appendChild(accent);
      addText(card, `${screenName} — Item ${row*cols+col+1}`, DS.spacing[4], DS.spacing[4]+8, 13, DS.colors.neutral700, "Medium");
      addText(card, "Content placeholder for this component", DS.spacing[4], DS.spacing[4]+32, 12, DS.colors.neutral500, "Regular", cardW - DS.spacing[8]);
    }
    cy += cardH + DS.spacing[4];
  }
  cy += DS.spacing[8];

  // CTA
  addBtn(parent, "Primary Action", pad, cy, isMobile ? contentW:200, 48, DS.colors.primary, DS.colors.white);
}

// ─────────────────────────────────────────────────────────────
// SCREEN DISPATCH
// ─────────────────────────────────────────────────────────────

const SCREEN_MAP = {
  "01": buildScreen01,
  "02": buildScreen02,
  "06": buildScreen06,
  "08": buildScreen08,
};

const SCREEN_NAMES = {
  "01":"Splash / Entry","02":"ePaper Reader — Main","03":"Edition Selector",
  "04":"Date Picker / Archive","05":"Hamburger Menu","06":"Login / SSO",
  "07":"User Profile","08":"Paywall Modal","09":"Subscription Plans",
  "10":"Clip & Share","11":"Download Manager","12":"Thumbnail Navigator",
};

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────

async function main() {
  console.log("🎨 ePaper HiFi Publisher — Starting...");
  await loadFonts();

  const hifiPage = figma.root.children.find(p => p.name === "05 Screens — ePaper");
  if (!hifiPage) {
    figma.notify("❌ Page '05 Screens — ePaper' not found. Run 01-design-system.js first.", { timeout:6000 });
    return;
  }
  figma.currentPage = hifiPage;

  const maxW = Math.max(...BREAKPOINTS.map(b => b.w));
  const maxH = Math.max(...BREAKPOINTS.map(b => b.h));
  const COL_GAP = 64;
  const ROW_GAP = 96;
  let count = 0;

  for (const [screenId, screenName] of Object.entries(SCREEN_NAMES)) {
    for (let bpIdx = 0; bpIdx < BREAKPOINTS.length; bpIdx++) {
      const bp = BREAKPOINTS[bpIdx];
      const isMobile = bp.name === "Mobile";
      const frameName = `[HiFi] ${screenId} — ${screenName} / ${bp.name}`;

      // Skip if exists
      if (hifiPage.findAll(n => n.name === frameName && n.type === "FRAME").length > 0) {
        console.log(`  ↩ EXISTS: ${frameName}`); continue;
      }

      const frame = figma.createFrame();
      frame.name = frameName;
      frame.resize(bp.w, bp.h);
      frame.clipsContent = true;
      frame.x = bpIdx * (maxW + COL_GAP);
      frame.y = (parseInt(screenId) - 1) * (maxH + ROW_GAP);

      // Use specialised builder if available, else generic
      const builder = SCREEN_MAP[screenId] || ((p, b) => buildGenericHifi(p, b, screenId, screenName));
      await builder(frame, bp);

      hifiPage.appendChild(frame);
      console.log(`  ✅ ${frameName}`);
      count++;
    }
  }

  figma.viewport.scrollAndZoomIntoView(hifiPage.children);
  figma.notify(`✅ ${count} HiFi frames created across ${Object.keys(SCREEN_NAMES).length} screens.`, { timeout:8000 });
  console.log(`\n✅ Done — ${count} HiFi frames created.`);
}

main().catch(err => {
  console.error("❌ Error:", err);
  figma.notify("❌ " + err.message, { timeout:5000 });
});
