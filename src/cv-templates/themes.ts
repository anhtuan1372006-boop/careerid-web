import type { ColorTheme, CvLanguage, TemplateId, TemplateMeta } from '@/types/cv';

export interface ThemePalette {
  id: ColorTheme;
  label: string;
  waveTop: string;
  waveBottom: string;
  swatchTop: string;
  swatchWave: string;
  line: string;
  dot: string;
  heading: string;
  nameColor: string;
  roleColor: string;
  chipBg: string;
  chipBorder: string;
  chipText: string;
  paperBg: string;
  accentSoft: string;
  // Luxury commercial studio tokens (shared 1:1 with Vector PDF engine)
  sidebarBg: string;
  sidebarBgAlt: string;
  sidebarAccent: string;
  sidebarText: string;
  sidebarMuted: string;
  primary: string;
  secondary: string;
  surfaceTint: string;
  borderTint: string;
}

export const STUDIO_THEME_IDS: ColorTheme[] = [
  'emerald',
  'navy',
  'terracotta',
  'plum',
  'slate',
  'mint',
];

export const COLOR_THEMES: Record<ColorTheme, ThemePalette> = {
  emerald: {
    id: 'emerald',
    label: 'Ngọc lục bảo',
    waveTop: '#A7E8D4',
    waveBottom: '#D2F5E9',
    swatchTop: '#0F3D35',
    swatchWave: '#D95D24',
    line: '#2A9D8F',
    dot: '#D95D24',
    heading: '#0F3D35',
    nameColor: '#0B2B25',
    roleColor: '#D95D24',
    chipBg: '#ECF8F4',
    chipBorder: '#C5E6DA',
    chipText: '#0F3D35',
    paperBg: '#FFFFFF',
    accentSoft: '#D6F3E8',
    sidebarBg: '#0F3D35',
    sidebarBgAlt: '#175247',
    sidebarAccent: '#6EE7B7',
    sidebarText: '#F8FAFC',
    sidebarMuted: '#B8DDD0',
    primary: '#0F3D35',
    secondary: '#D95D24',
    surfaceTint: '#F2FAF7',
    borderTint: '#CBE6DC',
  },
  navy: {
    id: 'navy',
    label: 'Navy Doanh nghiệp',
    waveTop: '#BFD7FA',
    waveBottom: '#DCEAFE',
    swatchTop: '#13294B',
    swatchWave: '#2563EB',
    line: '#3B82F6',
    dot: '#2563EB',
    heading: '#13294B',
    nameColor: '#0F1F3A',
    roleColor: '#2563EB',
    chipBg: '#EFF5FF',
    chipBorder: '#C9DDFB',
    chipText: '#13294B',
    paperBg: '#FFFFFF',
    accentSoft: '#DBEAFE',
    sidebarBg: '#13294B',
    sidebarBgAlt: '#1D3C6B',
    sidebarAccent: '#93C5FD',
    sidebarText: '#F8FAFC',
    sidebarMuted: '#BED1EC',
    primary: '#13294B',
    secondary: '#2563EB',
    surfaceTint: '#F4F8FF',
    borderTint: '#D2E2FA',
  },
  terracotta: {
    id: 'terracotta',
    label: 'Cam đất Studio',
    waveTop: '#F5D5BE',
    waveBottom: '#FCEADB',
    swatchTop: '#2B1D19',
    swatchWave: '#C84B1F',
    line: '#D97745',
    dot: '#C84B1F',
    heading: '#2B1D19',
    nameColor: '#231613',
    roleColor: '#C84B1F',
    chipBg: '#FDF3EB',
    chipBorder: '#EED3BE',
    chipText: '#4A2618',
    paperBg: '#FFFDFA',
    accentSoft: '#FBE5D4',
    sidebarBg: '#2B1D19',
    sidebarBgAlt: '#3F2B25',
    sidebarAccent: '#FDBA74',
    sidebarText: '#FFFBF7',
    sidebarMuted: '#DEC6BA',
    primary: '#2B1D19',
    secondary: '#C84B1F',
    surfaceTint: '#FDF7F1',
    borderTint: '#EDD8C5',
  },
  plum: {
    id: 'plum',
    label: 'Tím Hoàng gia',
    waveTop: '#D9C7FA',
    waveBottom: '#ECE3FD',
    swatchTop: '#2B1845',
    swatchWave: '#7C3AED',
    line: '#8B5CF6',
    dot: '#7C3AED',
    heading: '#2B1845',
    nameColor: '#201136',
    roleColor: '#7C3AED',
    chipBg: '#F4EFFE',
    chipBorder: '#DDD0FA',
    chipText: '#2B1845',
    paperBg: '#FFFFFF',
    accentSoft: '#E9DFFD',
    sidebarBg: '#2B1845',
    sidebarBgAlt: '#3D2361',
    sidebarAccent: '#C4B5FD',
    sidebarText: '#FAF8FF',
    sidebarMuted: '#CEC0E8',
    primary: '#2B1845',
    secondary: '#7C3AED',
    surfaceTint: '#F8F5FF',
    borderTint: '#E2D6FA',
  },
  slate: {
    id: 'slate',
    label: 'Than chì Tối giản',
    waveTop: '#CBD5E1',
    waveBottom: '#E2E8F0',
    swatchTop: '#181C24',
    swatchWave: '#0D9488',
    line: '#475569',
    dot: '#0D9488',
    heading: '#181C24',
    nameColor: '#0F172A',
    roleColor: '#0D9488',
    chipBg: '#F1F5F9',
    chipBorder: '#CBD5E1',
    chipText: '#1E293B',
    paperBg: '#FFFFFF',
    accentSoft: '#E2E8F0',
    sidebarBg: '#181C24',
    sidebarBgAlt: '#262C38',
    sidebarAccent: '#5EEAD4',
    sidebarText: '#F8FAFC',
    sidebarMuted: '#B8C2D1',
    primary: '#181C24',
    secondary: '#0D9488',
    surfaceTint: '#F6F8FA',
    borderTint: '#DCE2EA',
  },
  mint: {
    id: 'mint',
    label: 'Xanh mint',
    waveTop: '#A6F3E3',
    waveBottom: '#C7FBEA',
    swatchTop: '#CBF8EB',
    swatchWave: '#93EEDB',
    line: '#5FD3B8',
    dot: '#EB530D',
    heading: '#08362A',
    nameColor: '#0E2121',
    roleColor: '#EB530D',
    chipBg: '#EEFBF7',
    chipBorder: '#C7E8DF',
    chipText: '#0E2121',
    paperBg: '#FFFFFF',
    accentSoft: '#D2F6E9',
    sidebarBg: '#114B3A',
    sidebarBgAlt: '#1B614C',
    sidebarAccent: '#86EFCE',
    sidebarText: '#F7FFFC',
    sidebarMuted: '#BCE3D6',
    primary: '#08362A',
    secondary: '#EB530D',
    surfaceTint: '#F0FBF7',
    borderTint: '#C7E8DF',
  },
  lilac: {
    id: 'lilac',
    label: 'Tím lilac',
    waveTop: '#DCCBF7',
    waveBottom: '#E9DDFA',
    swatchTop: '#EFE5FC',
    swatchWave: '#D7C2F5',
    line: '#B695EB',
    dot: '#5B34B5',
    heading: '#351891',
    nameColor: '#351891',
    roleColor: '#EB530D',
    chipBg: '#F1E9FC',
    chipBorder: '#DAC9F5',
    chipText: '#2A1862',
    paperBg: '#FFFFFF',
    accentSoft: '#E6D8FA',
    sidebarBg: '#2E1A66',
    sidebarBgAlt: '#402685',
    sidebarAccent: '#D8C4FA',
    sidebarText: '#FAF7FF',
    sidebarMuted: '#D2C5EE',
    primary: '#351891',
    secondary: '#7C3AED',
    surfaceTint: '#F7F3FE',
    borderTint: '#DAC9F5',
  },
  cream: {
    id: 'cream',
    label: 'Kem giấy',
    waveTop: '#F8E3CC',
    waveBottom: '#FBF0E4',
    swatchTop: '#FDF4EA',
    swatchWave: '#F5DFC6',
    line: '#D9A77A',
    dot: '#EB530D',
    heading: '#3A2818',
    nameColor: '#1E1A16',
    roleColor: '#D45415',
    chipBg: '#FDF3E8',
    chipBorder: '#EAD4BC',
    chipText: '#3A2818',
    paperBg: '#FFFDF9',
    accentSoft: '#FCEBD8',
    sidebarBg: '#3A2818',
    sidebarBgAlt: '#503824',
    sidebarAccent: '#F3C592',
    sidebarText: '#FFFBF6',
    sidebarMuted: '#DFC9B4',
    primary: '#3A2818',
    secondary: '#D45415',
    surfaceTint: '#FCF6EE',
    borderTint: '#EAD4BC',
  },
};

