from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt
import copy

prs = Presentation()
prs.slide_width = Inches(13.33)
prs.slide_height = Inches(7.5)

# ─── Color palette ───
BLUE_DARK   = RGBColor(0x0D, 0x2B, 0x5A)   # deep navy
BLUE_MID    = RGBColor(0x16, 0x4E, 0xAF)   # brand blue
BLUE_LIGHT  = RGBColor(0x3A, 0x86, 0xFF)   # accent blue
GREY_LIGHT  = RGBColor(0xF4, 0xF6, 0xFB)   # card bg
WHITE       = RGBColor(0xFF, 0xFF, 0xFF)
TEXT_DARK   = RGBColor(0x1A, 0x1A, 0x2E)
GREEN       = RGBColor(0x00, 0xB0, 0x4F)
AMBER       = RGBColor(0xFF, 0xA5, 0x00)
ACCENT_CYAN = RGBColor(0x00, 0xC8, 0xE0)

blank_layout = prs.slide_layouts[6]  # completely blank

# ─── Helpers ──────────────────────────────────────────────────
def bg(slide, color):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color

def rect(slide, l, t, w, h, fill_color, border_color=None, border_pt=0):
    shape = slide.shapes.add_shape(1, Inches(l), Inches(t), Inches(w), Inches(h))
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    if border_color and border_pt:
        shape.line.color.rgb = border_color
        shape.line.width = Pt(border_pt)
    else:
        shape.line.fill.background()
    return shape

def label(slide, text, l, t, w, h, size=11, bold=False, color=WHITE, align=PP_ALIGN.LEFT, italic=False):
    txBox = slide.shapes.add_textbox(Inches(l), Inches(t), Inches(w), Inches(h))
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    return txBox

def card(slide, l, t, w, h, title, body, title_size=12, body_size=10,
         card_color=GREY_LIGHT, title_color=BLUE_MID, body_color=TEXT_DARK, radius=False):
    r = rect(slide, l, t, w, h, card_color, BLUE_LIGHT, 0.5)
    label(slide, title, l+0.12, t+0.1, w-0.24, 0.3, title_size, True, title_color)
    label(slide, body,  l+0.12, t+0.42, w-0.24, h-0.55, body_size, False, body_color)

def accent_bar(slide, l, t, h, color=BLUE_LIGHT):
    rect(slide, l, t, 0.04, h, color)

# ══════════════════════════════════════════════════════════════
# SLIDE 1 — Title
# ══════════════════════════════════════════════════════════════
s1 = prs.slides.add_slide(blank_layout)
bg(s1, BLUE_DARK)

# gradient-like overlay strip
rect(s1, 0, 0, 13.33, 7.5, BLUE_DARK)
rect(s1, 6.5, 0, 6.83, 7.5, BLUE_MID)

# decorative circles
for cx, cy, cw, ch, alpha in [(9,1,3,3,30),(10.5,4,4,4,20),(7.5,5.5,2,2,15)]:
    c = s1.shapes.add_shape(9, Inches(cx), Inches(cy), Inches(cw), Inches(ch))
    c.fill.solid()
    c.fill.fore_color.rgb = BLUE_LIGHT
    c.line.fill.background()

# HT Media tag
label(s1, "HT Media", 0.35, 0.25, 3, 0.4, 11, False, ACCENT_CYAN)
# divider
rect(s1, 0.35, 0.72, 5, 0.03, BLUE_LIGHT)

# Title
label(s1, "User Affinity Modeling", 0.35, 0.9, 8, 0.85, 40, True, WHITE)
label(s1, "for Automobile Campaigns", 0.35, 1.72, 9, 0.85, 36, True, ACCENT_CYAN)

# Subtitle
label(s1, "Cohort Performance, ROI & Learnings", 0.35, 2.7, 8, 0.5, 16, False, RGBColor(0xB0,0xC4,0xDE))

