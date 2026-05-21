from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable, Table, TableStyle, KeepTogether

OUTPUT = '/Users/211599/Downloads/Mohd_Suhail_Deployment_Strategist.pdf'

doc = SimpleDocTemplate(OUTPUT, pagesize=A4,
    leftMargin=11*mm, rightMargin=11*mm, topMargin=9*mm, bottomMargin=7*mm)

DARK   = colors.HexColor('#0F1C2E')
ACCENT = colors.HexColor('#1A56DB')
MID    = colors.HexColor('#374151')
WHITE  = colors.white
COL_W  = 178*mm

def S(**kw): return ParagraphStyle('_', **kw)
name_s    = S(fontName='Helvetica-Bold', fontSize=18, textColor=DARK,   spaceAfter=0.8*mm)
tag_s     = S(fontName='Helvetica',      fontSize=8,  textColor=ACCENT, spaceAfter=1*mm)
contact_s = S(fontName='Helvetica',      fontSize=7.5,textColor=MID,    spaceAfter=0)
sec_s     = S(fontNsec_s     = S(fontNsec_s     = S(fontNsec_s     = S(fontNsec_s     = S(fontNsecvetica-Bold', fontSize=8.5,textColor=DARK,   spaceAfter=0.3*mm)
co_s      = S(fontName='Hco_s      = S(fontName='Hco5,textColor=ACCENT, spaceAfter=0.8*mm)
b_s       = S(fontName='Helvetica',      fontSize=7.5,textColor=MID,    leftIndent=7, firstLineIndent=-7, spaceAfterb_s       = S(fontName='Helvetica',      fontSize=7.5,textColor=MID,ze=7.5,textColor=MID,    spaceAfter=1.2*mm, leading=10)
sk_s      = S(fontName='Helvetica',      fontSize=7.3,textColor=MID,    sk_s      = S(fontName='Helvet   t =sk_s      = S(fontName='Helvetic</b>', sec_s)]], colWidths=[COL_W])
    t.setStyle(TableStyle([
        ('BACKG        ('BACKG        ('BACKG        ('TOPPADDING',(0,0),(-1,-1),2),('BOTTOMPADDING',(0,0),(-1,-1),2),
        ('LEFTPADDING',(0,0),(-1,-1),4)]))
    return t

def b(text): return Paragraph('• ' + text, b_s)
def sp(h=1): return Spacer(1, h*mm)

story = []

# HEADER
story += [
    Paragraph('MOHD SUHAIL', name_s),
    Paragraph('Deployment Strategist  &middot;  AI Transformation &amp; Enterprise Delivery  &middot;  Agentic AI  &middot;  GenAI', tag_s),
    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Para  linked    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Para  linked    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Para  linke   Paragraph('AI-native trans    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Para  linked    Paragraph('    Paragraph('    Paragraph('    Paragraph('  ents and driving AI products from sc    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Paragraph('    Para  linked    Paragratechnical fluency (Azure OpenAI, '
        'AWS Bedrock, LangChain, vector search) paired with strong senior stakeholder management and squad lead      .', body_s)]

# EXPERIENCE
story += [hdr('PROFESSIONAL EXPERIENCstory += [hdr('PROFESSIONAL EXPERIENCstory += [hdr('PROFESSIONAL EXPERIENCstory += [hdr('PROFESSIONAL EXPERIENCstory += [hdr('PROFESSIONAL),
    Paragraph('HT Media Group  &middot;  Nov 2022 - Present', co_s),
    b('Led 0-to-1 discovery with 15+ enterprise clients, scoped AI use cases, and drove deployments from concept to GA; 90%+ on-time delivery across all engagements.'),
    b('Deployed multi-agent Agentic AI conversational platform end-to-end - scaled to 1M+ monthly interactions and $100K+/month revenue.'),
    b('Shipped Agentic Voice AI (VAD-STT-LLM-TTS) for outbound lead gen and inbound support; +30% lead conversion, $50K+ annual revenue.'),
    b('Built LangGraph orchestration with tool-calling loops, intent routing, and memory; +22% precision, +18% recall on intent classification.'),
    b('Shipped RAG lead validation en    b('Shipped RAG lead validation en    b('Shipped RAG lead validation en    b('Shipped RAG lead validation en    b('Shipped R(LangChain) automating PRDs, Jira stories, and research; 90%+ adoption across product teams.'),
]))

story.append(sp(1))
story.append(KeepTogether([
    Paragraph('Senior Product Manager - FinTec    Paragraph('Senior Product Manager - FinTec    Paragraph('ytm (One97 Communications)  &middot;  Jun 2020 - Oct 2022', co_s),
    b('Enterprise-scale merchant onboarding for 3M+ merchants (500K+/year); full delivery cycle from discovery through adoption; TAT reduced by 80%.'),
    b('Led migration from third-party to in-house CRM/compliance platform; $776K annual savings; c    b('Led migration from third-party to in-house CRM/compliance platform; $776K annual savings; c    b('Led migration from third-party to%;    b('Led migration from third-party to in-house CRM/compliance platform; $776K annual savings; c    b('Led migration from third-party lytics', role_s),
    Paragraph('Spiceworks Ziff Davis  &middot;  Jan 2019 - May 2020', co_s),
    b('Built Catalyst B2B analytics platform 0-to-1; scaled to $1M+/month ARR across 50+ enterprise clients in North America and EMEA.'),
    b('Shipped ML-based audience enrichment; +19% CTR uplift for 200+ enterprise advertiser    b('Shipped ML-based audience enrichment; +19% CTR uplift for 200+ enterprise advertiser    b('Shipped ML-based audience enrichment; +19% CTR uplift for 200+ en

# SKILLS
# SKILLS
ipped ML-based audience enrichment; +19% CTR uplift for 200+ enterprise advertiser    b('Shipped ML-based audience enrichment; +19% CTot; Agentic Workflows &middot; Vector Search &middot; Azure OpenAI &middot; AWS Bedrock &middot; Prompt Engineering'),
    ('<b>Enterprise Delivery</b>', '0-to-1 Discovery &middot; Use Case Scoping &middot; Stakeholder Management &middot; Cross-functional Squads &middot; Agile &middot; 90%+ On-time Delivery'),
    ('<b>Technical</b>', 'Vibe Coding (Cursor + Claude) &middot; SQL &middot; A/B Testing    ('<b>Technical</b>', 'Vibe Coding (Cursor + Claude) &middot; SQL &mi   ('    ('<b>Technical</b>', 'Vibe Coding (Cursor + Claude) &middot; SQL &middot; A/B Testing    ('<b>Technical</b>', 'Vibe Coding (Curso),
]
for row in skills:
    t = Table([[Paragraph(row[0], sk_s), Paragraph(row[1], sk_s)]], colWidths=[30*mm, 148*mm])
    t.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),
        ('TOPPADDING',(0,0),(-1,-1),1.5),('BOTTOMPADDING',(0,0),(-1,-1),1.5),
        ('LEFTPADDING',        ('LEFTPADDING',        ('LEFTPADDING',        ('LEFTPADDING',        ('LEFTPADDING',        ('LEFTPADDING',        ('LEFTPADDING',        ('LEFTPADDING',        ('LEFTPADDING',        ('LEFTPADDING',        ('LEFTPADDING',        ('LEFTPADDINGand Scale</i> - bit.ly/3GUfqV2', body_s)]

doc.build(story)
print('PDF saved: ' + OUTPUT)