export interface CvLabels {
  experience: string;
  experienceLong: string;
  education: string;
  skills: string;
  projects: string;
  projectsLong: string;
  activities: string;
  certificates: string;
  awards: string;
  hobbies: string;
  present: string;
  rolePrefix: string;
  resultPrefix: string;
}

export const CV_LABELS: Record<CvLanguage, CvLabels> = {
  vi: {
    experience: 'KINH NGHIỆM',
    experienceLong: 'KINH NGHIỆM LÀM VIỆC',
    education: 'HỌC VẤN',
    skills: 'KỸ NĂNG',
    projects: 'DỰ ÁN NỔI BẬT',
    projectsLong: 'DỰ ÁN TIÊU BIỂU',
    activities: 'HOẠT ĐỘNG & CLB',
    certificates: 'CHỨNG CHỈ',
    awards: 'GIẢI THƯỞNG',
    hobbies: 'SỞ THÍCH',
    present: 'Hiện tại',
    rolePrefix: 'Vai trò:',
    resultPrefix: 'Kết quả:',
  },
  en: {
    experience: 'EXPERIENCE',
    experienceLong: 'WORK EXPERIENCE',
    education: 'EDUCATION',
    skills: 'SKILLS',
    projects: 'FEATURED PROJECT',
    projectsLong: 'FEATURED PROJECTS',
    activities: 'ACTIVITIES & LEADERSHIP',
    certificates: 'CERTIFICATES',
    awards: 'AWARDS & HONORS',
    hobbies: 'HOBBIES',
    present: 'Present',
    rolePrefix: 'Role:',
    resultPrefix: 'Result:',
  },
};