# Three stat pills
for i, (val, lbl) in enumerate([("3", "Cohorts Built"), ("3", "Channels Used"), ("2291%", "Peak ROI")]):
    x = 0.35 + i * 3.2
    rect(s1, x, 3.5, 2.9, 1.0, RGBColor(0x1A,0x3A,0x7A), BLUE_LIGHT, 0.5)
    label(s1, val, x+0.1, 3.55, 2.7, 0.45, 26, True, ACCENT_CYAN, PP_ALIGN.CENTER)
    label(s1, lbl, x+0.1, 4.0, 2.7, 0.4, 10, False, RGBColor(0xB0,0xC4,0xDE), PP_ALIGN.CENTER)

label(s1, "May 2026  |  Confidential", 0.35, 6.9, 5, 0.35, 9, False, RGBColor(0x70,0x90,0xB0))

# ══════════════════════════════════════════════════════════════
# SLIDE 2 — Overview
# ══════════════════════════════════════════════════════════════
s2 = prs.slides.add_slide(blank_layout)
bg(s2, WHITE)
rect(s2, 0, 0, 13.33, 1.1, BLUE_DARK)
label(s2, "User Enrichment & Affinity Modeling", 0.4, 0.15, 10, 0.6, 22, True, WHITE)
label(s2, "OVERVIEW", 0.4, 0.72, 4, 0.3, 9, False, ACCENT_CYAN)

# What is box
rect(s2, 0.35, 1.3, 4.0, 1.6, GREY_LIGHT, BLUE_LIGHT, 0.5)
accent_bar(s2, 0.35, 1.3, 1.6, BLUE_MID)
label(s2, "What is User Affinity Modeling?", 0.5, 1.38, 3.7, 0.35, 11, True, BLUE_MID)
label(s2, "• Leverage user behavioral data\n• Assign affinity scores to users\n• Segment users into high-intent cohorts for precision targeting",
      0.5, 1.75, 3.7, 1.0, 9.5, False, TEXT_DARK)

# Flow diagram
flow_items = [("Data\nIngestion", BLUE_DARK), ("Affinity\nScoring", BLUE_MID), ("Cohort\nCreation", BLUE_LIGHT), ("Campaign\nActivation", GREEN), ("Revenue\nImpact", AMBER)]
for i, (lbl, col) in enumerate(flow_items):
    x = 0.35 + i * 2.55
    rect(s2, x, 3.2, 2.1, 0.85, col)
    label(s2, lbl, x, 3.2, 2.1, 0.85, 10, True, WHITE, PP_ALIGN.CENTER)
    if i < 4:
        label(s2, "▶", x+2.1, 3.4, 0.4, 0.4, 14, True, BLUE_MID)

# 3 Pillar cards
pillar_data = [
    ("🔬 Data Science", "Behavioral data analysis\nAffinity scoring models\nML-based segmentation"),
    ("📊 Data Layer",   "Internal user signals\nEngagement indicators\nIntent-based features"),
    ("🚀 Business",     "Cohort creation\nCampaign activation\nRevenue generation"),
]
for i, (t, b) in enumerate(pillar_data):
    x = 0.35 + i * 4.3
    card(s2, x, 4.35, 4.0, 1.55, t, b, 11, 9.5)

label(s2, "2", 12.8, 7.1, 0.4, 0.3, 10, False, RGBColor(0xAA,0xAA,0xAA))

# ══════════════════════════════════════════════════════════════
# SLIDE 3 — What Has Been Done
# ══════════════════════════════════════════════════════════════
s3 = prs.slides.add_slide(blank_layout)
bg(s3, WHITE)
rect(s3, 0, 0, 13.33, 1.1, BLUE_DARK)
label(s3, "Cohort Development for Automobile", 0.4, 0.15, 10, 0.6, 22, True, WHITE)
label(s3, "WHAT HAS BEEN DONE SO FAR", 0.4, 0.72, 6, 0.3, 9, False, ACCENT_CYAN)

