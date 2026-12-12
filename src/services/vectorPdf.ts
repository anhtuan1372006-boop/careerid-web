import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { cleanBullets, getInitials, hasText } from '@/cv-templates/CvHelpers';
import { COLOR_THEMES, CV_LABELS, type ThemePalette } from '@/cv-templates/themes';
import { safeFilename } from '@/lib/vietnamese';
import type {
  ColorTheme,
  CvData,
  CvLanguage,
  DisplayStyle,
  FontPairing,
  LayoutDensity,
  TemplateId,
} from '@/types/cv';
import type { PaperSize } from './export';

export interface VectorPdfOptions {
  title: string;
  templateId: TemplateId;
  colorTheme: ColorTheme;
  displayStyle: DisplayStyle;
  language: CvLanguage;
  fontPairing?: FontPairing;
  density?: LayoutDensity;
  showMonogram?: boolean;
  paperSize?: PaperSize;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
  data: CvData;
}

type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  const clean = (hex || '#000000').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.slice(0, 6);
  const num = parseInt(full, 16);
  if (!Number.isFinite(num)) return [15, 23, 42];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function blendHex(hexA: string, hexB: string, ratio = 0.5): Rgb {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return [
    Math.round(a[0] + (b[0] - a[0]) * ratio),
    Math.round(a[1] + (b[1] - a[1]) * ratio),
    Math.round(a[2] + (b[2] - a[2]) * ratio),
  ];
}

function defaultSkillPct(idx: number, explicit?: number): number {
  if (typeof explicit === 'number' && explicit >= 10 && explicit <= 100) return explicit;
  const arr = [92, 88, 84, 82, 78, 86, 80, 76];
  return arr[idx % arr.length];
}

const fontBase64Cache = new Map<string, string>();

async function arrayBufferToBase64(buffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(buffer);
  const chunk = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function loadFontBase64(fileName: string): Promise<string> {
  const cached = fontBase64Cache.get(fileName);
  if (cached) return cached;
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const res = await fetch(`${base}/fonts/${fileName}`);
  if (!res.ok) throw new Error(`Không tải được tệp font ${fileName}`);
  const b64 = await arrayBufferToBase64(await res.arrayBuffer());
  fontBase64Cache.set(fileName, b64);
  return b64;
}

async function registerVietnameseFonts(pdf: jsPDF, needLora: boolean): Promise<void> {
  const jobs: Array<Promise<[string, string, string, string]>> = [
    loadFontBase64('Inter-Regular.ttf').then((b64) => ['Inter-Regular.ttf', 'Inter', 'normal', b64]),
    loadFontBase64('Inter-SemiBold.ttf').then((b64) => ['Inter-SemiBold.ttf', 'InterSemi', 'bold', b64]),
    loadFontBase64('Inter-Bold.ttf').then((b64) => ['Inter-Bold.ttf', 'Inter', 'bold', b64]),
  ];
  if (needLora) {
    jobs.push(
      loadFontBase64('Lora-Regular.ttf').then((b64) => ['Lora-Regular.ttf', 'Lora', 'normal', b64]),
      loadFontBase64('Lora-Italic.ttf').then((b64) => ['Lora-Italic.ttf', 'Lora', 'italic', b64]),
      loadFontBase64('Lora-Bold.ttf').then((b64) => ['Lora-Bold.ttf', 'Lora', 'bold', b64]),
    );
  }
  const loaded = await Promise.all(jobs);
  for (const [file, family, style, b64] of loaded) {
    pdf.addFileToVFS(file, b64);
    pdf.addFont(file, family, style);
  }
}

async function makeMaskedAvatarPng(src: string, roundedRatio = 0.5): Promise<string | null> {
  if (!src || typeof document === 'undefined') return null;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = src;
    });
    const size = 320;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const r = Math.min(size / 2, size * roundedRatio);
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.arcTo(size, 0, size, size, r);
    ctx.arcTo(size, size, 0, size, r);
    ctx.arcTo(0, size, 0, 0, r);
    ctx.arcTo(0, 0, size, 0, r);
    ctx.closePath();
    ctx.clip();

    const side = Math.min(img.width, img.height);
    const sx = (img.width - side) / 2;
    const sy = (img.height - side) / 2;
    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

function resolveVectorStyle(
  displayStyle: DisplayStyle,
  templateId: TemplateId,
): 'doanh-nghiep' | 'sang-tao' | 'quoc-te' {
  if (displayStyle === 'doanh-nghiep' || displayStyle === 'hien-dai') return 'doanh-nghiep';
  if (displayStyle === 'sang-tao' || displayStyle === 'bien-tap') return 'sang-tao';
  if (displayStyle === 'quoc-te') return 'quoc-te';
  if (templateId === 'toi-gian' || templateId === 'nghien-cuu') return 'quoc-te';
  if (templateId === 'sang-tao' || templateId === 'hanh-trinh') return 'sang-tao';
  return 'doanh-nghiep';
}

function getMetrics(data: CvData, language: CvLanguage) {
  const exps = data.experiences.filter(
    (e) => hasText(e.company) || hasText(e.position) || cleanBullets(e.bullets).length > 0,
  );
  const edus = data.education.filter(
    (e) => hasText(e.degree) || hasText(e.school) || cleanBullets(e.bullets).length > 0,
  );
  const skills = data.skills.filter((s) => hasText(s.name));
  const projects = data.projects.filter((p) => hasText(p.name) || hasText(p.description));
  const activities = (data.activities || []).filter((a) => hasText(a.title) || hasText(a.description));
  const certificates = (data.certificates || []).filter((c) => hasText(c.name) || hasText(c.issuer));
  const awards = (data.awards || []).filter((a) => hasText(a.title) || hasText(a.description));
  const hobbies = (data.hobbies || []).filter((h) => hasText(h.name));

  const totalBullets = exps.reduce((s, e) => s + cleanBullets(e.bullets).length, 0);
  const isConcise = exps.length <= 2 && projects.length <= 1 && totalBullets <= 6;
  const edusCompact =
    edus.length >= 2 &&
    edus.every((e) => !hasText(e.school) && cleanBullets(e.bullets).length === 0 && e.degree.length <= 32);

  const isEn = language === 'en';
  const years = exps
    .map((e) => Number((e.startYear || '').match(/\d{4}/)?.[0]))
    .filter((y) => Number.isFinite(y) && y >= 1970 && y <= new Date().getFullYear());
  const earliestYear = years.length ? Math.min(...years) : null;
  const hasOngoing = exps.some((e) => e.current);

  const snapshots: Array<{ label: string; value: string }> = [];
  if (earliestYear) {
    const span = Math.max(1, new Date().getFullYear() - earliestYear);
    snapshots.push({
      label: isEn ? 'EXPERIENCE SPAN' : 'GIAI ĐOẠN CÔNG TÁC',
      value: hasOngoing
        ? `${earliestYear} – ${isEn ? 'Present' : 'Nay'} (${span}+ ${isEn ? 'yrs' : 'năm'})`
        : `${earliestYear} – ${exps[0]?.endYear || earliestYear}`,
    });
  } else if (exps.length > 0) {
    snapshots.push({
      label: isEn ? 'ROLES' : 'VỊ TRÍ ĐẢM NHIỆM',
      value: `${exps.length} ${isEn ? 'roles' : 'chặng kinh nghiệm'}`,
    });
  }
  if (edus.length > 0) {
    snapshots.push({
      label: isEn ? 'EDUCATION' : 'TRÌNH ĐỘ ĐÀO TẠO',
      value:
        edus.length >= 2
          ? `${edus.length} ${isEn ? 'degrees' : 'bậc đào tạo'} (${edus[edus.length - 1].degree.slice(0, 14)})`
          : edus[0].degree.slice(0, 24),
    });
  }
  if (skills.length > 0) {
    snapshots.push({
      label: isEn ? 'CORE SKILLS' : 'NĂNG LỰC TRỌNG TÂM',
      value: `${skills.length} ${isEn ? 'key skills' : 'kỹ năng cốt lõi'}`,
    });
  }

  return {
    exps,
    edus,
    skills,
    projects,
    activities,
    certificates,
    awards,
    hobbies,
    isConcise,
    edusCompact,
    snapshots: snapshots.slice(0, 3),
  };
}