export const TEMPLATES_META: TemplateMeta[] = [
  {
    id: 'hanh-trinh',
    slug: 'hanh-trinh',
    name: 'Hành trình',
    homeName: 'Hành trình',
    description: 'Dành cho lĩnh vực du lịch, trải nghiệm',
    detailSubtitle: 'Mẫu hai cột, phù hợp hồ sơ có dự án.',
    wizardDescription:
      'Phù hợp với lĩnh vực du lịch, trải nghiệm, dịch vụ và các vị trí sáng tạo nội dung.',
    categories: ['sang-tao'],
    defaultTheme: 'mint',
    pillColor: 'mint',
    featuredRole: 'Travel Experience Designer',
    keywords: ['du lịch', 'trải nghiệm', 'sáng tạo', 'nội dung', 'dịch vụ', 'hành trình', 'dự án'],
  },
  {
    id: 'toi-gian',
    slug: 'toi-gian',
    name: 'Tối giản',
    homeName: 'Tối giản',
    description: 'Phong cách hiện đại, dễ đọc',
    detailSubtitle: 'Bố cục thanh lịch, nổi bật tư duy thiết kế và sản phẩm.',
    wizardDescription:
      'Phù hợp với Product Designer, UI/UX, sinh viên mới ra trường và vị trí công nghệ.',
    categories: ['sinh-vien', 'chuyen-nghiep'],
    defaultTheme: 'lilac',
    pillColor: 'peach',
    featuredRole: 'Product Designer',
    keywords: ['tối giản', 'product', 'ui', 'ux', 'thiết kế', 'hiện đại', 'sinh viên', 'công nghệ'],
  },
  {
    id: 'sang-tao',
    slug: 'sang-tao',
    name: 'Sáng tạo',
    homeName: 'Ấn tượng',
    description: 'Nổi bật cá tính và ý tưởng',
    detailSubtitle: 'Bố cục sinh động, giàu hình ảnh cho ngành marketing & truyền thông.',
    wizardDescription:
      'Phù hợp với Marketing, truyền thông, thương hiệu, tổ chức sự kiện và sáng tạo nội dung.',
    categories: ['sang-tao'],
    defaultTheme: 'mint',
    pillColor: 'lilac',
    featuredRole: 'Marketing Specialist',
    keywords: ['sáng tạo', 'ấn tượng', 'marketing', 'truyền thông', 'content', 'digital', 'thương hiệu'],
  },
  {
    id: 'phan-tich',
    slug: 'phan-tich',
    name: 'Phân tích',
    homeName: 'Chuyên nghiệp',
    description: 'Gọn gàng, chuyên nghiệp',
    detailSubtitle: 'Cấu trúc rõ ràng, nhấn mạnh số liệu và năng lực phân tích.',
    wizardDescription:
      'Phù hợp với Data Analyst, tài chính, kinh doanh, vận hành và kỹ sư phần mềm.',
    categories: ['chuyen-nghiep'],
    defaultTheme: 'mint',
    pillColor: 'blue',
    featuredRole: 'Data Analyst',
    keywords: ['phân tích', 'chuyên nghiệp', 'data', 'dữ liệu', 'tài chính', 'sql', 'power bi', 'kinh doanh'],
  },
  {
    id: 'nghien-cuu',
    slug: 'nghien-cuu',
    name: 'Nghiên cứu',
    homeName: 'Nghiên cứu',
    description: 'Tập trung vào insight người dùng',
    detailSubtitle: 'Trình bày mạch lạc các nghiên cứu, thực tập và học vấn.',
    wizardDescription:
      'Phù hợp với UX Researcher, sinh viên thực tập, tâm lý học và nghiên cứu thị trường.',
    categories: ['sinh-vien'],
    defaultTheme: 'cream',
    pillColor: 'peach',
    featuredRole: 'UX Researcher',
    keywords: ['nghiên cứu', 'ux researcher', 'thực tập', 'sinh viên', 'insight', 'tâm lý'],
  },
  {
    id: 'ky-thuat',
    slug: 'ky-thuat',
    name: 'Kỹ thuật',
    homeName: 'Kỹ thuật',
    description: 'Rõ ràng cho ngành thiết kế sản phẩm',
    detailSubtitle: 'Bố cục chuẩn xác cho thiết kế công nghiệp, kiến trúc và kỹ thuật.',
    wizardDescription:
      'Phù hợp với Industrial Designer, kỹ sư cơ khí, kiến trúc sư và phát triển sản phẩm.',
    categories: ['chuyen-nghiep'],
    defaultTheme: 'mint',
    pillColor: 'mint',
    featuredRole: 'Industrial Designer',
    keywords: ['kỹ thuật', 'công nghiệp', 'sản phẩm', '3d', 'solidworks', 'kiến trúc', 'kỹ sư'],
  },
];

