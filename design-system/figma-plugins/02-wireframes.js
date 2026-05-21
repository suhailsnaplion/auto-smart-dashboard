/**
 * Figma Plugin — Step 2: ePaper Wireframe Publisher
 * Run AFTER 01-design-system.js
 * Plugins → Development → Run Script → paste this file
 *
 * Creates wireframe frames for all 12 ePaper screens:
 *  01 Splash/Entry           07 User Profile
 *  02 ePaper Reader Main     08 Paywall Modal
 *  03 Edition Selector       09 Subscription Plans
 *  04 Date Picker/Archive    10 Clip & Share
 *  05 Hamburger Menu         11 Download Manager
 *  06 Login / SSO            12 Thumbnail Navigator
 */

// ─────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────

const BREAKPOINTS = [
  { name:"Desktop", w:1440, h:900  },
  { name:"Tablet",  w:768,  h:1024 },
  { name:"Mobile",  w:375,  h:812  },
];

const COLORS = {
  bg:          { r:0.98,  g:0.98,  b:0.98  },   // DS/Neutral/100
  placeholder: { r:0.922, g:0.925, b:0.941 },   // DS/Neutral/300
  border:      { r:0.788, g:0.804, b:0.839 },   // DS/Neutral/400
  text:        { r:0.204, g:0.271, b:0.388 },   // DS/Neutral/700
  textLight:   { r:0.478, g:0.525, b:0.604 },   // DS/Neutral/500
  primary:     { r:0,     g:0.322, b:0.8   },   // DS/Brand/Primary
  white:       { r:1,     g:1,     b:1     },
};

// Screen definitions: [id, name, description, components[]]
const SCREENS = [
  ["01", "Splash / Entry",        "FR: Flow 1 Step 1",
    ["Logo (240×80)", "Edition Name (H3)", "Loading Spinner (32×32)", "Skeleton Loader (600×400)", "Progress Caption"]],

  ["02", "ePaper Reader — Main",  "FR1–FR9 · Core screen",
    ["Sticky Navbar (56px)", "Toolbar Row (48px)", "Page Nav Prev (44×44)", "ePaper Image (max 1200px)", "Page Nav Next (44×44)", "Ad Banner (320×50px · dismissible)", "Thumbnail Strip (88px)"]],

  ["03", "Edition Selector",      "FR10–FR11",
    ["Modal Overlay", "Modal Card (480×560)", "Section Headers", "Edition Card List", "Close Button (44×44)"]],

  ["04", "Date Picker / Archive", "FR12",
    ["Modal Overlay", "Calendar Header (Month/Year)", "7-col Day Grid", "Date Cell (44×44 · tap target)", "Today Highlight", "Unavailable State (grey)", "CTA Button"]],

  ["05", "Hamburger Menu",        "FR Navigation",
    ["Drawer Overlay", "Drawer Panel (320px)", "Section Logo", "Nav Link List", "Active State Highlight", "Language Toggle", "Logout CTA"]],

  ["06", "Login / SSO",           "FR Auth",
    ["Centered Card (480×560)", "Logo (120×40)", "SSO Buttons × 3 (Google / Apple / Facebook)", "Divider OR", "Email Input", "Password Input", "Submit CTA", "Forgot Password Link", "Register Link"]],

  ["07", "User Profile",          "FR User account",
    ["Section Header (Name + Avatar)", "Subscription Status Badge", "Settings Row List", "Toggle Rows (notifications)", "Change Password Row", "Log Out CTA (destructive)"]],

  ["08", "Paywall Modal",         "FR Monetisation",
    ["Dimmed Overlay", "Modal Card (480×480)", "Paywall Heading", "Benefits List × 3", "Primary CTA (Subscribe)", "Secondary Link (Log In)", "Close Button"]],

  ["09", "Subscription Plans",    "FR Subscription",
    ["Navbar", "Page Heading", "Plan Cards × 3 (monthly/annual/premium) in 3-col grid", "Current Plan Highlight", "Feature Comparison Table", "CTA Button per plan", "FAQ Accordion"]],

  ["10", "Clip & Share",          "FR18–FR21",
    ["ePaper Image (cropped)", "Selection Overlay (dashed rect)", "Toolbar: Copy / Download / Share", "Share Sheet (bottom drawer mobile)", "Success Toast"]],

  ["11", "Download Manager",      "FR22–FR24",
    ["Navbar", "Section Header", "Downloaded Editions List (Card per edition)", "Download CTA", "Storage Indicator", "Delete Action (swipe or icon)", "Offline Badge"]],

  ["12", "Thumbnail Navigator",   "FR Nav strip",
    ["Horizontal Scroll Track", "Thumbnail Cards (48×64)", "Active Highlight (Primary border)", "Page Number Label", "Jump-to-Page Input"]],
];

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