# Cohort cards
cohort_data = [
    ("🛵 2-Wheeler", "High-intent users browsing\n2W listings on HT Auto.\nCampaigns activated via\nWhatsApp & Meta."),
    ("🚗 4-Wheeler", "Users showing intent for\ncars / sedans / SUVs.\nActivated via WhatsApp,\nMeta & AI Calling."),
    ("🚛 Commercial\nVehicles", "Cohort defined.\nCampaigns planned.\n\n⏳ Upcoming / Not started yet."),
]
for i, (t, b) in enumerate(cohort_data):
    x = 0.35 + i * 4.3
    col = BLUE_DARK if i < 2 else RGBColor(0xBB,0xCC,0xDD)
    tcol = WHITE if i < 2 else RGBColor(0x55,0x66,0x77)
    bcol = WHITE if i < 2 else RGBColor(0x44,0x55,0x66)
    r = rect(s3, x, 1.4, 4.0, 2.8, col, BLUE_LIGHT if i<2 else RGBColor(0xAA,0xBB,0xCC), 0.5)
    label(s3, t, x+0.15, 1.55, 3.7, 0.6, 14, True, tcol)
    label(s3, b, x+0.15, 2.25, 3.7, 1.8, 10, False, bcol)

# Channel execution
label(s3, "Campaign Channels Used", 0.35, 4.45, 6, 0.35, 12, True, BLUE_MID)
channel_data = [("📱 WhatsApp", "Highest ROI channel\nDirect messaging", GREEN),
                ("📣 Meta (Facebook/IG)", "Broad reach retargeting\nAudience matching", BLUE_MID),
                ("🤖 AI Calling", "Automated outreach\nModerate performance", AMBER)]
for i, (ch, desc, col) in enumerate(channel_data):
    x = 0.35 + i * 4.3
    rect(s3, x, 4.9, 4.0, 1.5, col)
    label(s3, ch, x+0.12, 4.95, 3.8, 0.4, 11, True, WHITE)
    label(s3, desc, x+0.12, 5.38, 3.8, 0.85, 9.5, False, WHITE)

label(s3, "3", 12.8, 7.1, 0.4, 0.3, 10, False, RGBColor(0xAA,0xAA,0xAA))

# ══════════════════════════════════════════════════════════════
# SLIDE 4 — Cohort Evaluation Framework
# ══════════════════════════════════════════════════════════════
s4 = prs.slides.add_slide(blank_layout)
bg(s4, WHITE)
rect(s4, 0, 0, 13.33, 1.1, BLUE_DARK)
label(s4, "Cohort Evaluation Framework", 0.4, 0.15, 10, 0.6, 22, True, WHITE)
label(s4, "STRUCTURED PERFORMANCE FUNNEL", 0.4, 0.72, 6, 0.3, 9, False, ACCENT_CYAN)

# Funnel stages
funnel_data = [
    ("📡 Reach / Delivered",    "Total users reached by campaign",    BLUE_DARK,  8.5, 0.55),
    ("👆 Engagement",           "Clicks, opens, interactions",         BLUE_MID,   7.5, 0.55),
    ("📋 Leads Generated",      "Users who submitted lead forms",      BLUE_LIGHT, 6.5, 0.55),
    ("🎯 Intermediate Intent",  "Eligible / high-intent users",        AMBER,      5.5, 0.55),
    ("✅ Final Conversion",     "Actual purchase / booking",           GREEN,      4.5, 0.55),
]
for i, (stage, desc, col, w, h) in enumerate(funnel_data):
    x_off = (8.5 - w) / 2
    rect(s4, x_off, 1.3 + i*1.05, w, h, col)
    label(s4, stage, x_off+0.15, 1.33 + i*1.05, w*0.5, 0.3, 10, True, WHITE)
    label(s4, desc,  x_off + w*0.5, 1.33 + i*1.05, w*0.5-0.15, 0.3, 9, False, WHITE)

# Side metric cards
metric_data = [
    ("Conversion Rate", "% users converting\nthrough funnel"),
    ("CPA / CAC",       "Cost per acquisition\nper channel"),
    ("Revenue / GMV",   "Gross revenue\ngenerated"),
    ("Channel Perf.",   "Per-channel\ncontribution"),
    ("Customer LTV",    "Lifetime value &\nretention quality"),
]
for i, (t, b) in enumerate(metric_data):
    card(s4, 9.5, 1.3 + i*1.05, 3.5, 0.95, t, b, 10, 8.5)

