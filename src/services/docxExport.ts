import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  TabStopPosition,
  TabStopType,
  TextRun,
} from 'docx';
import { COLOR_THEMES, CV_LABELS } from '@/cv-templates/themes';
import { safeFilename } from '@/lib/vietnamese';
import type { CV } from '@/types/cv';

const FONT = 'Arial';

function hex(color: string): string {
  return (color || '#062E24').replace('#', '').slice(0, 6).toUpperCase();
}

function heading(text: string, color: string): Paragraph {
  return new Paragraph({
    spacing: { before: 260, after: 90 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color, space: 2 } },
    children: [new TextRun({ text: text.toUpperCase(), bold: true, size: 22, color, font: FONT, characterSpacing: 20 })],
  });
}

function lineWithDate(left: string, right: string, sub?: string): Paragraph[] {
  const out = [
    new Paragraph({
      spacing: { before: 120, after: 20 },
      tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
      children: [
        new TextRun({ text: left, bold: true, size: 21, font: FONT }),
        ...(right ? [new TextRun({ text: `\t${right}`, size: 19, color: '6B7472', font: FONT })] : []),
      ],
    }),
  ];
  if (sub) {
    out.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: sub, italics: true, size: 20, color: '2F3B39', font: FONT })] }));
  }
  return out;
}

function bullet(text: string): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 30 },
    children: [new TextRun({ text, size: 20, font: FONT })],
  });
}

function body(text: string): Paragraph {
  return new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text, size: 20, font: FONT })] });
}

/** Dựng CV dạng Word (DOCX) gọn, chuẩn ATS: một cột, tiêu đề rõ, chữ Arial. */
export function buildCvDocx(cv: CV): Document {
  const d = cv.data;
  const L = CV_LABELS[cv.language];
  const color = hex(COLOR_THEMES[cv.colorTheme]?.primary || '#062E24');
  const present = L.present;
  const children: Paragraph[] = [];

  children.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 40 },
      children: [new TextRun({ text: d.personal.fullName || cv.title, bold: true, size: 40, color, font: FONT })],
    }),
  );
  if (d.personal.jobTitle) {
    children.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: d.personal.jobTitle, bold: true, size: 24, font: FONT, color: 'C2410C' })] }));
  }
  const contactRuns: Array<TextRun | ExternalHyperlink> = [];
  const contacts = [d.personal.email, d.personal.phone, d.personal.location].filter((x): x is string => Boolean(x && x.trim()));
  contacts.forEach((c, i) => {
    if (i) contactRuns.push(new TextRun({ text: '  ·  ', size: 19, color: '9A9A9A', font: FONT }));
    contactRuns.push(new TextRun({ text: c, size: 19, font: FONT }));
  });
  if (d.personal.website?.trim()) {
    if (contactRuns.length) contactRuns.push(new TextRun({ text: '  ·  ', size: 19, color: '9A9A9A', font: FONT }));
    const url = /^https?:\/\//i.test(d.personal.website) ? d.personal.website : `https://${d.personal.website}`;
    contactRuns.push(
      new ExternalHyperlink({ link: url, children: [new TextRun({ text: d.personal.website, size: 19, style: 'Hyperlink', font: FONT })] }),
    );
  }
  if (contactRuns.length) children.push(new Paragraph({ spacing: { after: 120 }, children: contactRuns }));
  if (d.personal.summary?.trim()) children.push(body(d.personal.summary.trim()));

  if (d.experiences.length) {
    children.push(heading(L.experienceLong, color));
    for (const e of d.experiences) {
      const range = [e.startYear, e.current ? present : e.endYear].filter(Boolean).join(' – ');
      children.push(...lineWithDate(e.position, range, e.company));
      e.bullets.filter((b) => b.trim()).forEach((b) => children.push(bullet(b.trim())));
    }
  }

  if (d.projects.length) {
    children.push(heading(L.projectsLong, color));
    for (const p of d.projects) {
      children.push(...lineWithDate(p.name, p.year || '', p.role ? `${L.rolePrefix} ${p.role}` : undefined));
      if (p.description?.trim()) children.push(body(p.description.trim()));
      if (p.result?.trim()) children.push(bullet(`${L.resultPrefix} ${p.result.trim()}`));
    }
  }

  if (d.education.length) {
    children.push(heading(L.education, color));
    for (const ed of d.education) {
      children.push(...lineWithDate(ed.degree, [ed.startYear, ed.endYear].filter(Boolean).join(' – '), ed.school));
      ed.bullets.filter((b) => b.trim()).forEach((b) => children.push(bullet(b.trim())));
    }
  }

  const activities = d.activities || [];
  if (activities.length) {
    children.push(heading(L.activities, color));
    for (const a of activities) {
      children.push(...lineWithDate(a.title, a.period || '', a.organization));
      if (a.description?.trim()) children.push(body(a.description.trim()));
    }
  }

  const skills = d.skills.map((s) => s.name.trim()).filter(Boolean);
  if (skills.length) {
    children.push(heading(L.skills, color));
    children.push(body(skills.join(' · ')));
  }

  if (d.certificates.length) {
    children.push(heading(L.certificates, color));
    d.certificates.forEach((c) => children.push(bullet([c.name, c.issuer, c.year].filter(Boolean).join(' · '))));
  }

  const awards = d.awards || [];
  if (awards.length) {
    children.push(heading(L.awards, color));
    awards.forEach((a) => children.push(bullet([a.title, a.issuer, a.year].filter(Boolean).join(' · '))));
  }

  return new Document({
    creator: 'CareerID',
    title: cv.title,
    description: 'CV tạo bằng CareerID',
    styles: { default: { document: { run: { font: FONT, size: 20 } } } },
    sections: [{ properties: { page: { margin: { top: 900, bottom: 900, left: 1000, right: 1000 } } }, children }],
  });
}

export async function exportCvDocx(cv: CV): Promise<string> {
  const blob = await Packer.toBlob(buildCvDocx(cv));
  const fileName = `${safeFilename(cv.title)}.docx`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  return fileName;
}
