/**
 * Figma Plugin — Step 1: ePaper Design System Publisher
 * Run this FIRST in Figma: Plugins → Development → Run Script
 * File: PkTXh3grruKG0jWJyTjMvj (Untitled)
 *
 * What this does:
 *  1. Creates all Figma pages (01 Foundations → 07 Flows)
 *  2. Creates all colour styles (DS/Brand, DS/Semantic, DS/Neutral)
 *  3. Creates all text styles (DS/Heading/H1–H6, DS/Body/*)
 *  4. Creates all effect styles (DS/Elevation/1–5)
 *  5. Creates the Foundations page with colour swatches and type specimens
 */

// ─────────────────────────────────────────────────────────────
// DESIGN TOKENS (from design-system/tokens/)
// ─────────────────────────────────────────────────────────────

const TOKENS = {
  colors: {
    brand: {
      "DS/Brand/Primary":          { r:0,   g:0.322, b:0.8,   hex:"#0052CC" },
      "DS/Brand/Secondary":        { r:0.957,g:0.961,b:0.969, hex:"#F4F5F7" },
    },
    semantic: {
      "DS/Semantic/Success":       { r:0.212,g:0.702,b:0.494, hex:"#36B37E" },
      "DS/Semantic/Warning":       { r:1,    g:0.671,b:0,     hex:"#FFAB00" },
      "DS/Semantic/Error":         { r:1,    g:0.337,b:0.188, hex:"#FF5630" },
      "DS/Semantic/Info":          { r:0,    g:0.322,b:0.8,   hex:"#0052CC" },
    },
    neutral: {
      "DS/Neutral/100":            { r:0.98, g:0.98, b:0.98,  hex:"#FAFAFA" },
      "DS/Neutral/200":            { r:0.957,g:0.961,b:0.969, hex:"#F4F5F7" },
      "DS/Neutral/300":            { r:0.922,g:0.925,b:0.941, hex:"#EBECF0" },
      "DS/Neutral/400":            { r:0.788,g:0.804,b:0.839, hex:"#C9D0DC" },
      "DS/Neutral/500":            { r:0.478,g:0.525,b:0.604, hex:"#7A869A" },
      "DS/Neutral/600":            { r:0.357,g:0.412,b:0.51,  hex:"#5B6882" },
      "DS/Neutral/700":            { r:0.204,g:0.271,b:0.388, hex:"#344563" },
      "DS/Neutral/800":            { r:0.122,g:0.18, b:0.302, hex:"#1F2E4D" },
      "DS/Neutral/900":            { r:0.035,g:0.118,b:0.259, hex:"#091E42" },
    },
    text: {
      "DS/Text/Primary":           { r:0.035,g:0.118,b:0.259, hex:"#091E42" },
      "DS/Text/Secondary":         { r:0.204,g:0.271,b:0.388, hex:"#344563" },
      "DS/Text/Tertiary":          { r:0.478,g:0.525,b:0.604, hex:"#7A869A" },
      "DS/Text/Inverse":           { r:1,    g:1,    b:1,     hex:"#FFFFFF" },
      "DS/Text/Link":              { r:0,    g:0.322,b:0.8,   hex:"#0052CC" },
    },
    surface: {
      "DS/Surface/Default":        { r:1,    g:1,    b:1,     hex:"#FFFFFF" },
      "DS/Surface/Raised":         { r:0.98, g:0.98, b:0.98,  hex:"#FAFAFA" },
      "DS/Surface/Overlay":        { r:0.957,g:0.961,b:0.969, hex:"#F4F5F7" },
      "DS/Surface/Sunken":         { r:0.922,g:0.925,b:0.941, hex:"#EBECF0" },
    },
  },

  typography: {
    "DS/Heading/H1": { family:"Roboto", weight:700, size:48, lineH:57.6  },
    "DS/Heading/H2": { family:"Roboto", weight:700, size:36, lineH:45    },
    "DS/Heading/H3": { family:"Roboto", weight:600, size:28, lineH:36.4  },
    "DS/Heading/H4": { family:"Roboto", weight:600, size:24, lineH:31.2  },
    "DS/Heading/H5": { family:"Roboto", weight:600, size:20, lineH:28    },
    "DS/Heading/H6": { family:"Roboto", weight:600, size:18, lineH:25.2  },
    "DS/Body/Large": { family:"Georgia", weight:400, size:18, lineH:28.8 },
    "DS/Body/Base":  { family:"Georgia", weight:400, size:16, lineH:25.6 },
    "DS/Body/Small": { family:"Georgia", weight:400, size:14, lineH:21   },
    "DS/Body/Caption":{ family:"Georgia",weight:400, size:12, lineH:16.8 },
    "DS/UI/Button":  { family:"Roboto", weight:600, size:14, lineH:20    },
    "DS/UI/Label":   { family:"Roboto", weight:500, size:12, lineH:16    },
    "DS/UI/Helper":  { family:"Roboto", weight:400, size:12, lineH:16    },
    "DS/Hindi/Body": { family:"Noto Sans Devanagari", weight:400, size:16, lineH:25.6 },
    "DS/Hindi/Heading":{ family:"Noto Sans Devanagari", weight:700, size:24, lineH:31.2 },
  },

  elevation: [
    { name:"DS/Elevation/0", blur:0,  y:0, spread:0,  alpha:0    },
    { name:"DS/Elevation/1", blur:4,  y:1, spread:-1, alpha:0.1  },
    { name:"DS/Elevation/2", blur:8,  y:2, spread:-2, alpha:0.12 },
    { name:"DS/Elevation/3", blur:16, y:4, spread:-4, alpha:0.14 },
    { name:"DS/Elevation/4", blur:24, y:8, spread:-6, alpha:0.16 },
    { name:"DS/Elevation/5", blur:40, y:16,spread:-8, alpha:0.2  },
  ],
};