function setFill(pdf: jsPDF, rgb: Rgb) {
  pdf.setFillColor(rgb[0], rgb[1], rgb[2]);
}
function setStroke(pdf: jsPDF, rgb: Rgb) {
  pdf.setDrawColor(rgb[0], rgb[1], rgb[2]);
}
function setText(pdf: jsPDF, rgb: Rgb) {
  pdf.setTextColor(rgb[0], rgb[1], rgb[2]);
}

function drawQrVerificationBox(
  pdf: jsPDF,
  x: number,
  y: number,
  w: number,
  theme: ThemePalette,
  language: CvLanguage,
  qrUrl: string,
  qrPng: string,
  qrLabel?: string,
) {
  const h = 23;
  const isEn = language === 'en';
  setFill(pdf, hexToRgb(theme.surfaceTint));
  setStroke(pdf, hexToRgb(theme.borderTint));
  pdf.setLineWidth(0.35);
  pdf.roundedRect(x, y, w, h, 3, 3, 'FD');

  // Accent dot + Title
  setFill(pdf, hexToRgb(theme.secondary));
  pdf.circle(x + 5.2, y + 5.8, 1.3, 'F');
  pdf.setFont('Inter', 'bold');
  pdf.setFontSize(7.5);
  setText(pdf, hexToRgb(theme.primary));
  pdf.text(
    isEn ? 'VERIFIED DIGITAL PORTFOLIO · CAREERID' : 'HỒ SƠ SỐ CÓ MINH CHỨNG · CAREERID',
    x + 8.2,
    y + 6.7,
  );

  const textW = w - 28;
  pdf.setFont('Inter', 'normal');
  pdf.setFontSize(8);
  setText(pdf, [51, 65, 85]);
  const desc =
    qrLabel ||
    (isEn
      ? 'Scan QR or click link to inspect verified evidence & third-party endorsements.'
      : 'Quét mã QR hoặc bấm liên kết để xem minh chứng dự án và xác nhận từ bên thứ ba.');
  const descLines = pdf.splitTextToSize(desc, textW).slice(0, 2);
  pdf.text(descLines, x + 4.2, y + 11.8, { lineHeightFactor: 1.35 });

  // Clickable URL
  const shortUrl = qrUrl.replace(/^https?:\/\//, '');
  pdf.setFont('Inter', 'normal');
  pdf.setFontSize(7.2);
  setText(pdf, hexToRgb(theme.secondary));
  const clippedUrl = pdf.splitTextToSize(shortUrl, textW)[0] || shortUrl;
  pdf.textWithLink(clippedUrl, x + 4.2, y + 19.6, { url: qrUrl });

  if (qrPng) {
    const qSize = 17.6;
    const qx = x + w - qSize - 3.2;
    const qy = y + 2.7;
    setFill(pdf, [255, 255, 255]);
    setStroke(pdf, hexToRgb(theme.borderTint));
    pdf.roundedRect(qx - 0.8, qy - 0.8, qSize + 1.6, qSize + 1.6, 1.8, 1.8, 'FD');
    pdf.addImage(qrPng, 'PNG', qx, qy, qSize, qSize);
    pdf.link(qx, qy, qSize, qSize, { url: qrUrl });
  }
}

/**
 * Generates a crisp, 100% native vector, selectable Vietnamese text, clickable-link A4/Letter PDF Blob.
 */
export async function renderVectorCvPdfBlob(options: VectorPdfOptions): Promise<Blob> {
  const {
    templateId,
    colorTheme,
    displayStyle,
    language,
    fontPairing,
    density = 'balanced',
    showMonogram = true,
    paperSize = 'a4',
    qrUrl,
    qrLabel,
    showTrustBadges = false,
    data,
  } = options;

  const style = resolveVectorStyle(displayStyle, templateId);
  const theme = COLOR_THEMES[colorTheme] || COLOR_THEMES.emerald;
  const labels = CV_LABELS[language];
  const isEn = language === 'en';
  const effectiveFont: FontPairing =
    fontPairing || (style === 'sang-tao' ? 'editorial' : style === 'quoc-te' ? 'classic' : 'modern');
  const headFont = effectiveFont === 'modern' ? 'Inter' : 'Lora';
  const bodyFont = effectiveFont === 'classic' ? 'Lora' : 'Inter';

  const isLetter = paperSize === 'letter';
  const pageW = isLetter ? 215.9 : 210;
  const pageH = isLetter ? 279.4 : 297;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: isLetter ? 'letter' : 'a4',
    compress: true,
  });

  await registerVietnameseFonts(pdf, effectiveFont !== 'modern');

  const qrPng = qrUrl
    ? await QRCode.toDataURL(qrUrl, {
        width: 300,
        margin: 1,
        color: { dark: theme.primary, light: '#FFFFFF' },
      })
    : '';
  const avatarPng = data.personal.avatar
    ? await makeMaskedAvatarPng(data.personal.avatar, style === 'doanh-nghiep' ? 0.5 : 0.18)
    : null;

  const m = getMetrics(data, language);
  const scaleStep = density === 'compact' ? 0.92 : density === 'airy' || m.isConcise ? 1.07 : 1.0;
  const trustSuffix = (lvl?: number) => {
    if (!showTrustBadges || !lvl) return '';
    if (lvl === 3) return isEn ? '  [Partner Issued]' : '  [Đối tác cấp]';
    if (lvl === 2) return isEn ? '  [Verified]' : '  [Đã xác nhận]';
    if (lvl === 1) return isEn ? '  [With Evidence]' : '  [Có minh chứng]';
    return '';
  };

  /* =========================================================================
   * ARCHITECTURE 1: EXECUTIVE DARK SIDEBAR (doanh-nghiep)
   * =========================================================================*/
  if (style === 'doanh-nghiep') {
    const sbW = 70;
    const mainX = sbW + 9;
    const mainW = pageW - mainX - 9;

    const drawSidebarBg = () => {
      setFill(pdf, hexToRgb(theme.sidebarBg));
      pdf.rect(0, 0, sbW, pageH, 'F');
      // Subtle top radial glow circle
      setFill(pdf, hexToRgb(theme.sidebarBgAlt));
      pdf.circle(12, 14, 34, 'F');
      // Right accent divider strip
      setFill(pdf, hexToRgb(theme.secondary));
      pdf.rect(sbW - 1.1, 0, 1.1, pageH, 'F');
    };

    drawSidebarBg();

    // --- LEFT SIDEBAR CONTENT ---
    let sy = 16;
    if (avatarPng || showMonogram) {
      const cx = sbW / 2;
      const cy = sy + 14;
      if (avatarPng) {
        setStroke(pdf, hexToRgb(theme.sidebarAccent));
        pdf.setLineWidth(0.9);
        pdf.circle(cx, cy, 15.2, 'S');
        pdf.addImage(avatarPng, 'PNG', cx - 14, cy - 14, 28, 28);
      } else {
        // Luxury Double-Ring Executive Monogram Crest
        setFill(pdf, hexToRgb(theme.sidebarBgAlt));
        setStroke(pdf, hexToRgb(theme.sidebarAccent));
        pdf.setLineWidth(0.65);
        pdf.circle(cx, cy, 14.5, 'FD');
        setStroke(pdf, blendHex(theme.sidebarBg, theme.sidebarAccent, 0.45));
        pdf.setLineWidth(0.3);
        pdf.circle(cx, cy, 12.2, 'S');
        pdf.setFont(headFont, 'bold');
        pdf.setFontSize(22);
        setText(pdf, hexToRgb(theme.sidebarText));
        pdf.text(getInitials(data.personal.fullName), cx, cy + 2.2, { align: 'center' });
        setFill(pdf, hexToRgb(theme.secondary));
        pdf.roundedRect(cx - 4.5, cy + 5.2, 9, 1, 0.5, 0.5, 'F');
      }
      sy += 36;
    }

    const drawSbHeading = (title: string) => {
      pdf.setFont('Inter', 'bold');
      pdf.setFontSize(7.8);
      setText(pdf, hexToRgb(theme.sidebarAccent));
      pdf.text(title.toUpperCase(), 7.5, sy);
      const tw = pdf.getTextWidth(title.toUpperCase());
      setStroke(pdf, blendHex(theme.sidebarBg, theme.sidebarAccent, 0.4));
      pdf.setLineWidth(0.3);
      if (7.5 + tw + 3 < sbW - 7.5) {
        pdf.line(7.5 + tw + 2.5, sy - 1, sbW - 7.5, sy - 1);
      }
      sy += 5.2;
    };

    // Contact Info (with real clickable mailto / tel / https links!)
    const contacts: Array<{ label: string; value: string; url?: string }> = [];
    if (hasText(data.personal.email)) {
      contacts.push({ label: 'E', value: data.personal.email.trim(), url: `mailto:${data.personal.email.trim()}` });
    }
    if (hasText(data.personal.phone)) {
      contacts.push({
        label: 'P',
        value: data.personal.phone!.trim(),
        url: `tel:${data.personal.phone!.replace(/\s+/g, '')}`,
      });
    }
    if (hasText(data.personal.location)) {
      contacts.push({ label: 'A', value: data.personal.location.trim() });
    }
    if (hasText(data.personal.website)) {
      const w = data.personal.website.trim();
      contacts.push({ label: 'W', value: w, url: /^https?:\/\//i.test(w) ? w : `https://${w}` });
    }

    if (contacts.length > 0) {
      drawSbHeading(isEn ? 'CONTACT' : 'THÔNG TIN LIÊN HỆ');
      for (const c of contacts) {
        setFill(pdf, hexToRgb(theme.sidebarBgAlt));
        pdf.circle(9.8, sy - 1.2, 2.5, 'F');
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(6.3);
        setText(pdf, hexToRgb(theme.sidebarAccent));
        pdf.text(c.label, 9.8, sy - 0.3, { align: 'center' });

        pdf.setFont('Inter', 'normal');
        pdf.setFontSize(8.2);
        setText(pdf, hexToRgb(theme.sidebarText));
        const lines = pdf.splitTextToSize(c.value, sbW - 21);
        if (c.url) {
          pdf.textWithLink(lines[0], 14, sy, { url: c.url });
          if (lines.length > 1) pdf.text(lines.slice(1), 14, sy + 3.8);
        } else {
          pdf.text(lines, 14, sy);
        }
        sy += lines.length * 3.9 + 2.8;
      }
      sy += 3.5;
    }

    // Skills with visual progress bars
    if (m.skills.length > 0) {
      drawSbHeading(labels.skills);
      const trackW = sbW - 15;
      for (let i = 0; i < m.skills.length; i += 1) {
        const sk = m.skills[i];
        const pct = defaultSkillPct(i, sk.level);
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(8.4);
        setText(pdf, hexToRgb(theme.sidebarText));
        const nameLine = pdf.splitTextToSize(sk.name, trackW - 10)[0] || sk.name;
        pdf.text(nameLine, 7.5, sy);
        pdf.setFont('Inter', 'normal');
        pdf.setFontSize(7.2);
        setText(pdf, hexToRgb(theme.sidebarAccent));
        pdf.text(`${pct}%`, sbW - 7.5, sy, { align: 'right' });

        setFill(pdf, hexToRgb(theme.sidebarBgAlt));
        pdf.roundedRect(7.5, sy + 1.6, trackW, 1.7, 0.8, 0.8, 'F');
        setFill(pdf, hexToRgb(theme.sidebarAccent));
        pdf.roundedRect(7.5, sy + 1.6, (trackW * pct) / 100, 1.7, 0.8, 0.8, 'F');
        sy += 7.2;
      }
      sy += 3.5;
    }

    // Certificates & Awards inside sidebar cards
    if (m.certificates.length > 0 || m.awards.length > 0) {
      drawSbHeading(
        m.certificates.length > 0 && m.awards.length > 0
          ? isEn
            ? 'CREDENTIALS & HONORS'
            : 'CHỨNG CHỈ & GIẢI THƯỞNG'
          : m.certificates.length > 0
            ? labels.certificates
            : labels.awards,
      );
      const cardW = sbW - 15;
      const items = [
        ...m.certificates.map((c) => ({
          title: c.name,
          sub: [c.issuer, c.year].filter(Boolean).join(' · '),
        })),
        ...m.awards.map((a) => ({
          title: a.title,
          sub: [a.issuer, a.year].filter(Boolean).join(' · '),
        })),
      ];
      for (const it of items) {
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(8.3);
        const tLines = pdf.splitTextToSize(it.title, cardW - 6);
        const sLines = it.sub ? pdf.splitTextToSize(it.sub, cardW - 6) : [];
        const ch = 4.2 + tLines.length * 3.7 + (sLines.length ? sLines.length * 3.3 + 1 : 0);
        setFill(pdf, hexToRgb(theme.sidebarBgAlt));
        setStroke(pdf, blendHex(theme.sidebarBg, theme.sidebarAccent, 0.25));
        pdf.setLineWidth(0.25);
        pdf.roundedRect(7.5, sy - 2.6, cardW, ch, 2, 2, 'FD');

        setText(pdf, hexToRgb(theme.sidebarText));
        pdf.text(tLines, 10.5, sy + 1.1, { lineHeightFactor: 1.32 });
        if (sLines.length) {
          pdf.setFont('Inter', 'normal');
          pdf.setFontSize(7.3);
          setText(pdf, hexToRgb(theme.sidebarMuted));
          pdf.text(sLines, 10.5, sy + 1.1 + tLines.length * 3.7 + 0.6);
        }
        sy += ch + 2.4;
      }
      sy += 3;
    }

    // Hobbies
    if (m.hobbies.length > 0 && sy < pageH - 28) {
      drawSbHeading(labels.hobbies);
      let hx = 7.5;
      for (const h of m.hobbies) {
        pdf.setFont('Inter', 'normal');
        pdf.setFontSize(7.6);
        const pw = pdf.getTextWidth(h.name) + 5.2;
        if (hx + pw > sbW - 7) {
          hx = 7.5;
          sy += 6.2;
        }
        setFill(pdf, hexToRgb(theme.sidebarBgAlt));
        pdf.roundedRect(hx, sy - 3.3, pw, 5.2, 2.5, 2.5, 'F');
        setText(pdf, hexToRgb(theme.sidebarText));
        pdf.text(h.name, hx + 2.6, sy);
        hx += pw + 1.8;
      }
    }

    // Sidebar bottom stamp
    setStroke(pdf, blendHex(theme.sidebarBg, theme.sidebarAccent, 0.25));
    pdf.setLineWidth(0.25);
    pdf.line(7.5, pageH - 13, sbW - 7.5, pageH - 13);
    pdf.setFont('Inter', 'bold');
    pdf.setFontSize(7);
    setText(pdf, hexToRgb(theme.sidebarMuted));
    pdf.text('CAREERID · DIGITAL CV', 7.5, pageH - 8.2);

    // --- RIGHT MAIN EDITORIAL CANVAS ---
    // Masthead top tinted band
    const mastheadH = m.snapshots.length >= 2 ? 52 : 36;
    setFill(pdf, hexToRgb(theme.surfaceTint));
    pdf.rect(sbW, 0, pageW - sbW, mastheadH, 'F');
    setStroke(pdf, hexToRgb(theme.borderTint));
    pdf.setLineWidth(0.35);
    pdf.line(sbW, mastheadH, pageW, mastheadH);

    // Kicker + accent bar
    setFill(pdf, hexToRgb(theme.secondary));
    pdf.roundedRect(mainX, 11, 6.5, 1, 0.5, 0.5, 'F');
    pdf.setFont('Inter', 'bold');
    pdf.setFontSize(7.2);
    setText(pdf, hexToRgb(theme.secondary));
    pdf.text(
      isEn ? 'EXECUTIVE CURRICULUM VITAE' : 'HỒ SƠ NĂNG LỰC CHUYÊN NGHIỆP',
      mainX + 8.5,
      12.3,
    );

    // Name
    pdf.setFont(headFont, 'bold');
    pdf.setFontSize(22);
    setText(pdf, hexToRgb(theme.primary));
    const nameLines = pdf.splitTextToSize(
      data.personal.fullName || (isEn ? 'YOUR FULL NAME' : 'HỌ VÀ TÊN'),
      mainW,
    );
    pdf.text(nameLines, mainX, 21.5);
    let my = 21.5 + (nameLines.length - 1) * 8.2;

    if (hasText(data.personal.jobTitle)) {
      my += 6.2;
      pdf.setFont('Inter', 'bold');
      pdf.setFontSize(11.5);
      setText(pdf, hexToRgb(theme.secondary));
      pdf.text(pdf.splitTextToSize(data.personal.jobTitle, mainW)[0], mainX, my);
    }

    // Factual Career Snapshot Metric Cards
    if (m.snapshots.length >= 2) {
      const cols = m.snapshots.length;
      const gap = 2.6;
      const cardW = (mainW - gap * (cols - 1)) / cols;
      const cardY = Math.max(my + 4.5, 34);
      m.snapshots.forEach((snap, idx) => {
        const cx = mainX + idx * (cardW + gap);
        setFill(pdf, [255, 255, 255]);
        setStroke(pdf, hexToRgb(theme.borderTint));
        pdf.setLineWidth(0.3);
        pdf.roundedRect(cx, cardY, cardW, 13, 2, 2, 'FD');
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(6.2);
        setText(pdf, [100, 116, 139]);
        pdf.text(snap.label, cx + 2.8, cardY + 4.5);
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(8);
        setText(pdf, hexToRgb(theme.primary));
        pdf.text(pdf.splitTextToSize(snap.value, cardW - 5)[0] || snap.value, cx + 2.8, cardY + 9.8);
      });
    }

    my = mastheadH + 8;
    const footerLimit = qrUrl ? pageH - 34 : pageH - 14;

    const ensureMainSpace = (needed: number) => {
      if (my + needed > footerLimit) {
        pdf.addPage();
        drawSidebarBg();
        my = 16;
      }
    };

    const drawMainHeading = (title: string) => {
      ensureMainSpace(14);
      setFill(pdf, hexToRgb(theme.secondary));
      pdf.roundedRect(mainX, my - 3.8, 1.5, 4.6, 0.6, 0.6, 'F');
      pdf.setFont(headFont, 'bold');
      pdf.setFontSize(10.5);
      setText(pdf, hexToRgb(theme.primary));
      pdf.text(title.toUpperCase(), mainX + 3.6, my);
      const tw = pdf.getTextWidth(title.toUpperCase());
      setStroke(pdf, hexToRgb(theme.borderTint));
      pdf.setLineWidth(0.4);
      if (mainX + 3.6 + tw + 3 < mainX + mainW) {
        pdf.line(mainX + 3.6 + tw + 2.5, my - 1.2, mainX + mainW, my - 1.2);
      }
      my += 6.2 * scaleStep;
    };

    // Summary Box
    if (hasText(data.personal.summary)) {
      pdf.setFont(effectiveFont === 'modern' ? 'Inter' : 'Lora', effectiveFont === 'modern' ? 'normal' : 'italic');
      pdf.setFontSize(9.5 * scaleStep);
      const sLines = pdf.splitTextToSize(data.personal.summary, mainW - 8);
      const sh = sLines.length * 4.4 * scaleStep + 6.5;
      setFill(pdf, hexToRgb(theme.surfaceTint));
      pdf.roundedRect(mainX, my - 2, mainW, sh, 2.2, 2.2, 'F');
      setFill(pdf, hexToRgb(theme.secondary));
      pdf.rect(mainX, my - 2, 1.3, sh, 'F');
      setText(pdf, [37, 50, 56]);
      pdf.text(sLines, mainX + 4.5, my + 2.6, { lineHeightFactor: 1.45 });
      my += sh + 6 * scaleStep;
    }

    // Experience Timeline
    if (m.exps.length > 0) {
      drawMainHeading(labels.experienceLong);
      const spineX = mainX + 2.2;
      const contentX = mainX + 7.5;
      const contentW = mainW - 7.5;

      const nodePositions: number[] = [];
      for (const exp of m.exps) {
        const bullets = cleanBullets(exp.bullets);
        ensureMainSpace(18);
        const range = exp.startYear
          ? `${exp.startYear} – ${exp.current ? labels.present : exp.endYear || ''}`
          : '';

        nodePositions.push(my - 1.2);

        // Pill date right-aligned
        let pillW = 0;
        if (range) {
          pdf.setFont('Inter', 'bold');
          pdf.setFontSize(7.6);
          pillW = pdf.getTextWidth(range) + 5.5;
          const px = mainX + mainW - pillW;
          setFill(pdf, hexToRgb(theme.surfaceTint));
          setStroke(pdf, hexToRgb(theme.borderTint));
          pdf.setLineWidth(0.25);
          pdf.roundedRect(px, my - 3.9, pillW, 4.9, 2.4, 2.4, 'FD');
          setText(pdf, hexToRgb(theme.primary));
          pdf.text(range, px + pillW / 2, my - 0.6, { align: 'center' });
        }

        // Organization
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(10.5 * scaleStep);
        setText(pdf, hexToRgb(theme.primary));
        const orgText = `${exp.company || exp.position}${trustSuffix(exp.trustLevel)}`;
        const orgLines = pdf.splitTextToSize(orgText, contentW - pillW - 3);
        pdf.text(orgLines, contentX, my);
        my += orgLines.length * 4.6;

        if (hasText(exp.position) && hasText(exp.company)) {
          pdf.setFont('Inter', 'bold');
          pdf.setFontSize(9.2 * scaleStep);
          setText(pdf, hexToRgb(theme.secondary));
          pdf.text(exp.position, contentX, my + 0.5);
          my += 4.8 * scaleStep;
        }

        for (const b of bullets) {
          pdf.setFont(bodyFont, 'normal');
          pdf.setFontSize(9.2 * scaleStep);
          const bLines = pdf.splitTextToSize(b, contentW - 4.5);
          ensureMainSpace(bLines.length * 4.4 + 2);
          setFill(pdf, hexToRgb(theme.secondary));
          pdf.circle(contentX + 1, my - 1.1, 0.75, 'F');
          setText(pdf, [45, 58, 64]);
          pdf.text(bLines, contentX + 4, my, { lineHeightFactor: 1.42 });
          my += bLines.length * 4.35 * scaleStep + 1.2;
        }
        my += 3 * scaleStep;
      }

      // Draw vertical spine first, then hollow accent nodes crisply on top
      if (nodePositions.length > 0) {
        setStroke(pdf, hexToRgb(theme.borderTint));
        pdf.setLineWidth(0.45);
        pdf.line(spineX, nodePositions[0], spineX, Math.max(nodePositions[0] + 6, my - 5));
        for (const ny of nodePositions) {
          setFill(pdf, [255, 255, 255]);
          setStroke(pdf, hexToRgb(theme.secondary));
          pdf.setLineWidth(0.75);
          pdf.circle(spineX, ny, 1.5, 'FD');
        }
      }
      my += 2.5;
    }

    // Education (Academic Grid for compact degrees!)
    if (m.edus.length > 0) {
      drawMainHeading(labels.education);
      if (m.edusCompact) {
        const cols = Math.min(3, m.edus.length);
        const gap = 3;
        const cw = (mainW - gap * (cols - 1)) / cols;
        const ch = 19;
        ensureMainSpace(ch + 4);
        m.edus.forEach((edu, idx) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const ex = mainX + col * (cw + gap);
          const ey = my - 2 + row * (ch + 3);
          setFill(pdf, hexToRgb(theme.surfaceTint));
          setStroke(pdf, hexToRgb(theme.borderTint));
          pdf.setLineWidth(0.3);
          pdf.roundedRect(ex, ey, cw, ch, 2.5, 2.5, 'FD');

          // Numbered badge 01, 02, 03
          setFill(pdf, hexToRgb(theme.primary));
          pdf.roundedRect(ex + 3, ey + 3, 7, 4.4, 2, 2, 'F');
          pdf.setFont('Inter', 'bold');
          pdf.setFontSize(6.8);
          setText(pdf, [255, 255, 255]);
          pdf.text(`0${idx + 1}`, ex + 6.5, ey + 6, { align: 'center' });

          pdf.setFont('Inter', 'bold');
          pdf.setFontSize(9.8);
          setText(pdf, hexToRgb(theme.primary));
          pdf.text(pdf.splitTextToSize(edu.degree, cw - 6)[0] || edu.degree, ex + 3, ey + 13.5);
        });
        const rows = Math.ceil(m.edus.length / cols);
        my += rows * (ch + 3) + 4;
      } else {
        for (const edu of m.edus) {
          ensureMainSpace(14);
          setFill(pdf, hexToRgb(theme.surfaceTint));
          setStroke(pdf, hexToRgb(theme.borderTint));
          pdf.setLineWidth(0.3);
          const degLines = pdf.splitTextToSize(edu.degree, mainW - 28);
          const eh = 7 + degLines.length * 4.2 + (hasText(edu.school) ? 4.2 : 0);
          pdf.roundedRect(mainX, my - 3, mainW, eh, 2.2, 2.2, 'FD');
          pdf.setFont('Inter', 'bold');
          pdf.setFontSize(9.6);
          setText(pdf, hexToRgb(theme.primary));
          pdf.text(degLines, mainX + 3.5, my + 1.2);
          if (edu.startYear || edu.endYear) {
            pdf.setFont('Inter', 'bold');
            pdf.setFontSize(8);
            setText(pdf, [100, 116, 139]);
            pdf.text([edu.startYear, edu.endYear].filter(Boolean).join(' – '), mainX + mainW - 3.5, my + 1.2, {
              align: 'right',
            });
          }
          if (hasText(edu.school)) {
            pdf.setFont('Inter', 'bold');
            pdf.setFontSize(8.4);
            setText(pdf, hexToRgb(theme.secondary));
            pdf.text(edu.school, mainX + 3.5, my + 1.2 + degLines.length * 4.3);
          }
          my += eh + 3;
        }
        my += 2;
      }
    }

    // Projects
    if (m.projects.length > 0) {
      drawMainHeading(labels.projects);
      for (const p of m.projects.slice(0, 4)) {
        ensureMainSpace(16);
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(9.6);
        setText(pdf, hexToRgb(theme.primary));
        pdf.text(`${p.name}${trustSuffix(p.trustLevel)}`, mainX, my);
        if (p.year) {
          pdf.setFont('Inter', 'normal');
          pdf.setFontSize(8);
          setText(pdf, [100, 116, 139]);
          pdf.text(p.year, mainX + mainW, my, { align: 'right' });
        }
        my += 4.3;
        if (p.description) {
          pdf.setFont(bodyFont, 'normal');
          pdf.setFontSize(8.8);
          setText(pdf, [51, 65, 85]);
          const dl = pdf.splitTextToSize(p.description, mainW);
          pdf.text(dl, mainX, my);
          my += dl.length * 4.1;
        }
        if (p.result) {
          pdf.setFont('Inter', 'bold');
          pdf.setFontSize(8.3);
          setText(pdf, hexToRgb(theme.secondary));
          const rl = pdf.splitTextToSize(`${labels.resultPrefix} ${p.result}`, mainW);
          pdf.text(rl, mainX, my + 0.5);
          my += rl.length * 4 + 1;
        }
        my += 3;
      }
    }

    // Activities
    if (m.activities.length > 0) {
      drawMainHeading(labels.activities);
      for (const act of m.activities) {
        ensureMainSpace(13);
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(9.4);
        const tLines = pdf.splitTextToSize(`${act.title}${trustSuffix(act.trustLevel)}`, mainW - 10);
        const descLines = act.description ? pdf.splitTextToSize(act.description, mainW - 10) : [];
        const ah = 6.5 + tLines.length * 4 + (descLines.length ? descLines.length * 3.8 + 1 : 0);
        setFill(pdf, hexToRgb(theme.surfaceTint));
        setStroke(pdf, hexToRgb(theme.borderTint));
        pdf.setLineWidth(0.3);
        pdf.roundedRect(mainX, my - 3, mainW, ah, 2.2, 2.2, 'FD');

        setFill(pdf, hexToRgb(theme.secondary));
        pdf.circle(mainX + 4, my + 0.5, 1.2, 'F');
        setText(pdf, hexToRgb(theme.primary));
        pdf.text(tLines, mainX + 7.5, my + 1.5);
        if (descLines.length) {
          pdf.setFont(bodyFont, 'normal');
          pdf.setFontSize(8.4);
          setText(pdf, [71, 85, 105]);
          pdf.text(descLines, mainX + 7.5, my + 1.5 + tLines.length * 4 + 0.5);
        }
        my += ah + 3;
      }
    }

    // Bottom QR Card anchored cleanly at page bottom
    if (qrUrl) {
      drawQrVerificationBox(pdf, mainX, pageH - 31, mainW, theme, language, qrUrl, qrPng, qrLabel);
    }

    return pdf.output('blob');
  }

  /* =========================================================================
   * ARCHITECTURE 2: EDITORIAL STUDIO PORTFOLIO (sang-tao)
   * =========================================================================*/
  if (style === 'sang-tao') {
    const padX = 14;
    const bannerH = 48;

    // Dark Architectural Hero Header
    setFill(pdf, hexToRgb(theme.sidebarBg));
    pdf.rect(0, 0, pageW, bannerH, 'F');
    setFill(pdf, hexToRgb(theme.sidebarBgAlt));
    pdf.triangle(pageW - 72, 0, pageW, 0, pageW, bannerH, 'F');
    setFill(pdf, hexToRgb(theme.secondary));
    pdf.rect(0, bannerH - 1.2, pageW, 1.2, 'F');

    // Badge kicker
    setFill(pdf, hexToRgb(theme.sidebarBgAlt));
    pdf.roundedRect(padX, 8, 52, 5.2, 2.6, 2.6, 'F');
    pdf.setFont('Inter', 'bold');
    pdf.setFontSize(6.8);
    setText(pdf, hexToRgb(theme.sidebarAccent));
    pdf.text(isEn ? 'PORTFOLIO RESUME · CAREERID' : 'HỒ SƠ SÁNG TẠO · CAREERID', padX + 3.2, 11.4);

    // Name
    const nameMaxW = pageW - padX * 2 - 36;
    pdf.setFont(headFont, 'bold');
    pdf.setFontSize(23);
    setText(pdf, [255, 255, 255]);
    pdf.text(
      pdf.splitTextToSize(data.personal.fullName || (isEn ? 'YOUR FULL NAME' : 'HỌ VÀ TÊN'), nameMaxW)[0],
      padX,
      22.8,
    );

    // Role Pill
    if (hasText(data.personal.jobTitle)) {
      pdf.setFont('Inter', 'bold');
      pdf.setFontSize(9.5);
      const roleW = Math.min(nameMaxW, pdf.getTextWidth(data.personal.jobTitle) + 7);
      setFill(pdf, hexToRgb(theme.secondary));
      pdf.roundedRect(padX, 26.2, roleW, 6.4, 1.6, 1.6, 'F');
      setText(pdf, [255, 255, 255]);
      pdf.text(data.personal.jobTitle, padX + 3.5, 30.6);
    }

    // Inline clickable contacts
    let cx = padX;
    const cy = 40.5;
    pdf.setFont('Inter', 'normal');
    pdf.setFontSize(8.4);
    const addInlineContact = (text: string, url?: string) => {
      if (!hasText(text)) return;
      if (cx > padX) {
        setText(pdf, hexToRgb(theme.sidebarAccent));
        pdf.text('  ·  ', cx, cy);
        cx += pdf.getTextWidth('  ·  ');
      }
      setText(pdf, [241, 245, 249]);
      if (url) pdf.textWithLink(text, cx, cy, { url });
      else pdf.text(text, cx, cy);
      cx += pdf.getTextWidth(text);
    };
    addInlineContact(data.personal.email, data.personal.email ? `mailto:${data.personal.email}` : undefined);
    addInlineContact(data.personal.phone || '', data.personal.phone ? `tel:${data.personal.phone.replace(/\s+/g, '')}` : undefined);
    addInlineContact(data.personal.location);

    // Right Floating Monogram / Avatar Medallion
    if (avatarPng || showMonogram) {
      const mx = pageW - padX - 28;
      const my0 = 9.5;
      if (avatarPng) {
        setFill(pdf, [255, 255, 255]);
        pdf.roundedRect(mx - 1, my0 - 1, 30, 30, 5, 5, 'F');
        pdf.addImage(avatarPng, 'PNG', mx, my0, 28, 28);
      } else {
        setFill(pdf, hexToRgb(theme.sidebarBgAlt));
        setStroke(pdf, hexToRgb(theme.sidebarAccent));
        pdf.setLineWidth(0.7);
        pdf.roundedRect(mx, my0, 28, 28, 5, 5, 'FD');
        pdf.setFont(headFont, 'bold');
        pdf.setFontSize(22);
        setText(pdf, [255, 255, 255]);
        pdf.text(getInitials(data.personal.fullName), mx + 14, my0 + 16.5, { align: 'center' });
        setFill(pdf, hexToRgb(theme.sidebarAccent));
        pdf.roundedRect(mx + 9, my0 + 20.5, 10, 1.1, 0.5, 0.5, 'F');
      }
    }

    // Pull-Quote Summary Band
    let topY = bannerH;
    if (hasText(data.personal.summary)) {
      pdf.setFont(effectiveFont === 'modern' ? 'Inter' : 'Lora', effectiveFont === 'modern' ? 'normal' : 'italic');
      pdf.setFontSize(10 * scaleStep);
      const qLines = pdf.splitTextToSize(data.personal.summary, pageW - padX * 2 - 12);
      const qh = qLines.length * 4.8 * scaleStep + 9;
      setFill(pdf, hexToRgb(theme.surfaceTint));
      pdf.rect(0, topY, pageW, qh, 'F');
      setStroke(pdf, hexToRgb(theme.borderTint));
      pdf.setLineWidth(0.35);
      pdf.line(0, topY + qh, pageW, topY + qh);

      pdf.setFont(headFont, 'bold');
      pdf.setFontSize(24);
      setText(pdf, blendHex(theme.surfaceTint, theme.secondary, 0.45));
      pdf.text('“', padX, topY + 10.5);

      pdf.setFont(effectiveFont === 'modern' ? 'Inter' : 'Lora', effectiveFont === 'modern' ? 'normal' : 'italic');
      pdf.setFontSize(9.8 * scaleStep);
      setText(pdf, hexToRgb(theme.primary));
      pdf.text(qLines, padX + 8.5, topY + 7.2, { lineHeightFactor: 1.48 });
      topY += qh;
    }

    // Asymmetric 2-Column Body (Left 61%, Right 39%)
    const colGap = 7;
    const totalW = pageW - padX * 2;
    const leftW = totalW * 0.6;
    const rightX = padX + leftW + colGap;
    const rightW = totalW - leftW - colGap;
    let ly = topY + 9;
    let ry = topY + 9;

    const drawEdHeading = (title: string, x: number, y: number) => {
      setFill(pdf, hexToRgb(theme.secondary));
      pdf.roundedRect(x, y - 3.8, 1.4, 4.6, 0.5, 0.5, 'F');
      pdf.setFont(headFont, 'bold');
      pdf.setFontSize(10.5);
      setText(pdf, hexToRgb(theme.primary));
      pdf.text(title.toUpperCase(), x + 3.5, y);
      return y + 6;
    };

    // LEFT: Experience Cards
    if (m.exps.length > 0) {
      ly = drawEdHeading(labels.experienceLong, padX, ly);
      for (const exp of m.exps) {
        const bullets = cleanBullets(exp.bullets);
        const range = exp.startYear ? `${exp.startYear} – ${exp.current ? labels.present : exp.endYear || ''}` : '';
        // Measure card height
        pdf.setFont(bodyFont, 'normal');
        pdf.setFontSize(9.2 * scaleStep);
        const measuredBullets = bullets.map((b) => pdf.splitTextToSize(b, leftW - 12));
        const bulletsH = measuredBullets.reduce((s, ls) => s + ls.length * 4.35 * scaleStep + 1.3, 0);
        const cardH = 14 + (hasText(exp.position) && hasText(exp.company) ? 4.5 : 0) + bulletsH;

        setFill(pdf, [255, 255, 255]);
        setStroke(pdf, hexToRgb(theme.borderTint));
        pdf.setLineWidth(0.35);
        pdf.roundedRect(padX, ly - 2, leftW, cardH, 2.8, 2.8, 'FD');
        setFill(pdf, hexToRgb(theme.secondary));
        pdf.rect(padX, ly - 2, 1.3, cardH, 'F');

        let cy2 = ly + 3.2;
        if (range) {
          pdf.setFont('Inter', 'bold');
          pdf.setFontSize(7.4);
          const pw = pdf.getTextWidth(range) + 5;
          setFill(pdf, hexToRgb(theme.surfaceTint));
          pdf.roundedRect(padX + leftW - pw - 3, cy2 - 3.4, pw, 4.8, 2.2, 2.2, 'F');
          setText(pdf, hexToRgb(theme.primary));
          pdf.text(range, padX + leftW - 3 - pw / 2, cy2 - 0.2, { align: 'center' });
        }
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(10.2 * scaleStep);
        setText(pdf, hexToRgb(theme.primary));
        pdf.text(`${exp.company || exp.position}${trustSuffix(exp.trustLevel)}`, padX + 4.5, cy2);
        cy2 += 4.6;

        if (hasText(exp.position) && hasText(exp.company)) {
          pdf.setFont('Inter', 'bold');
          pdf.setFontSize(9 * scaleStep);
          setText(pdf, hexToRgb(theme.secondary));
          pdf.text(exp.position, padX + 4.5, cy2);
          cy2 += 4.6;
        }
        for (const bLines of measuredBullets) {
          setFill(pdf, hexToRgb(theme.secondary));
          pdf.circle(padX + 5.8, cy2 - 1.1, 0.7, 'F');
          pdf.setFont(bodyFont, 'normal');
          pdf.setFontSize(9.1 * scaleStep);
          setText(pdf, [45, 58, 64]);
          pdf.text(bLines, padX + 8.5, cy2, { lineHeightFactor: 1.42 });
          cy2 += bLines.length * 4.35 * scaleStep + 1.3;
        }
        ly += cardH + 4;
      }
    }

    // LEFT: Projects
    if (m.projects.length > 0) {
      ly += 2;
      ly = drawEdHeading(labels.projects, padX, ly);
      for (const p of m.projects.slice(0, 3)) {
        pdf.setFont(bodyFont, 'normal');
        pdf.setFontSize(8.6);
        const dl = p.description ? pdf.splitTextToSize(p.description, leftW - 8) : [];
        const ch = 10 + dl.length * 4 + (p.result ? 4.5 : 0);
        setFill(pdf, hexToRgb(theme.surfaceTint));
        setStroke(pdf, hexToRgb(theme.borderTint));
        pdf.roundedRect(padX, ly - 2, leftW, ch, 2.5, 2.5, 'FD');
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(9.5);
        setText(pdf, hexToRgb(theme.primary));
        pdf.text(p.name, padX + 4, ly + 2.8);
        if (dl.length) {
          pdf.setFont(bodyFont, 'normal');
          pdf.setFontSize(8.5);
          setText(pdf, [51, 65, 85]);
          pdf.text(dl, padX + 4, ly + 7.2);
        }
        if (p.result) {
          pdf.setFont('Inter', 'bold');
          pdf.setFontSize(8.2);
          setText(pdf, hexToRgb(theme.secondary));
          pdf.text(`✦ ${p.result}`, padX + 4, ly + 7.2 + dl.length * 4 + 1);
        }
        ly += ch + 3.5;
      }
    }

    // LEFT: Activities
    if (m.activities.length > 0) {
      ly += 2;
      ly = drawEdHeading(labels.activities, padX, ly);
      for (const act of m.activities) {
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(9.4);
        const tl = pdf.splitTextToSize(act.title, leftW - 10);
        pdf.setFont(bodyFont, 'normal');
        pdf.setFontSize(8.4);
        const dl = act.description ? pdf.splitTextToSize(act.description, leftW - 10) : [];
        const ch = 6.5 + tl.length * 4.2 + (dl.length ? dl.length * 3.8 + 1 : 0);
        setFill(pdf, [255, 255, 255]);
        setStroke(pdf, hexToRgb(theme.borderTint));
        pdf.roundedRect(padX, ly - 2.5, leftW, ch, 2.4, 2.4, 'FD');
        setFill(pdf, hexToRgb(theme.secondary));
        pdf.circle(padX + 4.2, ly + 1.2, 1.2, 'F');
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(9.4);
        setText(pdf, hexToRgb(theme.primary));
        pdf.text(tl, padX + 7.6, ly + 2.2);
        if (dl.length) {
          pdf.setFont(bodyFont, 'normal');
          pdf.setFontSize(8.4);
          setText(pdf, [71, 85, 105]);
          pdf.text(dl, padX + 7.6, ly + 2.2 + tl.length * 4.1 + 0.5);
        }
        ly += ch + 3;
      }
    }

    // RIGHT SIDEBAR CARDS: Education + Skills + Certificates
    if (m.edus.length > 0) {
      const boxH = 11 + m.edus.length * 12;
      setFill(pdf, hexToRgb(theme.surfaceTint));
      setStroke(pdf, hexToRgb(theme.borderTint));
      pdf.setLineWidth(0.35);
      pdf.roundedRect(rightX, ry - 4, rightW, boxH, 3, 3, 'FD');
      pdf.setFont(headFont, 'bold');
      pdf.setFontSize(9.4);
      setText(pdf, hexToRgb(theme.primary));
      pdf.text(labels.education.toUpperCase(), rightX + 4, ry + 1.5);
      let ey = ry + 6.5;
      m.edus.forEach((edu, idx) => {
        setFill(pdf, [255, 255, 255]);
        setStroke(pdf, hexToRgb(theme.borderTint));
        pdf.roundedRect(rightX + 3.5, ey - 1.5, rightW - 7, 9.6, 2, 2, 'FD');
        setFill(pdf, hexToRgb(theme.primary));
        pdf.circle(rightX + 8, ey + 3.3, 2.4, 'F');
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(7.2);
        setText(pdf, [255, 255, 255]);
        pdf.text(`${idx + 1}`, rightX + 8, ey + 4.2, { align: 'center' });
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(9.2);
        setText(pdf, hexToRgb(theme.primary));
        pdf.text(pdf.splitTextToSize(edu.degree, rightW - 18)[0] || edu.degree, rightX + 12.2, ey + 4.3);
        ey += 11.4;
      });
      ry += boxH + 5;
    }

    if (m.skills.length > 0) {
      const sh = 11 + m.skills.length * 7.6;
      setFill(pdf, [255, 255, 255]);
      setStroke(pdf, hexToRgb(theme.borderTint));
      pdf.roundedRect(rightX, ry - 4, rightW, sh, 3, 3, 'FD');
      pdf.setFont(headFont, 'bold');
      pdf.setFontSize(9.4);
      setText(pdf, hexToRgb(theme.primary));
      pdf.text(labels.skills.toUpperCase(), rightX + 4, ry + 1.5);
      let ky = ry + 7.2;
      const barW = rightW - 8;
      m.skills.forEach((sk, idx) => {
        const pct = defaultSkillPct(idx, sk.level);
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(8.4);
        setText(pdf, hexToRgb(theme.primary));
        pdf.text(sk.name, rightX + 4, ky);
        pdf.setFont('Inter', 'normal');
        pdf.setFontSize(7.2);
        setText(pdf, [148, 163, 184]);
        pdf.text(`${pct}%`, rightX + rightW - 4, ky, { align: 'right' });
        setFill(pdf, hexToRgb(theme.surfaceTint));
        pdf.roundedRect(rightX + 4, ky + 1.5, barW, 1.7, 0.8, 0.8, 'F');
        setFill(pdf, hexToRgb(theme.secondary));
        pdf.roundedRect(rightX + 4, ky + 1.5, (barW * pct) / 100, 1.7, 0.8, 0.8, 'F');
        ky += 7.4;
      });
      ry += sh + 5;
    }

    if (m.certificates.length > 0 || m.awards.length > 0) {
      const items = [
        ...m.certificates.map((c) => ({ title: c.name, sub: [c.issuer, c.year].filter(Boolean).join(' · ') })),
        ...m.awards.map((a) => ({ title: a.title, sub: [a.issuer, a.year].filter(Boolean).join(' · ') })),
      ];
      const ch = 12 + items.length * 8.5;
      setFill(pdf, [255, 255, 255]);
      setStroke(pdf, hexToRgb(theme.borderTint));
      pdf.roundedRect(rightX, ry - 4, rightW, ch, 3, 3, 'FD');
      setFill(pdf, hexToRgb(theme.secondary));
      pdf.rect(rightX, ry - 4, rightW, 1.1, 'F');
      pdf.setFont(headFont, 'bold');
      pdf.setFontSize(9.4);
      setText(pdf, hexToRgb(theme.primary));
      pdf.text((m.certificates.length > 0 ? labels.certificates : labels.awards).toUpperCase(), rightX + 4, ry + 2.2);
      let cy3 = ry + 7.5;
      for (const it of items) {
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(8.8);
        setText(pdf, hexToRgb(theme.primary));
        pdf.text(pdf.splitTextToSize(it.title, rightW - 8)[0], rightX + 4, cy3);
        if (it.sub) {
          pdf.setFont('Inter', 'normal');
          pdf.setFontSize(7.5);
          setText(pdf, [100, 116, 139]);
          pdf.text(it.sub, rightX + 4, cy3 + 3.6);
        }
        cy3 += 8.2;
      }
    }

    if (qrUrl) {
      drawQrVerificationBox(pdf, padX, pageH - 31, totalW, theme, language, qrUrl, qrPng, qrLabel);
    }
    return pdf.output('blob');
  }

  /* =========================================================================
   * ARCHITECTURE 3: INTERNATIONAL ATS (quoc-te — Harvard / Big Tech)
   * =========================================================================*/
  const padX = 16;
  const contentW = pageW - padX * 2;
  let y = 14;

  // Double Architectural Rule Top
  setFill(pdf, hexToRgb(theme.primary));
  pdf.rect(padX, y, contentW, 1.3, 'F');
  setFill(pdf, hexToRgb(theme.secondary));
  pdf.rect(padX, y + 2, contentW, 0.35, 'F');
  y += 11;

  // Header
  pdf.setFont(headFont, 'bold');
  pdf.setFontSize(23);
  setText(pdf, hexToRgb(theme.primary));
  pdf.text(data.personal.fullName || (isEn ? 'YOUR FULL NAME' : 'HỌ VÀ TÊN'), padX, y);

  if (avatarPng || showMonogram) {
    const mx = pageW - padX - 20;
    if (avatarPng) {
      pdf.addImage(avatarPng, 'PNG', mx, y - 7, 20, 20);
    } else {
      setFill(pdf, hexToRgb(theme.surfaceTint));
      setStroke(pdf, hexToRgb(theme.primary));
      pdf.setLineWidth(0.55);
      pdf.roundedRect(mx, y - 6.5, 19, 19, 2.8, 2.8, 'FD');
      pdf.setFont(headFont, 'bold');
      pdf.setFontSize(14);
      setText(pdf, hexToRgb(theme.primary));
      pdf.text(getInitials(data.personal.fullName), mx + 9.5, y + 4.8, { align: 'center' });
    }
  }

  y += 6.2;
  if (hasText(data.personal.jobTitle)) {
    pdf.setFont('Inter', 'bold');
    pdf.setFontSize(10.5);
    setText(pdf, hexToRgb(theme.secondary));
    pdf.text(data.personal.jobTitle.toUpperCase(), padX, y);
    y += 5.5;
  }

  // Inline clickable contact line
  let ix = padX;
  pdf.setFont('Inter', 'normal');
  pdf.setFontSize(8.8);
  const atsContacts: Array<{ text: string; url?: string }> = [];
  if (hasText(data.personal.email)) atsContacts.push({ text: data.personal.email, url: `mailto:${data.personal.email}` });
  if (hasText(data.personal.phone))
    atsContacts.push({ text: data.personal.phone!, url: `tel:${data.personal.phone!.replace(/\s+/g, '')}` });
  if (hasText(data.personal.location)) atsContacts.push({ text: data.personal.location });
  if (hasText(data.personal.website))
    atsContacts.push({
      text: data.personal.website,
      url: /^https?:\/\//i.test(data.personal.website) ? data.personal.website : `https://${data.personal.website}`,
    });

  atsContacts.forEach((c, idx) => {
    if (idx > 0) {
      setText(pdf, [148, 163, 184]);
      pdf.text('  |  ', ix, y);
      ix += pdf.getTextWidth('  |  ');
    }
    setText(pdf, [71, 85, 105]);
    if (c.url) pdf.textWithLink(c.text, ix, y, { url: c.url });
    else pdf.text(c.text, ix, y);
    ix += pdf.getTextWidth(c.text);
  });

  y += 4.5;
  setStroke(pdf, [226, 232, 240]);
  pdf.setLineWidth(0.35);
  pdf.line(padX, y, pageW - padX, y);
  y += 8;

  const drawAtsHeading = (title: string) => {
    pdf.setFont(headFont, 'bold');
    pdf.setFontSize(9.5);
    setText(pdf, hexToRgb(theme.primary));
    pdf.text(title.toUpperCase(), padX, y);
    const tw = pdf.getTextWidth(title.toUpperCase());
    setStroke(pdf, [226, 232, 240]);
    pdf.setLineWidth(0.45);
    pdf.line(padX + tw + 3, y - 1.1, pageW - padX, y - 1.1);
    setStroke(pdf, hexToRgb(theme.secondary));
    pdf.setLineWidth(0.6);
    pdf.line(padX + tw + 3, y - 1.1, Math.min(pageW - padX, padX + tw + 16), y - 1.1);
    y += 6 * scaleStep;
  };

  if (hasText(data.personal.summary)) {
    drawAtsHeading(isEn ? 'EXECUTIVE SUMMARY' : 'TÓM TẮT NGHỀ NGHIỆP');
    pdf.setFont(bodyFont, 'normal');
    pdf.setFontSize(9.6 * scaleStep);
    setText(pdf, [51, 65, 85]);
    const sl = pdf.splitTextToSize(data.personal.summary, contentW);
    pdf.text(sl, padX, y, { lineHeightFactor: 1.48 });
    y += sl.length * 4.5 * scaleStep + 5.5;
  }

  if (m.exps.length > 0) {
    drawAtsHeading(labels.experienceLong);
    for (const exp of m.exps) {
      const range = exp.startYear ? `${exp.startYear} – ${exp.current ? labels.present : exp.endYear || ''}` : '';
      pdf.setFont('Inter', 'bold');
      pdf.setFontSize(10.5 * scaleStep);
      setText(pdf, [15, 23, 42]);
      const org = exp.company || exp.position;
      pdf.text(org, padX, y);
      if (hasText(exp.position) && hasText(exp.company)) {
        const ow = pdf.getTextWidth(org);
        pdf.setFont(effectiveFont === 'modern' ? 'Inter' : 'Lora', effectiveFont === 'modern' ? 'bold' : 'italic');
        setText(pdf, hexToRgb(theme.secondary));
        pdf.text(` — ${exp.position}${trustSuffix(exp.trustLevel)}`, padX + ow, y);
      }
      if (range) {
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(8.8);
        setText(pdf, [100, 116, 139]);
        pdf.text(range, pageW - padX, y, { align: 'right' });
      }
      y += 5.2 * scaleStep;
      for (const b of cleanBullets(exp.bullets)) {
        pdf.setFont(bodyFont, 'normal');
        pdf.setFontSize(9.5 * scaleStep);
        setText(pdf, [51, 65, 85]);
        const bl = pdf.splitTextToSize(b, contentW - 6);
        pdf.text('•', padX + 2, y);
        pdf.text(bl, padX + 6, y, { lineHeightFactor: 1.45 });
        y += bl.length * 4.4 * scaleStep + 1.2;
      }
      y += 3.5;
    }
  }

  if (m.edus.length > 0) {
    drawAtsHeading(labels.education);
    if (m.edusCompact) {
      const cols = Math.min(3, m.edus.length);
      const cw = contentW / cols;
      const ch = 15.5;
      setStroke(pdf, [226, 232, 240]);
      pdf.setLineWidth(0.35);
      pdf.roundedRect(padX, y - 3, contentW, ch, 2, 2, 'S');
      m.edus.slice(0, 3).forEach((edu, idx) => {
        const ex = padX + idx * cw;
        if (idx > 0) pdf.line(ex, y - 3, ex, y - 3 + ch);
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(6.6);
        setText(pdf, [148, 163, 184]);
        pdf.text(isEn ? `DEGREE 0${idx + 1}` : `BẬC ĐÀO TẠO 0${idx + 1}`, ex + 4, y + 1.5);
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(10);
        setText(pdf, hexToRgb(theme.primary));
        pdf.text(edu.degree, ex + 4, y + 8.5);
      });
      y += ch + 5;
    } else {
      for (const edu of m.edus) {
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(9.8);
        setText(pdf, [15, 23, 42]);
        pdf.text(`${edu.degree}${edu.school ? ` · ${edu.school}` : ''}`, padX, y);
        if (edu.startYear || edu.endYear) {
          pdf.setFont('Inter', 'normal');
          pdf.setFontSize(8.5);
          setText(pdf, [100, 116, 139]);
          pdf.text([edu.startYear, edu.endYear].filter(Boolean).join(' – '), pageW - padX, y, { align: 'right' });
        }
        y += 5.4;
      }
      y += 3;
    }
  }

  if (m.projects.length > 0) {
    drawAtsHeading(labels.projectsLong);
    for (const p of m.projects.slice(0, 4)) {
      pdf.setFont('Inter', 'bold');
      pdf.setFontSize(9.8);
      setText(pdf, [15, 23, 42]);
      pdf.text(`${p.name}${p.role ? ` — ${p.role}` : ''}`, padX, y);
      if (p.year) {
        pdf.setFont('Inter', 'normal');
        pdf.setFontSize(8.5);
        setText(pdf, [100, 116, 139]);
        pdf.text(p.year, pageW - padX, y, { align: 'right' });
      }
      y += 4.5;
      if (p.description) {
        pdf.setFont(bodyFont, 'normal');
        pdf.setFontSize(9.1);
        setText(pdf, [51, 65, 85]);
        const dl = pdf.splitTextToSize(p.description, contentW);
        pdf.text(dl, padX, y, { lineHeightFactor: 1.4 });
        y += dl.length * 4.1;
      }
      if (p.result) {
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(8.6);
        setText(pdf, hexToRgb(theme.primary));
        pdf.text(`${labels.resultPrefix} ${p.result}`, padX, y + 0.5);
        y += 4.4;
      }
      y += 2.5;
    }
  }

  if (m.skills.length > 0) {
    drawAtsHeading(labels.skills);
    let sx = padX;
    for (const sk of m.skills) {
      pdf.setFont('Inter', 'bold');
      pdf.setFontSize(8.6);
      const pw = pdf.getTextWidth(sk.name) + 7;
      if (sx + pw > pageW - padX) {
        sx = padX;
        y += 7.5;
      }
      setFill(pdf, hexToRgb(theme.surfaceTint));
      setStroke(pdf, hexToRgb(theme.borderTint));
      pdf.setLineWidth(0.3);
      pdf.roundedRect(sx, y - 4, pw, 6, 1.5, 1.5, 'FD');
      setText(pdf, hexToRgb(theme.primary));
      pdf.text(sk.name, sx + 3.5, y);
      sx += pw + 2.5;
    }
    y += 10;
  }

  // Bottom 2-column Activities + Certificates
  if (m.activities.length > 0 || m.certificates.length > 0 || m.awards.length > 0) {
    const both = m.activities.length > 0 && (m.certificates.length > 0 || m.awards.length > 0);
    const halfW = both ? (contentW - 8) / 2 : contentW;
    const startY = y;

    if (m.activities.length > 0) {
      pdf.setFont(headFont, 'bold');
      pdf.setFontSize(9.5);
      setText(pdf, hexToRgb(theme.primary));
      pdf.text(labels.activities.toUpperCase(), padX, startY);
      setStroke(pdf, [226, 232, 240]);
      pdf.line(padX, startY + 1.8, padX + halfW, startY + 1.8);
      let ay = startY + 7;
      for (const act of m.activities) {
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(9.4);
        setText(pdf, [15, 23, 42]);
        const tl = pdf.splitTextToSize(act.title, halfW);
        pdf.text(tl, padX, ay);
        ay += tl.length * 4.4;
        if (act.description) {
          pdf.setFont(bodyFont, 'normal');
          pdf.setFontSize(8.4);
          setText(pdf, [71, 85, 105]);
          const dl = pdf.splitTextToSize(act.description, halfW);
          pdf.text(dl, padX, ay + 0.4, { lineHeightFactor: 1.38 });
          ay += dl.length * 3.8;
        }
        ay += 1.5;
      }
    }

    if (m.certificates.length > 0 || m.awards.length > 0) {
      const rx = both ? padX + halfW + 8 : padX;
      pdf.setFont(headFont, 'bold');
      pdf.setFontSize(9.5);
      setText(pdf, hexToRgb(theme.primary));
      pdf.text((m.certificates.length > 0 ? labels.certificates : labels.awards).toUpperCase(), rx, startY);
      setStroke(pdf, [226, 232, 240]);
      pdf.line(rx, startY + 1.8, rx + halfW, startY + 1.8);
      let cy4 = startY + 7;
      for (const c of m.certificates) {
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(9.4);
        setText(pdf, [15, 23, 42]);
        pdf.text(pdf.splitTextToSize(c.name, halfW)[0], rx, cy4);
        cy4 += 5.5;
      }
      for (const a of m.awards) {
        pdf.setFont('Inter', 'bold');
        pdf.setFontSize(9.4);
        setText(pdf, [15, 23, 42]);
        pdf.text(pdf.splitTextToSize(a.title, halfW)[0], rx, cy4);
        cy4 += 5.5;
      }
    }
  }

  if (qrUrl) {
    drawQrVerificationBox(pdf, padX, pageH - 31, contentW, theme, language, qrUrl, qrPng, qrLabel);
  }

  return pdf.output('blob');
}

export async function exportVectorCvPdf(options: VectorPdfOptions): Promise<string> {
  const blob = await renderVectorCvPdfBlob(options);
  const fileName = `${safeFilename(options.title)}.pdf`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = fileName;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  return fileName;
}