async function loadFonts() {
  await figma.loadFontAsync({ family:"Roboto", style:"Bold" });
  await figma.loadFontAsync({ family:"Roboto", style:"Regular" });
  await figma.loadFontAsync({ family:"Roboto", style:"Medium" });
}

function getPage(name) {
  return figma.root.children.find(p => p.name === name);
}

function addLabel(parent, text, x, y, size, color, weight) {
  const t = figma.createText();
  t.fontName = { family:"Roboto", style: weight || "Regular" };
  t.fontSize = size || 12;
  t.characters = text;
  t.fills = [{ type:"SOLID", color: color || COLORS.text }];
  t.x = x; t.y = y;
  parent.appendChild(t);
  return t;
}

function addRect(parent, x, y, w, h, color, label, radius) {
  const r = figma.createRectangle();
  r.resize(w, h);
  r.x = x; r.y = y;
  r.fills = [{ type:"SOLID", color: color || COLORS.placeholder }];
  r.cornerRadius = radius || 4;
  r.name = label || "Placeholder";
  parent.appendChild(r);
  return r;
}

function addBorder(rect) {
  rect.strokes = [{ type:"SOLID", color: COLORS.border }];
  rect.strokeWeight = 1;
  rect.fills = [{ type:"SOLID", color: COLORS.white }];
}