export const BLANK_TEMPLATE_META: TemplateMeta = {
  id: 'trang-trang',
  slug: 'trang-trang',
  name: 'Trang trắng',
  homeName: 'Trang trắng',
  description: 'Tự do sắp xếp nội dung từ đầu',
  detailSubtitle: 'Bố cục tinh gọn để bạn tự xây dựng CV theo ý riêng.',
  wizardDescription: 'Tạo CV theo ý tưởng riêng của bạn với bố cục linh hoạt.',
  categories: ['sinh-vien', 'chuyen-nghiep', 'sang-tao'],
  defaultTheme: 'cream',
  pillColor: 'peach',
  featuredRole: 'Chuyên viên',
  keywords: ['trang trắng', 'cơ bản', 'tự do'],
};

export function getTemplateMeta(id: TemplateId): TemplateMeta {
  if (id === 'trang-trang') return BLANK_TEMPLATE_META;
  return TEMPLATES_META.find((t) => t.id === id) || TEMPLATES_META[0];
}

export interface RoleSuggestion {
  role: string;
  recommendedTemplate: TemplateId;
}

export const ROLE_SUGGESTIONS: RoleSuggestion[] = [
  { role: 'Travel Experience Designer', recommendedTemplate: 'hanh-trinh' },
  { role: 'Chuyên viên marketing', recommendedTemplate: 'sang-tao' },
  { role: 'Marketing Specialist', recommendedTemplate: 'sang-tao' },
  { role: 'Content Marketing', recommendedTemplate: 'sang-tao' },
  { role: 'Digital Marketing Executive', recommendedTemplate: 'sang-tao' },
  { role: 'Social Media Manager', recommendedTemplate: 'sang-tao' },
  { role: 'Chuyên viên truyền thông', recommendedTemplate: 'sang-tao' },
  { role: 'Product Designer', recommendedTemplate: 'toi-gian' },
  { role: 'UI/UX Designer', recommendedTemplate: 'toi-gian' },
  { role: 'Graphic Designer', recommendedTemplate: 'sang-tao' },
  { role: 'UX Researcher', recommendedTemplate: 'nghien-cuu' },
  { role: 'Thực tập sinh Nghiên cứu người dùng', recommendedTemplate: 'nghien-cuu' },
  { role: 'Data Analyst', recommendedTemplate: 'phan-tich' },
  { role: 'Business Analyst', recommendedTemplate: 'phan-tich' },
  { role: 'Chuyên viên phân tích dữ liệu', recommendedTemplate: 'phan-tich' },
  { role: 'Chuyên viên tài chính', recommendedTemplate: 'phan-tich' },
  { role: 'Kế toán tổng hợp', recommendedTemplate: 'phan-tich' },
  { role: 'Software Engineer', recommendedTemplate: 'phan-tich' },
  { role: 'Frontend Developer', recommendedTemplate: 'toi-gian' },
  { role: 'Backend Developer', recommendedTemplate: 'phan-tich' },
  { role: 'Product Manager', recommendedTemplate: 'toi-gian' },
  { role: 'Project Manager', recommendedTemplate: 'hanh-trinh' },
  { role: 'Industrial Designer', recommendedTemplate: 'ky-thuat' },
  { role: 'Kỹ sư thiết kế sản phẩm', recommendedTemplate: 'ky-thuat' },
  { role: 'Kiến trúc sư', recommendedTemplate: 'ky-thuat' },
  { role: 'Kỹ sư cơ khí', recommendedTemplate: 'ky-thuat' },
  { role: 'Chuyên viên nhân sự (HR)', recommendedTemplate: 'toi-gian' },
  { role: 'Chuyên viên kinh doanh (Sales)', recommendedTemplate: 'phan-tich' },
  { role: 'Hướng dẫn viên & Điều hành tour', recommendedTemplate: 'hanh-trinh' },
  { role: 'Thực tập sinh Marketing', recommendedTemplate: 'nghien-cuu' },
];