# Bottom purpose strip
rect(s4, 0.35, 6.75, 12.63, 0.55, GREY_LIGHT, BLUE_MID, 0.5)
label(s4, "Purpose: Identify drop-offs  •  Improve targeting precision  •  Align with business outcomes",
      0.5, 6.82, 12.3, 0.4, 10, False, BLUE_MID, PP_ALIGN.CENTER)

label(s4, "4", 12.8, 7.1, 0.4, 0.3, 10, False, RGBColor(0xAA,0xAA,0xAA))

# ══════════════════════════════════════════════════════════════
# SLIDE 5 — Cohort Performance & ROI
# ══════════════════════════════════════════════════════════════
s5 = prs.slides.add_slide(blank_layout)
bg(s5, WHITE)
rect(s5, 0, 0, 13.33, 1.1, BLUE_DARK)
label(s5, "Campaign Effectiveness & ROI", 0.4, 0.15, 10, 0.6, 22, True, WHITE)
label(s5, "COHORT PERFORMANCE", 0.4, 0.72, 6, 0.3, 9, False, ACCENT_CYAN)

# Table header
hcols = [("Cohort", 0.35), ("Cost (₹)", 2.0), ("Revenue (₹)", 3.65), ("Channel", 5.3), ("Cost/Lead", 7.5), ("ROI", 9.5)]
for txt, x in hcols:
    rect(s5, x, 1.3, 1.6, 0.4, BLUE_DARK)
    label(s5, txt, x+0.05, 1.32, 1.5, 0.36, 10, True, WHITE, PP_ALIGN.CENTER)

# Table rows
rows = [
    ("V2 ⭐", "₹2,400", "₹55,000", "WhatsApp", "₹17.5", "2291.7%", GREEN),
    ("LMM",   "₹4,875", "₹9,100",  "Meta",     "₹75",   "186.7%",  BLUE_MID),
    ("V1",    "₹2,600", "₹7,200",  "AI Calling","₹32.5","276.9%",  AMBER),
]
for ri, (c1,c2,c3,c4,c5,c6, row_color) in enumerate(rows):
    bg_col = RGBColor(0xE8,0xF5,0xEE) if ri==0 else (GREY_LIGHT if ri%2==1 else WHITE)
    y = 1.75 + ri*0.5
    rect(s5, 0.35, y, 12.78, 0.45, bg_col)
    for txt, x in zip([c1,c2,c3,c4,c5,c6], [0.35,2.0,3.65,5.3,7.5,9.5]):
        fcol = GREEN if ri==0 and txt==c6 else TEXT_DARK
        bold = ri==0
        label(s5, txt, x+0.05, y+0.05, 1.5, 0.35, 10, bold, fcol, PP_ALIGN.CENTER)

# Bar chart area
label(s5, "ROI Comparison", 0.35, 3.25, 4, 0.3, 11, True, BLUE_MID)
bar_data = [("V2", 2291.7, GREEN, 5.5), ("V1", 276.9, AMBER, 0.66), ("LMM", 186.7, BLUE_MID, 0.45)]
for i, (lbl, val, col, pct) in enumerate(bar_data):
    y = 3.65 + i * 0.7
    rect(s5, 0.35, y, 0.6, 0.45, GREY_LIGHT)
    label(s5, lbl, 0.37, y+0.05, 0.55, 0.35, 9, True, TEXT_DARK)
    bar_w = max(pct * 5.5, 0.3)
    rect(s5, 1.0, y, bar_w, 0.45, col)
    label(s5, f"{val:.1f}%", 1.05 + bar_w, y+0.05, 1.2, 0.35, 9, True, col)