// ─────────────────────────────────────────────────────────────
// PAGE NAMES TO CREATE
// ─────────────────────────────────────────────────────────────

const PAGES = [
  "01 Foundations",
  "02 Components",
  "03 Patterns",
  "04 Templates",
  "05 Screens — ePaper",
  "06 Wireframes — ePaper",
  "07 Flows — ePaper",
];

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16)/255;
  const g = parseInt(hex.slice(3,5),16)/255;
  const b = parseInt(hex.slice(5,7),16)/255;
  return { r, g, b };
}

function getOrCreatePage(name) {
  const existing = figma.root.children.find(p => p.name === name);
  if (existing) return existing;
  const page = figma.createPage();
  page.name = name;
  return page;
}

async function createColorStyle(name, rgb) {
  const existing = figma.getLocalPaintStyles().find(s => s.name === name);
  if (existing) { console.log(`  ↩ EXISTS: ${name}`); return existing; }
  const style = figma.createPaintStyle();
  style.name = name;
  style.paints = [{ type:"SOLID", color: { r:rgb.r, g:rgb.g, b:rgb.b }, opacity:1 }];
  console.log(`  ✅ Color: ${name}`);
  return style;
}

async function createTextStyle(name, spec) {
  const existing = figma.getLocalTextStyles().find(s => s.name === name);
  if (existing) { console.log(`  ↩ EXISTS: ${name}`); return existing; }
  const style = figma.createTextStyle();
  style.name = name;
  await figma.loadFontAsync({ family: spec.family, style: spec.weight >= 700 ? "Bold" : spec.weight >= 600 ? "SemiBold" : spec.weight >= 500 ? "Medium" : "Regular" });
  style.fontName = { family: spec.family, style: spec.weight >= 700 ? "Bold" : spec.weight >= 600 ? "SemiBold" : spec.weight >= 500 ? "Medium" : "Regular" };
  style.fontSize = spec.size;
  style.lineHeight = { value: spec.lineH, unit: "PIXELS" };
  console.log(`  ✅ Text: ${name}`);
  return style;
}

