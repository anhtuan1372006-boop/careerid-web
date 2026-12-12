import { normalizeSearch } from '@/lib/vietnamese';

export interface ParsedCvDraft {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  experienceText: string;
  educationText: string;
  projectsText: string;
  skillsText: string;
  activitiesText: string;
  certificatesText: string;
  awardsText: string;
  hobbiesText: string;
}

const SECTION_HEADINGS: Record<string, keyof ParsedCvDraft> = {
  'kinh nghiem': 'experienceText',
  'kinh nghiem lam viec': 'experienceText',
  'work experience': 'experienceText',
  experience: 'experienceText',
  'hoc van': 'educationText',
  'trinh do hoc van': 'educationText',
  education: 'educationText',
  'du an': 'projectsText',
  'du an noi bat': 'projectsText',
  'du an tieu bieu': 'projectsText',
  projects: 'projectsText',
  'ky nang': 'skillsText',
  skills: 'skillsText',
  'hoat dong': 'activitiesText',
  'hoat dong ngoai khoa': 'activitiesText',
  'hoat dong & clb': 'activitiesText',
  activities: 'activitiesText',
  'chung chi': 'certificatesText',
  certifications: 'certificatesText',
  certificates: 'certificatesText',
  'giai thuong': 'awardsText',
  awards: 'awardsText',
  'so thich': 'hobbiesText',
  hobbies: 'hobbiesText',
  interests: 'hobbiesText',
  'gioi thieu': 'summary',
  'muc tieu nghe nghiep': 'summary',
  summary: 'summary',
  profile: 'summary',
};

export async function extractTextFromFile(file: File): Promise<string> {
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Tệp CV tối đa 12 MB.');
  }
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.docx')) {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    const text = (result.value || '').trim();
    if (!text) throw new Error('Không tìm thấy văn bản trong tệp DOCX.');
    return text;
  }

  if (lower.endsWith('.pdf')) {
    const pdfjs = await import('pdfjs-dist');
    const workerUrl = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

    const data = new Uint8Array(await file.arrayBuffer());
    const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= Math.min(doc.numPages, 8); i += 1) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const lines: string[] = [];
      let currentLine = '';
      let lastY: number | null = null;
      for (const item of content.items) {
        if (!('str' in item)) continue;
        const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = item.str;
        } else {
          currentLine = currentLine ? `${currentLine} ${item.str}` : item.str;
        }
        lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trim());
      pages.push(lines.join('\n'));
    }
    const text = pages.join('\n').trim();
    if (!text) {
      throw new Error('PDF dạng ảnh scan chưa có lớp văn bản. Bạn hãy dán nội dung văn bản vào khung bên dưới.');
    }
    return text;
  }

  throw new Error('Vui lòng chọn tệp PDF hoặc DOCX.');
}

export function parseRawCvText(raw: string): ParsedCvDraft {
  const email = raw.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0] || '';
  const phone = raw.match(/(?:\+84|0)(?:[ .-]?\d){8,10}\b/)?.[0] || '';

  const draft: ParsedCvDraft = {
    fullName: '',
    jobTitle: '',
    email,
    phone,
    location: '',
    summary: '',
    experienceText: '',
    educationText: '',
    projectsText: '',
    skillsText: '',
    activitiesText: '',
    certificatesText: '',
    awardsText: '',
    hobbiesText: '',
  };

  let currentSection: keyof ParsedCvDraft = 'summary';

  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const normalizedHeading = normalizeSearch(line.replace(/[:\-–]+$/, ''));
    if (Object.prototype.hasOwnProperty.call(SECTION_HEADINGS, normalizedHeading)) {
      currentSection = SECTION_HEADINGS[normalizedHeading];
      continue;
    }

    const cleaned = line
      .replace(email, '')
      .replace(phone, '')
      .replace(/^[\s·|•-]+|[\s·|•-]+$/g, '')
      .trim();

    if (!cleaned) continue;

    if (currentSection === 'summary' && !draft.fullName && cleaned.length <= 55) {
      draft.fullName = cleaned;
      continue;
    }
    if (currentSection === 'summary' && !draft.jobTitle && cleaned.length <= 75) {
      draft.jobTitle = cleaned;
      continue;
    }

    draft[currentSection] = draft[currentSection]
      ? `${draft[currentSection]}\n${cleaned}`
      : cleaned;
  }

  return draft;
}