# Key takeaway box
rect(s5, 7.2, 3.2, 5.75, 3.55, RGBColor(0xE8,0xF5,0xEE), GREEN, 1.0)
accent_bar(s5, 7.2, 3.2, 3.55, GREEN)
label(s5, "🏆 Key Takeaway", 7.35, 3.28, 5.4, 0.38, 12, True, GREEN)
label(s5, "V2 is the top-performing cohort\nacross all key metrics:\n\n✅  Highest ROI: 2291.7%\n✅  Lowest Cost per Lead: ₹17.5\n✅  Best conversion quality\n✅  WhatsApp = highest-impact channel",
      7.35, 3.72, 5.3, 2.8, 10, False, TEXT_DARK)

label(s5, "5", 12.8, 7.1, 0.4, 0.3, 10, False, RGBColor(0xAA,0xAA,0xAA))

# ══════════════════════════════════════════════════════════════
# SLIDE 6 — Key Learnings
# ══════════════════════════════════════════════════════════════
s6 = prs.slides.add_slide(blank_layout)
bg(s6, WHITE)
rect(s6, 0, 0, 13.33, 1.1, BLUE_DARK)
label(s6, "Key Learnings & Insights", 0.4, 0.15, 10, 0.6, 22, True, WHITE)
label(s6, "WHAT WE LEARNED", 0.4, 0.72, 6, 0.3, 9, False, ACCENT_CYAN)

learnings = [
    ("🕐", "Recency Matters",     "Recency significantly improves cohort performance.\nFresher signals → better conversion rates.",     BLUE_DARK),
    ("📱", "WhatsApp Wins",       "WhatsApp is the most effective conversion channel.\nHighest ROI and best lead quality across all tests.", GREEN),
    ("📣", "Meta Underperforms",  "Meta underperforms for retargeting cohorts.\nBroad reach does not translate to high-intent leads.",  BLUE_MID),
    ("🤖", "AI Calling — Moderate","AI Calling delivers moderate results.\nUseful for volume but not the primary revenue driver.",     AMBER),
    ("🚛", "Commercial Vehicles", "Commercial Vehicles cohort not yet started.\nNo performance data available. Prioritize next.",       RGBColor(0x88,0x99,0xAA)),
]
for i, (icon, title, body, col) in enumerate(learnings):
    x = 0.35 + (i % 3) * 4.3
    y = 1.4 if i < 3 else 4.0
    rect(s6, x, y, 0.55, 1.8, col)
    label(s6, icon, x+0.05, y+0.55, 0.45, 0.55, 18, False, WHITE, PP_ALIGN.CENTER)
    rect(s6, x+0.55, y, 3.65, 1.8, GREY_LIGHT, col, 0.5)
    label(s6, title, x+0.7, y+0.12, 3.35, 0.38, 11, True, col)
    label(s6, body, x+0.7, y+0.52, 3.35, 1.15, 9, False, TEXT_DARK)

label(s6, "6", 12.8, 7.1, 0.4, 0.3, 10, False, RGBColor(0xAA,0xAA,0xAA))

# ══════════════════════════════════════════════════════════════
# SLIDE 7 — Strategic Understanding
# ══════════════════════════════════════════════════════════════
s7 = prs.slides.add_slide(blank_layout)
bg(s7, WHITE)
rect(s7, 0, 0, 13.33, 1.1, BLUE_DARK)
label(s7, "What This Means Going Forward", 0.4, 0.15, 10, 0.6, 22, True, WHITE)
label(s7, "STRATEGIC UNDERSTANDING", 0.4, 0.72, 6, 0.3, 9, False, ACCENT_CYAN)