// Build a generic wireframe for a screen at a given breakpoint
async function buildWireframe(page, screenId, screenName, desc, components, bp) {
  const frameName = `${screenId} — ${screenName} / ${bp.name}`;
  const existing = page.findAll(n => n.name === frameName && n.type === "FRAME");
  if (existing.length > 0) {
    console.log(`  ↩ EXISTS: ${frameName}`);
    return;
  }

  const frame = figma.createFrame();
  frame.name = frameName;
  frame.resize(bp.w, bp.h);
  frame.fills = [{ type:"SOLID", color: COLORS.bg }];
  frame.clipsContent = true;

  // Calculate grid
  const isMobile = bp.name === "Mobile";
  const isTablet = bp.name === "Tablet";
  const pad = isMobile ? 16 : isTablet ? 24 : 48;

  // ── Navbar ──
  const navH = 56;
  const nav = figma.createRectangle();
  nav.resize(bp.w, navH);
  nav.x = 0; nav.y = 0;
  nav.fills = [{ type:"SOLID", color: COLORS.white }];
  nav.name = "Navbar";
  nav.effects = [{
    type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:0.08},
    offset:{x:0,y:2}, radius:8, spread:0, visible:true, blendMode:"NORMAL",
  }];
  frame.appendChild(nav);

  // Logo placeholder in navbar
  addRect(frame, pad, 12, isMobile ? 80:120, 32, COLORS.placeholder, "Logo");

  // Hamburger / menu icon
  addRect(frame, bp.w - pad - (isMobile ? 32:40), 12, isMobile ? 32:40, 32, COLORS.placeholder, "Menu Icon");

  // ── Screen label ──
  addLabel(frame, `[${screenId}] ${screenName}`, pad, navH + 24, isMobile ? 16:20, COLORS.primary, "Bold");
  addLabel(frame, desc, pad, navH + 24 + (isMobile ? 22:28), 11, COLORS.textLight);

  // ── Component placeholders ──
  let cy = navH + 80;
  const blockH = isMobile ? 48 : 56;
  const blockGap = isMobile ? 8 : 12;
  const contentW = bp.w - pad * 2;

  for (let i = 0; i < components.length; i++) {
    const comp = components[i];
    const bh = comp.includes("Image") || comp.includes("Grid") || comp.includes("List") || comp.includes("Table") ? blockH * 2 : blockH;
    const r = figma.createRectangle();
    r.resize(contentW, bh);
    r.x = pad; r.y = cy;
    r.fills = [{ type:"SOLID", color: COLORS.placeholder }];
    r.cornerRadius = 4;
    r.name = comp;
    frame.appendChild(r);

    addLabel(frame, comp, pad + 8, cy + Math.floor(bh/2) - 6, 10, COLORS.textLight);
    cy += bh + blockGap;

    if (cy + blockH + blockGap > bp.h - 48) break; // don't overflow frame
  }

  // ── Focus order annotation ──
  const annoY = bp.h - 40;
  addLabel(frame, `Tab order: Navbar[1] → ${components.slice(0,3).map((_,i)=>`${i+2}`).join("→")}...  |  role="main"  |  WCAG AA`, 
    pad, annoY, 9, COLORS.textLight);

  // ── Red annotation box ──
  const annoBox = figma.createRectangle();
  annoBox.resize(bp.w, 32);
  annoBox.x = 0; annoBox.y = bp.h - 32;
  annoBox.fills = [{ type:"SOLID", color:{r:0.98,g:0.94,b:0.94} }];
  annoBox.name = "Annotation Strip";
  frame.appendChild(annoBox);
  addLabel(frame, `⚠ Wireframe Only — No colour/images — ${bp.w}×${bp.h}px`, pad, bp.h - 24, 9, {r:0.6,g:0.1,b:0.1});

  // Position frame on canvas (grid layout: 3 cols, rows per screen)
  const screenIdx = parseInt(screenId) - 1;
  const bpIdx = BREAKPOINTS.findIndex(b => b.name === bp.name);
  const COL_GAP = 64;
  const ROW_GAP = 96;
  const maxW = Math.max(...BREAKPOINTS.map(b => b.w));
  frame.x = bpIdx * (maxW + COL_GAP);
  frame.y = screenIdx * (Math.max(...BREAKPOINTS.map(b => b.h)) + ROW_GAP);

  page.appendChild(frame);
  console.log(`  ✅ ${frameName}`);
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────

async function main() {
  console.log("📐 ePaper Wireframe Publisher — Starting...");
  await loadFonts();

  const wirePage = figma.root.children.find(p => p.name === "06 Wireframes — ePaper");
  if (!wirePage) {
    figma.notify("❌ Page '06 Wireframes — ePaper' not found. Run 01-design-system.js first.", { timeout:6000 });
    return;
  }
  figma.currentPage = wirePage;

  let count = 0;
  for (const [id, name, desc, components] of SCREENS) {
    for (const bp of BREAKPOINTS) {
      await buildWireframe(wirePage, id, name, desc, components, bp);
      count++;
    }
  }

  figma.viewport.scrollAndZoomIntoView(wirePage.children);
  figma.notify(`✅ ${count} wireframe frames created (${SCREENS.length} screens × 3 breakpoints). Run 03-hifi.js next.`, { timeout:8000 });
  console.log(`\n✅ Done — ${count} frames created.`);
}

main().catch(err => {
  console.error("❌ Error:", err);
  figma.notify("❌ " + err.message, { timeout:5000 });
});
