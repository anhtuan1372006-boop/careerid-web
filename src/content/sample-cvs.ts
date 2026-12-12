import { ASSETS } from '@/assets';
import type { CV, CvData, TemplateId } from '@/types/cv';

/**
 * Primary dataset per character (used for new CVs created from each template & detail pages)
 */
export const NGA_HO_BASE: CvData = {
  personal: {
    fullName: 'NGA HO',
    jobTitle: 'Travel Experience Designer',
    email: 'nga.ho@example.com',
    website: 'www.example.com/nga-ho',
    location: 'Hồ Chí Minh, Việt Nam',
    phone: '0908 123 456',
    summary:
      'Thiết kế và vận hành trải nghiệm du lịch đô thị giàu bản sắc, kết nối văn hóa – con người – không gian, tạo những hành trình tự khám phá gần gũi và truyền cảm hứng.',
    avatar: ASSETS.ngaHoAvatar,
  },
  experiences: [
    {
      id: 'exp-nga-1',
      position: 'Travel Experience Designer',
      company: 'Harbor Atlas',
      startYear: '2022',
      endYear: '2025',
      current: false,
      bullets: [
        'Thiết kế 9 tuyến tham quan tự túc, phù hợp nhiều nhóm du khách.',
        'Đồng hành xây dựng đề xuất lộ trình, hoạt động trải nghiệm và nội dung hướng dẫn.',
        'Phối hợp cùng đối tác địa phương để phát triển nội dung, điểm dừng chân và hoạt động trải nghiệm.',
        'Theo dõi phản hồi người dùng và cải thiện lộ trình, nâng cao mức độ hài lòng qua từng mùa.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-nga-1',
      degree: 'Cử nhân Du lịch và Lữ hành',
      school: 'Đại học Khoa học Xã hội và Nhân văn',
      startYear: '2018',
      endYear: '2022',
      bullets: [
        'Chuyên ngành Quản trị du lịch.',
        'Đề tài tốt nghiệp: Thiết kế tuyến tham quan văn hóa nội đô',
      ],
    },
  ],
  skills: [
    { id: 'sk-nga-1', name: 'Thiết kế hành trình', icon: 'map-pin' },
    { id: 'sk-nga-2', name: 'Nghiên cứu trải nghiệm', icon: 'book-open' },
    { id: 'sk-nga-3', name: 'Giao tiếp đa phương', icon: 'users' },
    { id: 'sk-nga-4', name: 'Viết nội dung du lịch', icon: 'message' },
    { id: 'sk-nga-5', name: 'Quản lý dự án', icon: 'bar-chart' },
    { id: 'sk-nga-6', name: 'Tiếng Anh', icon: 'languages' },
  ],
  projects: [
    {
      id: 'prj-nga-1',
      name: 'City Walk Chợ Lớn',
      description: 'Thiết kế tuyến đi bộ khám phá khu Chợ Lớn với ẩm thực, di sản và đời sống bản địa.',
      image: ASSETS.projectCitywalk,
      role: 'Thiết kế trải nghiệm.',
      result: 'Hoàn thiện tuyến tham quan được đưa vào sản phẩm chính thức.',
    },
    {
      id: 'prj-nga-2',
      name: 'Sài Gòn Bến Nước',
      description: 'Chuỗi lộ trình khám phá TP.HCM qua những bến sông lịch sử.',
      image: ASSETS.projectSaigonRiver,
    },
  ],
  certificates: [
    {
      id: 'cert-nga-1',
      name: 'Thiết kế trải nghiệm du lịch',
      issuer: 'Coursera',
      year: '2023',
    },
  ],
  hobbies: [
    { id: 'hob-nga-1', name: 'Nhiếp ảnh', icon: 'camera' },
    { id: 'hob-nga-2', name: 'Khám phá di sản', icon: 'map' },
    { id: 'hob-nga-3', name: 'Du lịch bền vững', icon: 'sprout' },
  ],
  gallery: [ASSETS.cvGallery1, ASSETS.cvGallery2],
};

export const NGA_HO_PREVIEW_DATA: CvData = {
  ...NGA_HO_BASE,
  experiences: [
    {
      id: 'exp-nga-p1',
      position: 'Travel Experience Designer',
      company: 'Harbor Atlas',
      startYear: '2022',
      endYear: '2025',
      current: false,
      bullets: [
        'Thiết kế 9 tuyến tham quan tự túc tại TP.HCM.',
        'Phối hợp cùng đối tác địa phương để phát triển nội dung, điểm dừng chân và hoạt động trải nghiệm.',
        'Theo dõi phản hồi người dùng và cải thiện lộ trình.',
      ],
    },
  ],
  skills: [
    { id: 'sk-p1', name: 'Thiết kế trải nghiệm' },
    { id: 'sk-p2', name: 'Quản lý lộ trình' },
    { id: 'sk-p3', name: 'Nghiên cứu người dùng' },
    { id: 'sk-p4', name: 'Giao tiếp đối tác' },
    { id: 'sk-p5', name: 'Viết nội dung du lịch' },
  ],
  projects: [
    {
      id: 'prj-p1',
      name: 'City Walk Chợ Lớn',
      description: 'Tuyến tham quan tự túc gắn với di sản và ẩm thực khu Chợ Lớn.',
      image: ASSETS.projectCholonMarket,
      role: 'Thiết kế trải nghiệm.',
      result: 'Hoàn thiện tuyến tham quan được đưa vào sản phẩm chính thức.',
    },
    {
      id: 'prj-p2',
      name: 'Sài Gòn Bến Nước',
      description: 'Chuỗi lộ trình khám phá TP.HCM qua những bến sông lịch sử.',
      image: ASSETS.projectSaigonRiver,
    },
  ],
  gallery: [ASSETS.ngaHoWriting, ASSETS.citywalkMap],
};

export const NGA_HO_EN_DATA: CvData = {
  personal: {
    fullName: 'NGA HO',
    jobTitle: 'Travel Experience Designer',
    email: 'nga.ho@example.com',
    website: 'www.example.com/nga-ho',
    location: 'Ho Chi Minh City, Vietnam',
    summary:
      'Designing and operating culturally rich urban travel experiences connecting local heritage, people, and spaces.',
    avatar: ASSETS.ngaHoEnAvatar,
  },
  experiences: [
    {
      id: 'exp-en-1',
      position: 'Travel Experience Designer',
      company: 'Harbor Atlas',
      startYear: '2022',
      endYear: '2025',
      current: false,
      bullets: [
        'Designed 9 self-guided travel routes for diverse traveler groups.',
        'Developed itinerary proposals, experience activities, and guide content.',
        'Worked with local partners to create authentic content, stops, and experiences.',
        'Tracked user feedback and improved routes, increasing satisfaction each season.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-en-1',
      degree: 'B.A. in Tourism and Hospitality',
      school: 'University of Social Sciences and Humanities',
      startYear: '2018',
      endYear: '2022',
      bullets: [],
    },
  ],
  skills: [
    { id: 'sk-en-1', name: 'Travel Planning' },
    { id: 'sk-en-2', name: 'User Research' },
    { id: 'sk-en-3', name: 'Stakeholder Communication' },
    { id: 'sk-en-4', name: 'Travel Content Writing' },
    { id: 'sk-en-5', name: 'Project Management' },
    { id: 'sk-en-6', name: 'English' },
  ],
  projects: [
    {
      id: 'prj-en-1',
      name: 'Cho Lon City Walk',
      description: 'A walking route to explore Cho Lon, connecting its cuisine, heritage, and local life.',
      image: ASSETS.projectCitywalk,
    },
  ],
  certificates: [
    { id: 'cert-en-1', name: 'Travel Experience Design', issuer: 'Coursera', year: '2023' },
  ],
  hobbies: [
    { id: 'hob-en-1', name: 'Photography', icon: 'camera' },
    { id: 'hob-en-2', name: 'Heritage Walks', icon: 'map' },
    { id: 'hob-en-3', name: 'Sustainable Travel', icon: 'sprout' },
  ],
  gallery: [ASSETS.cvGallery1, ASSETS.cvGallery2],
};

export const MINH_ANH_BASE: CvData = {
  personal: {
    fullName: 'MINH ANH TRAN',
    jobTitle: 'Product Designer',
    email: 'minhanh.tran@example.com',
    website: 'www.example.com/minh-anh',
    location: 'Hà Nội, Việt Nam',
    summary:
      'Product Designer tập trung vào thiết kế hệ thống rõ ràng, tối ưu trải nghiệm học tập số và kiểm thử khả dụng theo dữ liệu.',
    avatar: ASSETS.minhAnhAvatar,
  },
  experiences: [
    {
      id: 'exp-ma-1',
      position: 'Product Designer',
      company: 'LumaTech',
      startYear: '2023',
      endYear: '2025',
      current: false,
      bullets: [
        'Thiết kế trải nghiệm sản phẩm cho ứng dụng học tập (1,2 triệu người dùng).',
        'Phối hợp với PM và Dev để triển khai tính năng, theo dõi và tối ưu qua dữ liệu sử dụng.',
      ],
    },
    {
      id: 'exp-ma-2',
      position: 'UI/UX Designer',
      company: 'OpenStudy',
      startYear: '2021',
      endYear: '2023',
      current: false,
      bullets: [
        'Thiết kế giao diện và hệ thống thiết kế (design system).',
        'Tham gia nghiên cứu người dùng và kiểm thử khả dụng.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-ma-1',
      degree: 'Cử nhân Thiết kế Đồ họa',
      school: 'Đại học Mỹ thuật Công nghiệp',
      startYear: '2017',
      endYear: '2021',
      bullets: [],
    },
  ],
  skills: [
    { id: 'sk-ma-1', name: 'UX Research' },
    { id: 'sk-ma-2', name: 'UI Design' },
    { id: 'sk-ma-3', name: 'Design System' },
    { id: 'sk-ma-4', name: 'Figma' },
    { id: 'sk-ma-5', name: 'Product Thinking' },
  ],
  projects: [
    {
      id: 'prj-ma-1',
      name: 'Ứng dụng Du lịch Local',
      description: 'Thiết kế lại trải nghiệm, tối ưu hành trình đặt dịch vụ và khám phá địa phương.',
      image: ASSETS.auxWireframe,
    },
  ],
  certificates: [],
  hobbies: [],
  gallery: [ASSETS.auxWireframe, undefined],
};

export const NGOC_HAN_BASE: CvData = {
  personal: {
    fullName: 'NGOC HAN LE',
    jobTitle: 'Marketing Specialist',
    email: 'ngochan.le@example.com',
    website: 'www.example.com/ngoc-han',
    location: 'Đà Nẵng, Việt Nam',
    summary:
      'Chuyên viên marketing đa kênh giàu năng lượng sáng tạo, xây dựng chiến dịch thương hiệu gắn với cộng đồng và tăng trưởng bền vững.',
    avatar: ASSETS.ngocHanAvatar,
  },
  experiences: [
    {
      id: 'exp-nh-1',
      position: 'Marketing Specialist',
      company: 'GreenFields',
      startYear: '2022',
      endYear: '2025',
      current: false,
      bullets: [
        'Lên kế hoạch và triển khai chiến dịch marketing đa kênh cho dòng sản phẩm nông sản bền vững.',
        'Tăng 42% lượng khách hàng mới trong 12 tháng.',
      ],
    },
    {
      id: 'exp-nh-2',
      position: 'Marketing Executive',
      company: 'SunMarket',
      startYear: '2020',
      endYear: '2022',
      current: false,
      bullets: [
        'Quản lý nội dung trên website và mạng xã hội.',
        'Phối hợp tổ chức sự kiện, hoạt động cộng đồng.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-nh-1',
      degree: 'Cử nhân Quản trị Kinh doanh',
      school: 'Đại học Kinh tế Đà Nẵng',
      startYear: '2016',
      endYear: '2020',
      bullets: [],
    },
  ],
  skills: [
    { id: 'sk-nh-1', name: 'Content Marketing' },
    { id: 'sk-nh-2', name: 'Digital Ads' },
    { id: 'sk-nh-3', name: 'Campaign Planning' },
    { id: 'sk-nh-4', name: 'Analytics' },
    { id: 'sk-nh-5', name: 'Teamwork' },
  ],
  projects: [
    {
      id: 'prj-nh-1',
      name: 'Chiến dịch Nông sản Xanh',
      description: 'Chuỗi nội dung kể chuyện nông trại bản địa kết hợp sự kiện dùng thử tại điểm bán.',
      image: ASSETS.auxOranges,
    },
  ],
  certificates: [],
  hobbies: [],
  gallery: [ASSETS.auxOranges, ASSETS.auxTerraces],
};

export const PHAM_TUAN_BASE: CvData = {
  personal: {
    fullName: 'PHAM TUAN',
    jobTitle: 'Data Analyst',
    email: 'pham.tuan@example.com',
    website: 'www.example.com/pham-tuan',
    location: 'Hồ Chí Minh, Việt Nam',
    summary:
      'Chuyên viên phân tích dữ liệu kinh doanh, chuyển hóa dữ liệu lớn thành dashboard trực quan và đề xuất cải thiện tỷ lệ chuyển đổi.',
    avatar: ASSETS.phamTuanAvatar,
  },
  experiences: [
    {
      id: 'exp-pt-1',
      position: 'Data Analyst',
      company: 'FinData',
      startYear: '2023',
      endYear: '2025',
      current: false,
      bullets: [
        'Phân tích dữ liệu kinh doanh, xây dựng dashboard trên Power BI phục vụ 5 phòng ban.',
        'Đề xuất giải pháp tối ưu, giúp tăng 18% hiệu quả chuyển đổi.',
      ],
    },
    {
      id: 'exp-pt-2',
      position: 'Junior Data Analyst',
      company: 'BizInsight',
      startYear: '2021',
      endYear: '2023',
      current: false,
      bullets: [
        'Xử lý, làm sạch và trực quan hóa dữ liệu.',
        'Hỗ trợ đội ngũ phân tích báo cáo định kỳ.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-pt-1',
      degree: 'Cử nhân Khoa học Dữ liệu',
      school: 'Đại học Bách khoa TP.HCM',
      startYear: '2017',
      endYear: '2021',
      bullets: [],
    },
  ],
  skills: [
    { id: 'sk-pt-1', name: 'SQL', level: 92 },
    { id: 'sk-pt-2', name: 'Python (Pandas)', level: 85 },
    { id: 'sk-pt-3', name: 'Power BI', level: 90 },
    { id: 'sk-pt-4', name: 'Excel', level: 88 },
    { id: 'sk-pt-5', name: 'Data Analytics', level: 86 },
  ],
  projects: [
    {
      id: 'prj-pt-1',
      name: 'Phân tích hành vi khách hàng',
      description: 'Xây dựng dashboard và phân khúc khách hàng cho chiến dịch marketing.',
      image: ASSETS.auxDashboardChart,
    },
  ],
  certificates: [],
  hobbies: [],
  gallery: [ASSETS.auxAnalyticsLaptop, undefined],
};

export const THAO_VU_BASE: CvData = {
  personal: {
    fullName: 'THAO VU',
    jobTitle: 'UX Researcher',
    email: 'thao.vu@example.com',
    website: 'www.example.com/thao-vu',
    location: 'Hà Nội, Việt Nam',
    summary:
      'Nghiên cứu hành vi người dùng qua phỏng vấn sâu, kiểm thử khả dụng và tổng hợp insight phục vụ phát triển sản phẩm số.',
    avatar: ASSETS.thaoVuAvatar,
  },
  experiences: [
    {
      id: 'exp-tv-1',
      position: 'UX Researcher',
      company: 'VibeApp',
      startYear: '2022',
      endYear: '2025',
      current: false,
      bullets: [
        'Thực hiện 40+ buổi phỏng vấn người dùng và phân loại insight bằng affinity mapping.',
        'Đề xuất cải tiến luồng onboarding giúp tăng 24% tỷ lệ hoàn tất đăng ký.',
      ],
    },
    {
      id: 'exp-tv-2',
      position: 'Thực tập sinh Nghiên cứu người dùng',
      company: 'Nova Product',
      startYear: '06/2023',
      endYear: '08/2023',
      current: false,
      bullets: ['Hỗ trợ phỏng vấn và tổng hợp insight.', 'Xây dựng bản đồ hành trình khách hàng.'],
    },
  ],
  education: [
    {
      id: 'edu-tv-1',
      degree: 'Cử nhân Tâm lý học',
      school: 'Đại học Khoa học Xã hội và Nhân văn',
      startYear: '2020',
      endYear: '2024',
      bullets: [],
    },
  ],
  skills: [
    { id: 'sk-tv-1', name: 'Phỏng vấn người dùng' },
    { id: 'sk-tv-2', name: 'Usability Testing' },
    { id: 'sk-tv-3', name: 'Affinity Mapping' },
    { id: 'sk-tv-4', name: 'Khảo sát định lượng' },
  ],
  projects: [
    {
      id: 'prj-tv-1',
      name: 'Nghiên cứu trải nghiệm học trực tuyến',
      description: 'Tổng hợp insight từ 25 sinh viên để tối ưu tính năng ghi chú bài giảng.',
      image: ASSETS.auxStickyNotes,
    },
  ],
  certificates: [],
  hobbies: [],
  gallery: [ASSETS.auxStickyNotes, undefined],
};

export const HOANG_VO_BASE: CvData = {
  personal: {
    fullName: 'HOANG VO',
    jobTitle: 'Industrial Designer',
    email: 'hoang.vo@example.com',
    website: 'www.example.com/hoang-vo',
    location: 'Đà Nẵng, Việt Nam',
    summary:
      'Nhà thiết kế công nghiệp kết hợp thẩm mỹ tối giản với kỹ thuật sản xuất thực tế từ phác thảo ý tưởng đến mẫu thử hoàn chỉnh.',
    avatar: ASSETS.hoangVoAvatar,
  },
  experiences: [
    {
      id: 'exp-hv-1',
      position: 'Industrial Designer',
      company: 'Studio Form',
      startYear: '2021',
      endYear: '2025',
      current: false,
      bullets: [
        'Thiết kế và phát triển sản phẩm từ ý tưởng đến nguyên mẫu.',
        'Phối hợp với đội kỹ thuật để tối ưu sản xuất.',
        'Tham gia 3 dự án ra mắt sản phẩm thực tế.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-hv-1',
      degree: 'Cử nhân Thiết kế Công nghiệp',
      school: 'ĐH Kiến trúc TP.HCM',
      startYear: '2017',
      endYear: '2021',
      bullets: [],
    },
  ],
  skills: [
    { id: 'sk-hv-1', name: 'Thiết kế sản phẩm' },
    { id: 'sk-hv-2', name: 'Dựng hình 3D (SolidWorks)' },
    { id: 'sk-hv-3', name: 'Làm mẫu (prototype)' },
    { id: 'sk-hv-4', name: 'Làm việc nhóm' },
  ],
  projects: [
    {
      id: 'prj-hv-1',
      name: 'Ghế gỗ Linea',
      description: 'Thiết kế sản phẩm, dựng 3D, prototype và sản xuất thử nghiệm trưng bày tại showroom.',
      role: 'Thiết kế sản phẩm, dựng 3D, prototype.',
      result: 'Sản phẩm được sản xuất thử nghiệm và trưng bày tại showroom.',
      image: ASSETS.auxChairSmall,
    },
  ],
  certificates: [],
  hobbies: [],
  gallery: [ASSETS.auxWoodChair, undefined],
};

export const BLANK_CV_DATA: CvData = {
  personal: {
    fullName: 'HỌ VÀ TÊN CỦA BẠN',
    jobTitle: 'Vị trí ứng tuyển',
    email: 'email@example.com',
    website: 'www.example.com',
    location: 'TP. Hồ Chí Minh, Việt Nam',
    summary: 'Giới thiệu ngắn gọn về thế mạnh, kinh nghiệm nổi bật và mục tiêu nghề nghiệp của bạn.',
  },
  experiences: [
    {
      id: 'exp-blank-1',
      position: 'Chức danh công việc',
      company: 'Tên công ty / tổ chức',
      startYear: '2023',
      endYear: null,
      current: true,
      bullets: [
        'Mô tả thành tựu hoặc kết quả cụ thể bạn đạt được kèm số liệu.',
        'Phối hợp với các nhóm liên quan để triển khai dự án đúng tiến độ.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-blank-1',
      degree: 'Cử nhân chuyên ngành',
      school: 'Tên trường Đại học',
      startYear: '2019',
      endYear: '2023',
      bullets: [],
    },
  ],
  skills: [
    { id: 'sk-blank-1', name: 'Giao tiếp & Trình bày' },
    { id: 'sk-blank-2', name: 'Quản lý dự án' },
    { id: 'sk-blank-3', name: 'Tiếng Anh' },
  ],
  projects: [],
  certificates: [],
  hobbies: [],
  gallery: [undefined, undefined],
};

export function getDefaultDataForTemplate(templateId: TemplateId): CvData {
  const map: Record<TemplateId, CvData> = {
    'hanh-trinh': NGA_HO_BASE,
    'toi-gian': MINH_ANH_BASE,
    'sang-tao': NGOC_HAN_BASE,
    'phan-tich': PHAM_TUAN_BASE,
    'nghien-cuu': THAO_VU_BASE,
    'ky-thuat': HOANG_VO_BASE,
    'trang-trang': BLANK_CV_DATA,
  };
  return structuredClone(map[templateId] || NGA_HO_BASE);
}

/**
 * Page-specific exact thumbnail overrides matching each design reference screenshot!
 */
export const HOME_BOOK_NGA_HO: CvData = {
  ...NGA_HO_BASE,
  experiences: [
    {
      id: 'exp-home-book',
      position: 'Travel Experience Designer',
      company: 'Harbor Atlas',
      startYear: '2022',
      endYear: '2025',
      current: false,
      bullets: [
        'Designed nine self-guided city walks, kết hợp bản đồ, câu chuyện địa phương và gợi ý trải nghiệm.',
        'Thiết kế 9 tuyến tham quan tự túc, phù hợp nhiều nhóm du khách.',
        'Phối hợp cùng đối tác địa phương để phát triển nội dung, điểm dừng chân và hoạt động trải nghiệm.',
        'Theo dõi phản hồi người dùng và cải thiện lộ trình, nâng cao mức độ hài lòng qua từng mùa.',
      ],
    },
  ],
};

export const HOME_CARDS_DATA: Record<'hanh-trinh' | 'toi-gian' | 'sang-tao' | 'phan-tich', CvData> = {
  'hanh-trinh': {
    ...NGA_HO_BASE,
    personal: { ...NGA_HO_BASE.personal, avatar: ASSETS.ngaHoFullLeft },
    experiences: [
      {
        id: 'hc-1',
        position: 'Travel Experience Designer',
        company: 'Harbor Atlas',
        startYear: '2022',
        endYear: '2025',
        current: false,
        bullets: [
          'Thiết kế 9 tuyến tham quan tự túc.',
          'Phối hợp phát triển nội dung trải nghiệm.',
          'Cải thiện lộ trình dựa trên phản hồi người dùng.',
        ],
      },
    ],
    education: [
      {
        id: 'hc-edu-1',
        degree: 'Cử nhân Du lịch và Lữ hành',
        school: 'ĐH Khoa học Xã hội và Nhân văn',
        startYear: '2018',
        endYear: '2022',
        bullets: [],
      },
    ],
  },
  'toi-gian': {
    ...MINH_ANH_BASE,
    personal: { ...MINH_ANH_BASE.personal, avatar: ASSETS.minhAnhAvatar2 },
    experiences: [
      {
        id: 'hc-2',
        position: 'Product Designer',
        company: 'Flow Studio',
        startYear: '2021',
        endYear: '2025',
        current: false,
        bullets: [
          'Thiết kế trải nghiệm và giao diện cho sản phẩm web/mobile.',
          'Tối ưu luồng sử dụng, tăng tỉ lệ hoàn thành nhiệm vụ 28%.',
        ],
      },
    ],
    education: [
      {
        id: 'hc-edu-2',
        degree: 'Cử nhân Thiết kế Đồ họa',
        school: 'Đại học Kiến trúc TP.HCM',
        startYear: '2017',
        endYear: '2021',
        bullets: [],
      },
    ],
    skills: [
      { id: 'hc-sk-1', name: 'Product Design' },
      { id: 'hc-sk-2', name: 'UI/UX' },
      { id: 'hc-sk-3', name: 'Figma' },
      { id: 'hc-sk-4', name: 'User Research' },
    ],
  },
  'sang-tao': {
    ...NGOC_HAN_BASE,
    personal: {
      ...NGOC_HAN_BASE.personal,
      fullName: 'NGOC HAN LÊ',
      location: 'Hà Nội, Việt Nam',
      avatar: ASSETS.ngocHanAvatar2,
    },
    experiences: [
      {
        id: 'hc-3',
        position: 'Marketing Specialist',
        company: 'Brightway Media',
        startYear: '2022',
        endYear: '2025',
        current: false,
        bullets: [
          'Lập kế hoạch và triển khai chiến dịch digital.',
          'Tăng 40% lượng tương tác tự nhiên.',
        ],
      },
    ],
    education: [
      {
        id: 'hc-edu-3',
        degree: 'Cử nhân Marketing',
        school: 'Đại học Thương mại',
        startYear: '2018',
        endYear: '2022',
        bullets: [],
      },
    ],
    skills: [
      { id: 'hc-sk-nh1', name: 'Digital Marketing' },
      { id: 'hc-sk-nh2', name: 'Content Strategy' },
      { id: 'hc-sk-nh3', name: 'Social Media' },
      { id: 'hc-sk-nh4', name: 'Analytics' },
    ],
  },
  'phan-tich': {
    ...PHAM_TUAN_BASE,
    personal: {
      ...PHAM_TUAN_BASE.personal,
      email: 'phamtuan@example.com',
      location: 'Hà Nội, Việt Nam',
      avatar: ASSETS.phamTuanAvatar,
    },
    experiences: [
      {
        id: 'hc-4',
        position: 'Data Analyst',
        company: 'DataHub',
        startYear: '2022',
        endYear: '2025',
        current: false,
        bullets: [
          'Phân tích dữ liệu kinh doanh, xây dựng dashboard.',
          'Cung cấp insight hỗ trợ quyết định sản phẩm.',
        ],
      },
    ],
    education: [
      {
        id: 'hc-edu-4',
        degree: 'Cử nhân Khoa học Dữ liệu',
        school: 'Đại học Bách Khoa Hà Nội',
        startYear: '2018',
        endYear: '2022',
        bullets: [],
      },
    ],
    skills: [
      { id: 'hc-sk-pt1', name: 'SQL', level: 92 },
      { id: 'hc-sk-pt2', name: 'Python', level: 82 },
      { id: 'hc-sk-pt3', name: 'Data Visualization', level: 88 },
      { id: 'hc-sk-pt4', name: 'Power BI', level: 84 },
    ],
  },
};

export const SIMILAR_CARDS_DATA = {
  'toi-gian': {
    ...MINH_ANH_BASE,
    personal: { ...MINH_ANH_BASE.personal, avatar: ASSETS.minhAnhAvatar2 },
    experiences: [
      {
        id: 'sim-ma',
        position: 'Product Designer',
        company: 'Nova Product',
        startYear: '2022',
        endYear: '2025',
        current: false,
        bullets: [
          'Thiết kế và phát triển trải nghiệm cho ứng dụng di động.',
          'Phối hợp cùng nhóm sản phẩm, kỹ thuật và dữ liệu để cải thiện hành trình người dùng.',
        ],
      },
    ],
    education: [
      {
        id: 'sim-edu-ma',
        degree: 'Cử nhân Thiết kế sản phẩm',
        school: 'Đại học Mỹ Thuật Công nghiệp',
        startYear: '2018',
        endYear: '2022',
        bullets: [],
      },
    ],
    skills: [
      { id: 's-ma-1', name: 'UI/UX' },
      { id: 's-ma-2', name: 'Figma' },
      { id: 's-ma-3', name: 'Nghiên cứu UX' },
      { id: 's-ma-4', name: 'Thiết kế tương tác' },
      { id: 's-ma-5', name: 'Quản lý dự án' },
    ],
    gallery: [ASSETS.auxWireframe2, undefined] as [string?, string?],
  },
  'sang-tao': {
    ...NGOC_HAN_BASE,
    personal: { ...NGOC_HAN_BASE.personal, location: 'Hà Nội, Việt Nam', avatar: ASSETS.ngocHanAvatar2 },
    experiences: [
      {
        id: 'sim-nh',
        position: 'Marketing Specialist',
        company: 'Kiccha Media',
        startYear: '2021',
        endYear: '2024',
        current: false,
        bullets: [
          'Lên kế hoạch và triển khai chiến dịch marketing đa kênh.',
          'Quản lý nội dung trên mạng xã hội, tăng tương tác và nhận diện thương hiệu.',
        ],
      },
    ],
    education: [
      {
        id: 'sim-edu-nh',
        degree: 'Cử nhân Marketing',
        school: 'Đại học Kinh Tế Quốc Dân',
        startYear: '2017',
        endYear: '2021',
        bullets: [],
      },
    ],
    skills: [
      { id: 's-nh-1', name: 'Digital Marketing' },
      { id: 's-nh-2', name: 'Content Marketing' },
      { id: 's-nh-3', name: 'Google Analytics' },
      { id: 's-nh-4', name: 'Chiến dịch quảng bá' },
    ],
    gallery: [ASSETS.auxCampaignPlan, undefined] as [string?, string?],
  },
  'phan-tich': {
    ...PHAM_TUAN_BASE,
    personal: { ...PHAM_TUAN_BASE.personal, avatar: ASSETS.phamTuanAvatar },
    experiences: [
      {
        id: 'sim-pt',
        position: 'Data Analyst',
        company: 'Veta Insight',
        startYear: '2022',
        endYear: '2025',
        current: false,
        bullets: [
          'Xây dựng báo cáo và dashboard theo dõi hiệu quả kinh doanh.',
          'Làm sạch, phân tích dữ liệu và đề xuất giải pháp dựa trên insights.',
        ],
      },
    ],
    education: [
      {
        id: 'sim-edu-pt',
        degree: 'Cử nhân Khoa học dữ liệu',
        school: 'Đại học Bách khoa TP.HCM',
        startYear: '2018',
        endYear: '2022',
        bullets: [],
      },
    ],
    skills: [
      { id: 's-pt-1', name: 'SQL' },
      { id: 's-pt-2', name: 'Python' },
      { id: 's-pt-3', name: 'Power BI' },
      { id: 's-pt-4', name: 'Phân tích dữ liệu' },
    ],
    gallery: [ASSETS.auxAnalyticsLaptop, undefined] as [string?, string?],
  },
};

export const GUIDE_PHAM_TUAN_DATA: CvData = {
  ...PHAM_TUAN_BASE,
  personal: {
    ...PHAM_TUAN_BASE.personal,
    fullName: 'PHẠM TUAN',
    avatar: ASSETS.phamTuanAvatar2,
  },
  experiences: [
    {
      id: 'gd-pt-1',
      position: 'Data Analyst',
      company: 'Delta Data',
      startYear: '2022',
      endYear: '2025',
      current: false,
      bullets: [
        'Phân tích dữ liệu kinh doanh và xây dựng báo cáo định kỳ.',
        'Thiết kế dashboard theo dõi hiệu quả chiến dịch.',
        'Đề xuất cải thiện, giúp tăng 18% tỷ lệ chuyển đổi.',
      ],
    },
  ],
  education: [
    {
      id: 'gd-edu-pt',
      degree: 'Cử nhân Kinh tế',
      school: 'Đại học Kinh tế TP.HCM',
      startYear: '2018',
      endYear: '2022',
      bullets: [],
    },
  ],
  skills: [
    { id: 'gd-sk-1', name: 'SQL' },
    { id: 'gd-sk-2', name: 'Python' },
    { id: 'gd-sk-3', name: 'Data Visualization' },
    { id: 'gd-sk-4', name: 'Phân tích dữ liệu' },
  ],
  projects: [
    {
      id: 'gd-prj-1',
      name: 'Phân tích hành vi khách hàng',
      description: 'Xây dựng dashboard và phân khúc khách hàng cho chiến dịch marketing.',
      image: ASSETS.auxDashboardChart,
    },
  ],
};

export const BLOG_NGA_HO_DATA: CvData = {
  ...NGA_HO_PREVIEW_DATA,
  highlightBullet: 'Thiết kế 9 tuyến tham quan tự túc',
  experiences: [
    {
      id: 'bl-nga-1',
      position: 'Travel Experience Designer',
      company: 'Harbor Atlas',
      startYear: '2022',
      endYear: '2025',
      current: false,
      bullets: [
        'Thiết kế 9 tuyến tham quan tự túc (Chợ Lớn, Thủ Đức, Quận 5, ...).',
        'Nghiên cứu điểm đến, xây dựng lộ trình và nội dung hướng dẫn.',
        'Phối hợp cùng đối tác địa phương để hoàn thiện trải nghiệm.',
      ],
    },
  ],
  skills: [
    { id: 'bl-s1', name: 'Thiết kế trải nghiệm' },
    { id: 'bl-s2', name: 'Nghiên cứu người dùng' },
    { id: 'bl-s3', name: 'Viết nội dung du lịch' },
    { id: 'bl-s4', name: 'Làm việc với đối tác' },
  ],
  projects: [
    {
      id: 'bl-p1',
      name: 'City Walk Chợ Lớn',
      description: '',
      role: 'Thiết kế trải nghiệm.',
      result: 'Hoàn thiện tuyến tham quan được đưa vào sản phẩm chính thức.',
      image: ASSETS.projectCholonMarket,
    },
  ],
};

export const BLOG_HOANG_VO_DATA: CvData = {
  ...HOANG_VO_BASE,
  personal: {
    ...HOANG_VO_BASE.personal,
    avatar: ASSETS.hoangVoAvatar2,
  },
};

export function createDemoCvsForUser(ownerId: string): CV[] {
  const now = Date.now();
  return [
    {
      id: 'demo-cv-hanh-trinh',
      ownerId,
      title: 'Nga Ho – Hành trình',
      templateId: 'hanh-trinh',
      colorTheme: 'mint',
      displayStyle: 'hanh-trinh',
      language: 'vi',
      status: 'done',
      targetRole: 'Travel Experience Designer',
      createdAt: new Date(now - 5 * 86400000).toISOString(),
      updatedAt: new Date(now - 10 * 60000).toISOString(),
      data: structuredClone(NGA_HO_BASE),
    },
    {
      id: 'demo-cv-en',
      ownerId,
      title: 'Nga Ho – CV tiếng Anh',
      templateId: 'hanh-trinh',
      colorTheme: 'mint',
      displayStyle: 'hanh-trinh',
      language: 'en',
      status: 'done',
      targetRole: 'Travel Experience Designer',
      createdAt: new Date(now - 4 * 86400000).toISOString(),
      updatedAt: new Date(now - 2 * 3600000).toISOString(),
      data: structuredClone(NGA_HO_EN_DATA),
    },
    {
      id: 'demo-cv-draft',
      ownerId,
      title: 'Nga Ho – Hành trình bản nháp',
      templateId: 'hanh-trinh',
      colorTheme: 'lilac',
      displayStyle: 'hanh-trinh',
      language: 'vi',
      status: 'draft',
      targetRole: 'Travel Experience Designer',
      createdAt: new Date(now - 3 * 86400000).toISOString(),
      updatedAt: new Date(now - 12 * 3600000).toISOString(),
      data: {
        ...structuredClone(NGA_HO_BASE),
        experiences: [
          {
            id: 'exp-draft-1',
            position: 'Travel Experience Designer',
            company: 'Harbor Atlas',
            startYear: '2022',
            endYear: '2025',
            current: false,
            bullets: [
              'Thiết kế 9 tuyến tham quan tự túc.',
              'Xây dựng nội dung trải nghiệm và đề xuất lộ trình.',
              'Phối hợp đối tác địa phương phát triển nội dung.',
            ],
          },
        ],
        projects: [
          {
            id: 'prj-draft-1',
            name: 'City Walk Chợ Lớn',
            description: 'Thiết kế tuyến đi bộ kết nối ẩm thực, di sản và đời sống bản địa.',
            image: ASSETS.citywalkMap,
          },
        ],
        skills: [
          { id: 'sk-d1', name: 'Thiết kế hành trình' },
          { id: 'sk-d2', name: 'Viết nội dung' },
          { id: 'sk-d3', name: 'Tiếng Anh' },
        ],
      },
    },
    {
      id: 'demo-cv-minimal',
      ownerId,
      title: 'Nga Ho – Bản tối giản',
      templateId: 'toi-gian',
      colorTheme: 'cream',
      displayStyle: 'hanh-trinh',
      language: 'vi',
      status: 'done',
      targetRole: 'Travel Experience Designer',
      createdAt: new Date(now - 2 * 86400000).toISOString(),
      updatedAt: new Date(now - 24 * 3600000).toISOString(),
      data: {
        ...structuredClone(NGA_HO_BASE),
        personal: {
          ...NGA_HO_BASE.personal,
          avatar: undefined,
        },
        experiences: [
          {
            id: 'exp-min-1',
            position: 'Travel Experience Designer',
            company: 'Harbor Atlas',
            startYear: '2022',
            endYear: '2025',
            current: false,
            bullets: [
              'Thiết kế 9 tuyến tham quan tự túc.',
              'Xây dựng nội dung trải nghiệm và đề xuất lộ trình.',
              'Phối hợp cùng đối tác địa phương để phát triển nội dung.',
            ],
          },
        ],
        skills: [
          { id: 'sk-m1', name: 'Thiết kế hành trình' },
          { id: 'sk-m2', name: 'Nghiên cứu trải nghiệm' },
          { id: 'sk-m3', name: 'Quản lý dự án' },
          { id: 'sk-m4', name: 'Tiếng Anh' },
        ],
        gallery: [ASSETS.cholonBw, undefined],
      },
    },
  ];
}