strategic = [
    ("✅ Proven ROI",             "Affinity cohorts are proven to\ndrive measurable, significant ROI\nacross automobile campaigns.",            BLUE_DARK),
    ("🔗 Strong Alignment",       "Data science models align well\nwith campaign execution and\nbusiness revenue targets.",                  BLUE_MID),
    ("🎯 Prioritize High Perf.",  "Focus on V2-style cohorts.\nDouble down on WhatsApp.\nReduce spend on underperforming channels.",         GREEN),
    ("🔧 Optimize Funnel",        "Improve mid-funnel conversion.\nReduce drop-offs at engagement\nand lead generation stages.",              AMBER),
    ("📈 Expand Coverage",        "Activate Commercial Vehicles.\nBuild new affinity cohorts for\nnew car segments and brands.",              BLUE_LIGHT),
    ("🤖 Automate & Scale",       "Integrate with DSP platforms.\nAutomate reporting and cohort\nrefresh cycles.",                           RGBColor(0x44,0x44,0x77)),
]
for i, (t, b, col) in enumerate(strategic):
    x = 0.35 + (i % 3) * 4.3
    y = 1.4 if i < 3 else 4.1
    rect(s7, x, y, 4.0, 2.4, col)
    label(s7, t, x+0.15, y+0.15, 3.7, 0.45, 12, True, WHITE)
    rect(s7, x+0.15, y+0.62, 3.7, 0.03, WHITE)
    label(s7, b, x+0.15, y+0.78, 3.7, 1.45, 9.5, False, WHITE)

label(s7, "7", 12.8, 7.1, 0.4, 0.3, 10, False, RGBColor(0xAA,0xAA,0xAA))

# ══════════════════════════════════════════════════════════════
# SLIDE 8 — Scaling Strategy (partially blank)
# ══════════════════════════════════════════════════════════════
s8 = prs.slides.add_slide(blank_layout)
bg(s8, WHITE)
rect(s8, 0, 0, 13.33, 1.1, BLUE_DARK)
label(s8, "Scaling Affinity-Based Cohorts for Auto", 0.4, 0.15, 11, 0.6, 22, True, WHITE)
label(s8, "ROADMAP — TO BE DEFINED", 0.4, 0.72, 6, 0.3, 9, False, AMBER)

roadmap_items = [
    ("Phase 1\nExpansion",       "Expand cohorts to new\nauto segments & brands",     BLUE_DARK, "Q3 2026"),
    ("Phase 2\nChannel Opt.",    "Optimize channel mix.\nReduce CPA by 30%",          BLUE_MID,  "Q3 2026"),
    ("Phase 3\nAutomation",      "Automate reporting &\ncohort refresh pipelines",     BLUE_LIGHT,"Q4 2026"),
    ("Phase 4\nDSP Integration", "Connect with DSP for\nprogrammatic activation",     AMBER,     "Q4 2026"),
]
for i, (phase, desc, col, timeline) in enumerate(roadmap_items):
    x = 0.35 + i * 3.2
    # connector arrow
    if i < 3:
        label(s8, "→", x+3.2-0.35, 2.8, 0.5, 0.5, 20, True, BLUE_MID, PP_ALIGN.CENTER)
    rect(s8, x, 1.4, 2.9, 2.3, col)
    label(s8, phase, x+0.15, 1.5, 2.6, 0.6, 11, True, WHITE)
    label(s8, desc, x+0.15, 2.15, 2.6, 1.0, 9.5, False, WHITE)
    rect(s8, x, 3.7, 2.9, 0.38, RGBColor(0xEE,0xF2,0xFF), col, 0.5)
    label(s8, f"⏱ {timeline}", x+0.1, 3.74, 2.7, 0.28, 9, True, col, PP_ALIGN.CENTER)

# Blank space placeholder
rect(s8, 0.35, 4.25, 12.63, 2.15, GREY_LIGHT, RGBColor(0xCC,0xCC,0xCC), 0.5)
label(s8, "[Space reserved for additional roadmap details, KPI targets, and resource planning — to be filled by team]",
      0.55, 4.85, 12.2, 0.8, 11, False, RGBColor(0xAA,0xAA,0xAA), PP_ALIGN.CENTER, italic=True)

label(s8, "8", 12.8, 7.1, 0.4, 0.3, 10, False, RGBColor(0xAA,0xAA,0xAA))

# ─── Save ────────────────────────────────────────────────────
out = "/Users/211599/Downloads/User-Affinity-Modeling-AutoCampaigns.pptx"
prs.save(out)
print("Saved:", out)