async function createEffectStyle(spec) {
  const existing = figma.getLocalEffectStyles().find(s => s.name === spec.name);
  if (existing) { console.log(`  ↩ EXISTS: ${spec.name}`); return existing; }
  const style = figma.createEffectStyle();
  style.name = spec.name;
  if (spec.alpha === 0) {
    style.effects = [];
  } else {
    style.effects = [{
      type: "DROP_SHADOW",
      color: { r:0, g:0, b:0, a: spec.alpha },
      offset: { x:0, y: spec.y },
      radius: spec.blur,
      spread: spec.spread,
      visible: true,
      blendMode: "NORMAL",
    }];
  }
  console.log(`  ✅ Effect: ${spec.name}`);
  return style;
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────

async function main() {
  console.log("🎨 ePaper Design System Publisher — Starting...");

  // ── 1. Rename default "Page 1" and create all pages ──
  console.log("\n📄 Creating pages...");
  const existing = figma.root.children.find(p => p.name === "Page 1");
  if (existing && figma.root.children.length === 1) {
    existing.name = "01 Foundations";
  }
  for (const name of PAGES) { getOrCreatePage(name); }
  console.log(`  ✅ ${PAGES.length} pages ready`);

  // ── 2. Colour styles ──
  console.log("\n🎨 Creating colour styles...");
  let colorCount = 0;
  for (const group of Object.values(TOKENS.colors)) {
    for (const [name, rgb] of Object.entries(group)) {
      await createColorStyle(name, rgb);
      colorCount++;
    }
  }
  console.log(`  ✅ ${colorCount} colour styles`);

  // ── 3. Text styles ──
  console.log("\n✍️ Creating text styles...");
  let textCount = 0;
  for (const [name, spec] of Object.entries(TOKENS.typography)) {
    try {
      await createTextStyle(name, spec);
      textCount++;
    } catch(e) {
      console.warn(`  ⚠️ Skipped ${name}: ${e.message} (font may not be available)`);
    }
  }
  console.log(`  ✅ ${textCount} text styles`);

  // ── 4. Effect/elevation styles ──
  console.log("\n🌑 Creating elevation styles...");
  for (const spec of TOKENS.elevation) {
    await createEffectStyle(spec);
  }
  console.log(`  ✅ ${TOKENS.elevation.length} elevation styles`);

  // ── 5. Build Foundations page ──
  console.log("\n🏗️  Building Foundations page...");
  const foundationsPage = getOrCreatePage("01 Foundations");
  figma.currentPage = foundationsPage;
  await buildFoundationsPage(foundationsPage);

  // ── Done ──
  figma.notify("✅ Design System published! Run 02-wireframes.js next.", { timeout: 6000 });
  console.log("\n✅ Design System complete. Run 02-wireframes.js next.");
}

// ─────────────────────────────────────────────────────────────
// FOUNDATIONS PAGE BUILDER
// ─────────────────────────────────────────────────────────────

async function buildFoundationsPage(page) {
  await figma.loadFontAsync({ family:"Roboto", style:"Bold" });
  await figma.loadFontAsync({ family:"Roboto", style:"Regular" });
  await figma.loadFontAsync({ family:"Roboto", style:"Medium" });

  let y = 48;
  const LEFT = 48;
  const SWATCH_SIZE = 80;
  const SWATCH_GAP = 16;
  const SWATCHES_PER_ROW = 8;

  // Section header helper
  function addHeader(title, yPos) {
    const t = figma.createText();
    t.fontName = { family:"Roboto", style:"Bold" };
    t.characters = title;
    t.fontSize = 24;
    t.fills = [{ type:"SOLID", color:{r:0.035,g:0.118,b:0.259} }];
    t.x = LEFT; t.y = yPos;
    page.appendChild(t);
    return yPos + 48;
  }

  // ── Colour Swatches ──
  y = addHeader("🎨  Colour Tokens", y);
  const allColors = { ...TOKENS.colors.brand, ...TOKENS.colors.semantic, ...TOKENS.colors.neutral, ...TOKENS.colors.text, ...TOKENS.colors.surface };
  let col = 0;
  let rowY = y;
  for (const [name, rgb] of Object.entries(allColors)) {
    const x = LEFT + col * (SWATCH_SIZE + SWATCH_GAP);
    const swatch = figma.createRectangle();
    swatch.resize(SWATCH_SIZE, SWATCH_SIZE);
    swatch.x = x; swatch.y = rowY;
    swatch.fills = [{ type:"SOLID", color:{r:rgb.r,g:rgb.g,b:rgb.b} }];
    swatch.cornerRadius = 8;
    swatch.name = name;
    const paintStyle = figma.getLocalPaintStyles().find(s => s.name === name);
    if (paintStyle) swatch.fillStyleId = paintStyle.id;
    page.appendChild(swatch);

    const label = figma.createText();
    label.fontName = { family:"Roboto", style:"Regular" };
    label.fontSize = 9;
    label.characters = name.split("/").pop() + "\n" + rgb.hex;
    label.x = x; label.y = rowY + SWATCH_SIZE + 4;
    label.fills = [{ type:"SOLID", color:{r:0.204,g:0.271,b:0.388} }];
    page.appendChild(label);

    col++;
    if (col >= SWATCHES_PER_ROW) { col = 0; rowY += SWATCH_SIZE + 40; }
  }
  y = rowY + SWATCH_SIZE + 64;

  // ── Typography Specimens ──
  y = addHeader("✍️  Typography Scale", y);
  const typeSizes = [
    ["DS/Heading/H1", "H1 — The Quick Brown Fox", "Roboto", 48, "Bold"],
    ["DS/Heading/H2", "H2 — The Quick Brown Fox", "Roboto", 36, "Bold"],
    ["DS/Heading/H3", "H3 — The Quick Brown Fox", "Roboto", 28, "SemiBold"],
    ["DS/Heading/H4", "H4 — The Quick Brown Fox", "Roboto", 24, "SemiBold"],
    ["DS/Body/Large", "Body Large — Georgia 18px for long-form reading", "Georgia", 18, "Regular"],
    ["DS/Body/Base",  "Body Base — Georgia 16px standard paragraph text", "Georgia", 16, "Regular"],
    ["DS/Body/Small", "Body Small — Georgia 14px captions and supporting text", "Georgia", 14, "Regular"],
    ["DS/UI/Button",  "Button Label — Roboto 14px SemiBold", "Roboto", 14, "SemiBold"],
  ];
  for (const [styleName, specimen, family, size, weight] of typeSizes) {
    try {
      await figma.loadFontAsync({ family, style: weight });
      const t = figma.createText();
      t.fontName = { family, style: weight };
      t.characters = specimen;
      t.fontSize = Math.min(size, 36); // cap display size
      t.fills = [{ type:"SOLID", color:{r:0.035,g:0.118,b:0.259} }];
      t.x = LEFT; t.y = y;
      const ts = figma.getLocalTextStyles().find(s => s.name === styleName);
      if (ts) t.textStyleId = ts.id;
      page.appendChild(t);
      y += Math.min(size, 36) + 16;
    } catch(e) { /* skip unavailable fonts */ }
  }
  y += 32;

  // ── Elevation / Shadow ──
  y = addHeader("🌑  Elevation Scale", y);
  for (let i = 0; i < TOKENS.elevation.length; i++) {
    const spec = TOKENS.elevation[i];
    const card = figma.createRectangle();
    card.resize(160, 80);
    card.x = LEFT + i * 192; card.y = y;
    card.fills = [{ type:"SOLID", color:{r:1,g:1,b:1} }];
    card.cornerRadius = 8;
    card.name = spec.name;
    if (spec.alpha > 0) {
      card.effects = [{
        type:"DROP_SHADOW", color:{r:0,g:0,b:0,a:spec.alpha},
        offset:{x:0,y:spec.y}, radius:spec.blur, spread:spec.spread,
        visible:true, blendMode:"NORMAL",
      }];
    }
    const es = figma.getLocalEffectStyles().find(s => s.name === spec.name);
    if (es) card.effectStyleId = es.id;
    page.appendChild(card);

    const lbl = figma.createText();
    lbl.fontName = { family:"Roboto", style:"Regular" };
    lbl.fontSize = 10;
    lbl.characters = spec.name.split("/").pop();
    lbl.x = LEFT + i * 192; lbl.y = y + 88;
    lbl.fills = [{ type:"SOLID", color:{r:0.478,g:0.525,b:0.604} }];
    page.appendChild(lbl);
  }

  console.log("  ✅ Foundations page built");
}

// Run
main().catch(err => {
  console.error("❌ Plugin error:", err);
  figma.notify("❌ Error: " + err.message, { timeout:5000 });
});
