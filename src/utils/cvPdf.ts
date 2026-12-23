import { jsPDF } from 'jspdf';
import { PortfolioData } from '../data/portfolioData';

const SKILL_GROUPS: { group: string; items: string }[] = [
  {
    group: 'LLMs & Agentic AI',
    items: 'Claude, Gemini, CrewAI, LangChain, LlamaIndex (RAG), Tool-Calling, Deterministic KAG, Evals',
  },
  {
    group: 'NLP & Multimodal ML',
    items: 'PyTorch, XLM-RoBERTa-Large, mBERT, Hugging Face, CNN, MFCC / Librosa, Voice Cloning',
  },
  {
    group: 'Backend & Cloud',
    items: 'Python, FastAPI, Streamlit, FFmpeg, Docker, AWS, Azure, Vercel, Selenium',
  },
  {
    group: 'Frontend & Systems',
    items: 'React, TypeScript, Vite, Three.js, REST APIs, Git / GitHub (40 public repos)',
  },
];

const KEY_HIGHLIGHTS: string[] = [
  'Rank #3 (0.6438 Macro F1) in Tamil Multimodal Hate Speech Detection at DravidianLangTech @ NAACL 2025.',
  '0.9298 F1-score (Rank #8 Tamil) & 0.8797 F1 (Rank #11 Malayalam) in AI Content Detection at NAACL 2025.',
  '92.99% dev accuracy (0.362 Macro F1) in Depression Sign Detection at LT-EDI 2023; Springer CCIS Vol. 2046.',
  'Shipped end-to-end production Voice Ordering AI (Vercel + AWS), 7-stage Speech Dubbing, and 40 GitHub repos.',
];

