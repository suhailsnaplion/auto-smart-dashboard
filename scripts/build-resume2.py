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
CW     = 178*mm

def mk(fn, fs, tc, **kw):
    return ParagraphStyle('_', fontName=fn, fontSize=fs, textColor=tc, **kw)

name_s    = mk('Helvetica-Bold', 18, DARK,   spaceAfter=0.8*mm)
tag_s     = mk('Helvetica',       8, ACCENT, spaceAfter=1*mm)
contact_s = mk('Helvetica',     7.5, MID,    spaceAfter=0)
sec_s     = mk('Helvetica-Bold', 7.8, WHITE)
role_s    = mk('Helvetica-Bold', 8.5, DARK,  spaceAfter=0.3*mm)
co_s      = mk('Helvetica',      7.5, ACCENT,spaceAfter=0.8*mm)
b_s       = mk('Helvetica',      7.5, MID,   leftIndent=7, firstLineIndent=-7, spaceAfter=1.2*mm, leading=10)
body_s    = mk('Helvetica',      7.5, MID,   spaceAfter=1.2*mm, leading=10)
sk_s      = mk('Helvetica',      7.3, MID,   leading=10)

def hdr(title):
    t = Table([[Paragraph('<b>'+title+'</b>', sec_s)]], colWidths=[CW])
    t.setStyle(TableStyle([
        ('BACKGROUND',(0,0),(-1,-1),ACCENT),
        ('TOPPADDING',(0,0),(-1,-1),2),
        ('BOTTOMPADDING',(0,0),(-1,-1),2),
        ('LEFTPADDING',(0,0),(-1,-1),4),
    ]))
    return t

def b(text):
    return Paragraph('&#8226; ' + text, b_s)

def sp(h=1):
    return Spacer(1, h*mm)

story = []

# HEADER
story.append(Paragraph('MOHD SUHAIL', name_s))
story.append(Paragraph('Deployment Strategist  |  AI Transformation &amp; Enterprise Delivery  |  Agentic AI  |  GenAI', tag_s))
story.append(Paragraph('+91-8130223324  |  Suhail119@gmail.com  |  New Delhi, India  |  linkedin.com/in/suhail119  |  bit.ly/3GUfqV2', contact_s))
story.append(sp(1.2))
story.append(HRFlowable(width='100%', thickness=0.6, color=ACCENT, spaceAfter=2*mm))

# SUMMARY
story.append(hdr('PROFESSIONAL SUMMARY'))
story.append(sp(1.2))
story.append(Paragraph(
    'AI-native transformation leader with 9+ years deploying Agentic AI, GenAI, and enterprise platforms at scale. '
    'Proven record leading 0-to-1 discovery with 15+ enterprise clients and driving AI products from scoping to production: '
    'LangGraph multi-agent systems, RAG pipelines, Voice AI, and LLM-powered search. Deep technical fluency (Azure OpenAI, '
    'AWS Bedrock, LangChain, vector search) paired with strong senior stakeholder management and cross-functional squad leadership.',
    body_s))

# EXPERIENCE
story.append(hdr('PROFESSIONAL EXPERIENCE'))
story.append(sp(1.2))

story.append(KeepTogether([
    Paragraph('Principal Product Manager - GenAI, Agentic AI &amp; Enterprise Delivery', role_s),
    Paragraph('HT Media Group  |  Nov 2022 - Present', co_s),
    b('Led 0-to-1 discovery with 15+ enterprise clients, scoped AI use cases, and drove deployments from concept to GA; 90%+ on-time delivery.'),
    b('Deployed multi-agent Agentic AI conversational platform end-to-end - scaled to 1M+ monthly interactions and $100K+/month revenue.'),
    b('Shipped Agentic Voice AI (VAD-STT-LLM-TTS) for outbound lead gen and inbound support; +30% lead conversion, $50K+ annual revenue.'),
    b('Built LangGraph orchestration with tool-calling loops, intent routing, and memory; +22% precision and +18% recall on intent classification.'),
    b('Shipped RAG lead validation engine; reduced corrupted lead data from 30% to under 5%, improving enterprise client campaign ROI.'),
    b('Built AI PM Agent (LangChain) automating PRDs, Jira stories, and research; 90%+ adoption across product teams.'),
]))

story.append(sp(1))

story.append(KeepTogether([
    Paragraph('Senior Product Manager - FinTech Platform &amp; Merchant Growth', role_s),
    Paragraph('Paytm (One97 Communications)  |  Jun 2020 - Oct 2022', co_s),
    b('Enterprise-scale merchant onboarding for 3M+ merchants (500K+/year); full delivery cycle from discovery to adoption; TAT reduced 80%.'),
    b('Led migration to in-house CRM and compliance platform; $776K annual savings; aligned legal, finance, and engineering stakeholders.'),
    b('Shipped AI-powered KYC/AML automation; non-compliance dropped from 60% to under 10%; onboarding completion +45%.'),
]))

story.append(sp(1))

story.append(KeepTogether([
    Paragraph('Product Manager - B2B SaaS &amp; Analytics', role_s),
    Paragraph('Spiceworks Ziff Davis  |  Jan 2019 - May 2020', co_s),
    b('Built Catalyst B2B analytics platform 0-to-1; scaled to $1M+/month ARR across 50+ enterprise clients in North America and EMEA.'),
    b('Shipped ML-based audience enrichment for programmatic targeting; +19% CTR uplift for 200+ enterprise advertisers.'),
]))

story.append(sp(0.8))
story.append(Paragraph('<b>Earlier:</b>  Product Manager - CarDekho | CrediHealth | LimeTray  (2016-2018)', body_s))

# SKILLS
story.append(hdr('CORE COMPETENCIES'))
story.append(sp(1.2))

skills = [
    ('<b>AI Deployment</b>', 'LangGraph | LangChain | RAG Pipelines | Agentic Workflows | Vector Search | Azure OpenAI | AWS Bedrock | Prompt Engineering'),
    ('<b>Enterprise Delivery</b>', '0-to-1 Discovery | Use Case Scoping | Stakeholder Management | Cross-functional Squads | Agile | 90%+ On-time Delivery'),
    ('<b>Technical</b>', 'Vibe Coding (Cursor + Claude) | SQL | A/B Testing | Funnel Analytics | Figma | API Integrations'),
    ('<b>Domains</b>', 'SaaS | FinTech | AdTech | Media | AI Transformation | OKRs | Roadmapping'),
]
for label, val in skills:
    t = Table([[Paragraph(label, sk_s), Paragraph(val, sk_s)]], colWidths=[30*mm, 148*mm])
    t.setStyle(TableStyle([
        ('VALIGN',(0,0),(-1,-1),'TOP'),
        ('TOPPADDING',(0,0),(-1,-1),1.5),
        ('BOTTOMPADDING',(0,0),(-1,-1),1.5),
        ('LEFTPADDING',(0,0),(-1,-1),0),
        ('RIGHTPADDING',(0,0),(-1,-1),0),
    ]))
    story.append(t)

# EDUCATION
story.append(sp(1))
story.append(hdr('EDUCATION'))
story.append(sp(1.2))
story.append(Paragraph(
    'B.Tech - Delhi Technological University (2012-2016)  |  '
    'Publication: <i>AI Unblocked: Prompt, Ship and Scale</i> - bit.ly/3GUfqV2',
    body_s))

doc.build(story)
print('PDF saved: ' + OUTPUT)