export function downloadExecutiveCvPdf(
  data: PortfolioData,
  audience: 'fulltime' | 'b2b' = 'fulltime'
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const pageH = 297;
  const margin = 12;
  const contentW = pageW - margin * 2; // 186mm

  // Top terracotta accent rule
  doc.setFillColor(201, 68, 38);
  doc.rect(margin, 8.5, contentW, 1.2, 'F');

  let y = 15;

  // Status eyebrow
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(35, 116, 85);
  doc.text(
    audience === 'fulltime'
      ? 'OPEN TO FULL-TIME AI ENGINEERING ROLES · APPLIED NLP & PRODUCTION LLM SYSTEMS'
      : 'AVAILABLE FOR FREELANCE AI BUILDS & OFFICIAL B2B ENGINEERING CONTRACTS',
    margin,
    y
  );

  y += 6.4;

  // Name & Location
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18.5);
  doc.setTextColor(17, 20, 24);
  doc.text(data.profile.name, margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(85, 94, 103);
  doc.text(data.profile.location, pageW - margin, y, { align: 'right' });

  y += 4.8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.6);
  doc.setTextColor(55, 65, 81);
  doc.text(data.profile.title, margin, y);

  y += 4.8;

  // Clickable Contact & Verification Links Bar
  const contactLinks: { label: string; url: string }[] = [
    { label: data.profile.email, url: `mailto:${data.profile.email}` },
    { label: 'github.com/prethish004', url: data.profile.githubUrl },
    { label: 'linkedin.com/in/prethish-ga', url: data.profile.linkedinUrl },
    { label: 'ACL Anthology (4 Papers)', url: data.profile.scholarUrl },
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.0);
  let linkX = margin;
  contactLinks.forEach((item, idx) => {
    doc.setTextColor(201, 68, 38);
    doc.textWithLink(item.label, linkX, y, { url: item.url });
    linkX += doc.getTextWidth(item.label);
    if (idx < contactLinks.length - 1) {
      doc.setTextColor(130, 138, 148);
      const sep = '  ·  ';
      doc.text(sep, linkX, y);
      linkX += doc.getTextWidth(sep);
    }
  });

  y += 3.4;
  doc.setDrawColor(212, 216, 221);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageW - margin, y);

  // Executive Summary
  y += 4.8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.setTextColor(40, 48, 58);
  const bioLines = doc.splitTextToSize(data.profile.shortBio, contentW) as string[];
  doc.text(bioLines, margin, y, { lineHeightFactor: 1.34 });
  y += bioLines.length * 3.85 + 2.8;

  doc.line(margin, y, pageW - margin, y);
  y += 5.4;

  // Two-column layout
  const leftX = margin;
  const leftW = 79;
  const colGap = 8;
  const rightX = margin + leftW + colGap;
  const rightW = contentW - leftW - colGap; // 99mm

  const drawSectionHeader = (title: string, x: number, curY: number, w: number): number => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(201, 68, 38);
    doc.text(title.toUpperCase(), x, curY);
    doc.setDrawColor(220, 224, 230);
    doc.setLineWidth(0.28);
    doc.line(x, curY + 1.5, x + w, curY + 1.5);
    return curY + 5.4;
  };

  // ================= LEFT COLUMN (Full balanced fill down to ~276mm) =================
  let ly = y;
  ly = drawSectionHeader('Experience', leftX, ly, leftW);

  for (const exp of data.experience) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    doc.setTextColor(17, 20, 24);
    const compLines = doc.splitTextToSize(exp.company, leftW - 34) as string[];
    doc.text(compLines, leftX, ly, { lineHeightFactor: 1.22 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(100, 108, 118);
    doc.text(exp.period, leftX + leftW, ly, { align: 'right' });

    ly += compLines.length * 3.5 + 0.4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.7);
    doc.setTextColor(55, 65, 81);
    doc.text(exp.role, leftX, ly);

    ly += 3.6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.45);
    doc.setTextColor(65, 74, 84);
    const sumLines = doc.splitTextToSize(exp.summary, leftW) as string[];
    doc.text(sumLines, leftX, ly, { lineHeightFactor: 1.3 });
    ly += sumLines.length * 3.35 + 0.8;

    for (const hl of exp.highlights.slice(0, 2)) {
      const hlLines = doc.splitTextToSize(`• ${hl}`, leftW - 1.5) as string[];
      doc.text(hlLines, leftX + 1.2, ly, { lineHeightFactor: 1.28 });
      ly += hlLines.length * 3.25 + 0.6;
    }
    ly += 2.8;
  }

  ly += 1.5;
  ly = drawSectionHeader('Education', leftX, ly, leftW);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.3);
  doc.setTextColor(17, 20, 24);
  const eduTitleLines = doc.splitTextToSize(data.education.institution, leftW - 22) as string[];
  doc.text(eduTitleLines, leftX, ly);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(100, 108, 118);
  doc.text(data.education.period, leftX + leftW, ly, { align: 'right' });
  ly += eduTitleLines.length * 3.6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.7);
  doc.setTextColor(55, 65, 81);
  const degLines = doc.splitTextToSize(data.education.degree, leftW) as string[];
  doc.text(degLines, leftX, ly, { lineHeightFactor: 1.28 });
  ly += degLines.length * 3.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(65, 74, 84);
  const eduNoteLines = doc.splitTextToSize(data.education.notes, leftW) as string[];
  doc.text(eduNoteLines, leftX, ly, { lineHeightFactor: 1.3 });
  ly += eduNoteLines.length * 3.35 + 4.0;

  ly = drawSectionHeader('Technical Skills', leftX, ly, leftW);
  for (const row of SKILL_GROUPS) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(17, 20, 24);
    doc.text(`${row.group}:`, leftX, ly);
    ly += 3.3;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.35);
    doc.setTextColor(65, 74, 84);
    const itemLines = doc.splitTextToSize(row.items, leftW) as string[];
    doc.text(itemLines, leftX, ly, { lineHeightFactor: 1.28 });
    ly += itemLines.length * 3.25 + 2.0;
  }

  ly += 1.5;
  ly = drawSectionHeader(
    audience === 'b2b' ? 'Engagement & Benchmarks' : 'Benchmarks & Impact',
    leftX,
    ly,
    leftW
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  doc.setTextColor(55, 65, 81);
  for (const item of KEY_HIGHLIGHTS) {
    if (ly > pageH - 16) break;
    const hLines = doc.splitTextToSize(`• ${item}`, leftW - 1.5) as string[];
    doc.text(hLines, leftX + 1.0, ly, { lineHeightFactor: 1.28 });
    ly += hLines.length * 3.2 + 1.2;
  }

  // ================= RIGHT COLUMN (Full balanced fill down to ~276mm) =================
  let ry = y;
  ry = drawSectionHeader('Selected AI Systems', rightX, ry, rightW);

  for (const proj of data.projects) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(17, 20, 24);
    const titleLines = doc.splitTextToSize(proj.title, rightW) as string[];
    doc.text(titleLines, rightX, ry, { lineHeightFactor: 1.24 });
    ry += titleLines.length * 3.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    doc.setTextColor(35, 116, 85);
    doc.text(proj.category, rightX, ry);

    if (proj.demoLink) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.0);
      doc.setTextColor(201, 68, 38);
      const lbl = 'Source Repo ->';
      doc.textWithLink(lbl, rightX + rightW - doc.getTextWidth(lbl), ry, { url: proj.demoLink });
    }

    ry += 3.3;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(55, 65, 81);
    const pLines = doc.splitTextToSize(proj.outcome, rightW) as string[];
    doc.text(pLines, rightX, ry, { lineHeightFactor: 1.28 });
    ry += pLines.length * 3.3;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.0);
    doc.setTextColor(95, 104, 114);
    doc.text(proj.stack.slice(0, 4).join(' · '), rightX, ry);
    ry += 4.3;
  }

  ry += 1.4;
  ry = drawSectionHeader(
    `Peer-Reviewed Publications (${data.publications.length})`,
    rightX,
    ry,
    rightW
  );

  for (const pub of data.publications) {
    if (ry > pageH - 16) break;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    doc.setTextColor(201, 68, 38);
    const venueLabel = `${pub.publisher} (${pub.year})`;
    const venueLines = doc.splitTextToSize(venueLabel, rightW - 22) as string[];
    doc.text(venueLines, rightX, ry, { lineHeightFactor: 1.2 });

    if (pub.url) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.0);
      const lbl = 'Paper Link ->';
      doc.textWithLink(lbl, rightX + rightW - doc.getTextWidth(lbl), ry, { url: pub.url });
    }
    ry += venueLines.length * 3.1 + 0.4;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.65);
    doc.setTextColor(17, 20, 24);
    const pubTitleLines = doc.splitTextToSize(pub.title, rightW) as string[];
    doc.text(pubTitleLines, rightX, ry, { lineHeightFactor: 1.25 });
    ry += pubTitleLines.length * 3.3;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(75, 84, 94);
    const pubSumLines = doc.splitTextToSize(pub.summary, rightW) as string[];
    doc.text(pubSumLines, rightX, ry, { lineHeightFactor: 1.26 });
    ry += pubSumLines.length * 3.15 + 2.5;
  }

  // Subtle footer
  doc.setDrawColor(225, 228, 232);
  doc.line(margin, pageH - 11, pageW - margin, pageH - 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.0);
  doc.setTextColor(120, 128, 138);
  doc.text(
    `${data.profile.name} · ${data.profile.email} · ${data.profile.availability}`,
    margin,
    pageH - 7.0
  );
  doc.text('1 / 1', pageW - margin, pageH - 7.0, { align: 'right' });

  doc.save('Prethish_GA_CV.pdf');
}
