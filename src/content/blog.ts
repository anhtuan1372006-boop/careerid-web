import { ASSETS } from '@/assets';
import type { BlogArticle } from '@/types/content';

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'dua-du-an-vao-cv',
    category: 'viet-cv',
    categoryLabel: 'Viết CV',
    title: 'Đưa dự án vào CV thế nào?',
    excerpt:
      'Dự án giúp nhà tuyển dụng thấy rõ cách bạn áp dụng kỹ năng vào công việc thực tế. Dưới đây là ví dụ từ dự án của Nga Ho và gợi ý cách trình bày hiệu quả trong CV.',
    intro:
      'Dự án giúp nhà tuyển dụng thấy rõ cách bạn áp dụng kỹ năng vào công việc thực tế. Dưới đây là ví dụ từ dự án của Nga Ho và gợi ý cách trình bày hiệu quả trong CV.',
    featured: true,
    cardImage: ASSETS.blogFeatured,
    heroImage: ASSETS.blogPostHero,
    author: {
      name: 'NGA HO',
      role: 'Travel Experience Designer',
      avatar: ASSETS.ngaHoAvatar,
    },
    publishedAt: '2026-11-18',
    readingMinutes: 5,
    highlightSectionTitle: 'Dự án: City Walk Chợ Lớn',
    highlightParagraphs: [
      'Trong vai trò Travel Experience Designer tại Harbor Atlas, Nga Ho đã xây dựng tuyến tham quan tự túc khám phá khu Chợ Lớn, kết hợp nghiên cứu văn hóa – lịch sử địa phương, trải nghiệm thực địa và thiết kế tài liệu hướng dẫn.',
    ],
    tipCards: [
      {
        title: 'Nêu vai trò của bạn',
        icon: 'user',
        description:
          'Làm rõ bạn trực tiếp đảm nhiệm những công việc gì trong dự án, sử dụng kỹ năng và công cụ nào.',
        example:
          'Ví dụ: Nghiên cứu điểm đến, thiết kế lộ trình, viết nội dung hướng dẫn, phối hợp với đối tác địa phương.',
      },
      {
        title: 'Cho thấy kết quả',
        icon: 'chart',
        description:
          'Nhấn mạnh kết quả cụ thể, giá trị mang lại cho người dùng hoặc cho doanh nghiệp.',
        example:
          'Ví dụ: Hoàn thiện 9 tuyến tham quan tự túc, được đưa vào sản phẩm chính thức của Harbor Atlas.',
      },
    ],
    bottomImages: [ASSETS.blogPostMap, ASSETS.blogPostCv],
    extraSections: [
      {
        heading: 'Khi nào nên tạo hẳn mục "Dự án nổi bật"?',
        paragraphs: [
          'Nếu bạn làm việc trong các lĩnh vực có đầu ra sản phẩm rõ ràng như thiết kế trải nghiệm, thiết kế công nghiệp, sản phẩm số, marketing hay phân tích dữ liệu, việc dành một khung riêng cho 1–2 dự án tiêu biểu sẽ giúp CV sinh động hơn rất nhiều so với danh sách công việc thuần chữ.',
          'Với người mới ra trường hoặc chuyển ngành, mục Dự án còn là cầu nối quan trọng chứng minh năng lực thực hành ngay cả khi bạn chưa có nhiều năm kinh nghiệm chính thức.',
        ],
        bullets: [
          'Chọn dự án gần nhất và liên quan trực tiếp tới vị trí đang ứng tuyển.',
          'Trình bày gọn trong 2–3 dòng: tên dự án, vai trò cụ thể và kết quả đo lường được.',
          'Nếu mẫu CV hỗ trợ hình thu nhỏ, dùng 1 ảnh sản phẩm sáng rõ như bản đồ tuyến hoặc nguyên mẫu ghế gỗ.',
        ],
      },
    ],
    sampleTemplates: ['hanh-trinh', 'ky-thuat'],
  },
  {
    slug: 'cv-cho-cong-viec-dau-tien',
    category: 'ung-tuyen',
    categoryLabel: 'Ứng tuyển',
    title: 'CV cho công việc đầu tiên',
    excerpt:
      'Cách trình bày kinh nghiệm học tập, dự án cá nhân và kỹ năng để gây ấn tượng khi chưa có nhiều kinh nghiệm.',
    intro:
      'Viết CV cho công việc đầu tiên thường khiến sinh viên mới ra trường lo lắng vì trang giấy có vẻ quá trống. Thực tế, nhà tuyển dụng không kỳ vọng bạn có 5 năm kinh nghiệm — họ tìm kiếm tư duy rõ ràng, khả năng tự học và bằng chứng bạn đã thực sự bắt tay vào làm.',
    cardImage: ASSETS.blogCard1,
    heroImage: ASSETS.blogCard1,
    author: {
      name: 'MINH ANH TRAN',
      role: 'Product Designer',
      avatar: ASSETS.minhAnhAvatar,
    },
    publishedAt: '2026-11-12',
    readingMinutes: 5,
    highlightSectionTitle: 'Tận dụng đồ án & thực tập như kinh nghiệm thật',
    highlightParagraphs: [
      'Thay vì liệt kê tên môn học khô khan, hãy chọn 2 đồ án hoặc kỳ thực tập ngắn tiêu biểu nhất và trình bày theo đúng chuẩn kinh nghiệm làm việc: mục tiêu dự án là gì, bạn dùng công cụ nào và sản phẩm cuối cùng giải quyết vấn đề ra sao.',
    ],
    tipCards: [
      {
        title: 'Tập trung 1 trang A4 gọn gàng',
        icon: 'target',
        description:
          'Ưu tiên bố cục thoáng, rõ ràng giữa Học vấn, Dự án thực hành và Kỹ năng chuyên môn.',
        example:
          'Ví dụ: Minh Anh đặt 2 đồ án UI/UX nổi bật kèm link Figma ngay sau mục Học vấn ĐH Mỹ thuật Công nghiệp.',
      },
      {
        title: 'Nêu kỹ năng có kiểm chứng',
        icon: 'chart',
        description:
          'Gắn từng kỹ năng công cụ vào một sản phẩm cụ thể thay vì đánh chấm sao hay thanh phần trăm cảm tính.',
        example:
          'Ví dụ: Figma (xây dựng Design System 40+ component cho ứng dụng học tập).',
      },
    ],
    extraSections: [
      {
        heading: '3 lỗi sinh viên hay gặp khi nộp CV đầu tiên',
        paragraphs: [
          'Nhiều bạn gửi đúng một bản CV cho 20 vị trí khác nhau mà không điều chỉnh tiêu đề chức danh và đoạn tóm tắt. Chỉ cần dành 5 phút tinh chỉnh 3 từ khóa chính theo đúng JD, tỷ lệ được gọi phỏng vấn sẽ cải thiện rõ rệt.',
        ],
        bullets: [
          'Tránh viết mục tiêu nghề nghiệp quá chung chung như "Mong muốn học hỏi trong môi trường năng động".',
          'Không để ảnh đại diện cắt vội từ ảnh tiệc tùng; chọn ảnh chân dung ánh sáng tự nhiên, gương mặt thân thiện.',
          'Đặt tên tệp PDF có tên mình và vị trí ứng tuyển rõ ràng trước khi đính kèm email.',
        ],
      },
    ],
    sampleTemplates: ['toi-gian', 'nghien-cuu'],
  },
  {
    slug: 'chon-cach-trinh-bay-cv',
    category: 'viet-cv',
    categoryLabel: 'Viết CV',
    title: 'Chọn cách trình bày CV',
    excerpt:
      'So sánh các kiểu CV phổ biến (1 cột, 2 cột, tối giản, đồ họa) và gợi ý cách chọn phù hợp với từng vị trí.',
    intro:
      'Cùng một nội dung kinh nghiệm nhưng cách trình bày khác nhau có thể tạo ra cảm nhận hoàn toàn khác biệt. Việc chọn đúng bố cục 1 cột, 2 cột hay phong cách biên tập sẽ giúp thế mạnh của bạn tỏa sáng ngay từ ánh nhìn đầu tiên.',
    cardImage: ASSETS.blogCard2,
    heroImage: ASSETS.blogCard2,
    author: {
      name: 'NGOC HAN LE',
      role: 'Marketing Specialist',
      avatar: ASSETS.ngocHanAvatar,
    },
    publishedAt: '2026-11-05',
    readingMinutes: 6,
    highlightSectionTitle: 'Bố cục 1 cột hay 2 cột tốt hơn?',
    highlightParagraphs: [
      'Bố cục 1 cột (như kiểu Hiện đại hoặc Biên tập) có lợi thế về độ thoáng và thứ tự đọc tự nhiên từ trên xuống dưới, đặc biệt phù hợp khi bạn có nhiều gạch đầu dòng mô tả chiều sâu công việc hoặc nộp qua hệ thống ATS tự động.',
      'Ngược lại, bố cục 2 cột (như Hành trình, Sáng tạo, Phân tích) giúp cô đọng rất tốt thông tin trong 1 trang A4: nhà tuyển dụng vừa đọc được kinh nghiệm vừa liếc thấy ngay bộ kỹ năng, học vấn và dự án tiêu biểu.',
    ],
    tipCards: [
      {
        title: 'Ưu tiên khả năng quét nhanh',
        icon: 'sparkles',
        description:
          'Dùng tiêu đề mục in đậm rõ ràng, đường kẻ mảnh tách khối và khoảng cách đoạn đồng nhất.',
        example:
          'Ví dụ: Phân tách rõ KINH NGHIỆM, KỸ NĂNG, HỌC VẤN bằng thanh mảnh màu mint hoặc xanh dương.',
      },
      {
        title: 'Giữ bảng màu tiết chế',
        icon: 'chart',
        description:
          'Chỉ chọn 1 màu chủ đạo kết hợp nền trắng/kem nhạt để chữ luôn đạt độ tương phản cao khi đọc và in.',
        example:
          'Ví dụ: Tím lilac thanh lịch cho Product Designer, xanh dương cho Data Analyst, xanh mint + cam cho ngành trải nghiệm.',
      },
    ],
    extraSections: [
      {
        heading: 'Thử chuyển đổi kiểu hiển thị trước khi chốt bản cuối',
        paragraphs: [
          'Tại bước Xem trước và tải CV trên CareerID, bạn có thể bấm đổi giữa 3 kiểu Hành trình, Hiện đại và Biên tập chỉ bằng một cú nhấp chuột để so sánh trực quan bản nào tôn lên nội dung của mình nhất.',
        ],
      },
    ],
    sampleTemplates: ['sang-tao', 'phan-tich'],
  },
  {
    slug: 'chuan-bi-truoc-khi-ung-tuyen',
    category: 'chuyen-nghe',
    categoryLabel: 'Chuyện nghề',
    title: 'Chuẩn bị trước khi ứng tuyển',
    excerpt:
      'Những việc cần làm để sẵn sàng ứng tuyển: hoàn thiện CV, điều chỉnh theo vị trí và kiểm tra hồ sơ lần cuối.',
    intro:
      'Ứng tuyển hiệu quả không phải là gửi hàng loạt hồ sơ trong một buổi tối mà là sự chuẩn bị có chủ đích: hiểu rõ vị trí, tinh chỉnh CV đúng trọng tâm và sẵn sàng câu chuyện cho mỗi con số bạn đã viết.',
    cardImage: ASSETS.blogCard3,
    heroImage: ASSETS.blogCard3,
    author: {
      name: 'HOANG VO',
      role: 'Industrial Designer',
      avatar: ASSETS.hoangVoAvatar,
    },
    publishedAt: '2026-10-28',
    readingMinutes: 5,
    highlightSectionTitle: 'Quy trình 3 bước trước khi bấm nút gửi hồ sơ',
    highlightParagraphs: [
      'Trước khi gửi email ứng tuyển, hãy đọc lại bản mô tả công việc và gạch chân 5 yêu cầu quan trọng nhất. Sau đó đối chiếu trực tiếp với CV của bạn: liệu nhà tuyển dụng có nhìn thấy bằng chứng cho ít nhất 4 trong 5 yêu cầu đó trong 10 giây đầu tiên hay chưa?',
    ],
    tipCards: [
      {
        title: 'Đồng bộ CV và Portfolio',
        icon: 'user',
        description:
          'Đảm bảo tên dự án, thời gian và vai trò giữa CV, LinkedIn và portfolio hoàn toàn khớp nhau.',
        example:
          'Ví dụ: Dự án Ghế gỗ Linea ghi rõ vai trò Thiết kế 3D & Prototype ở cả CV lẫn slide portfolio.',
      },
      {
        title: 'Viết email ứng tuyển ngắn gọn',
        icon: 'target',
        description:
          'Tiêu đề email ghi rõ [Vị trí] – [Họ tên], nội dung 4–5 dòng nêu lý do bạn phù hợp và đính kèm tệp PDF.',
        example:
          'Ví dụ: [Industrial Designer] – Võ Hoàng – Ứng tuyển vị trí Thiết kế sản phẩm.',
      },
    ],
    extraSections: [
      {
        heading: 'Chuẩn bị sẵn câu chuyện cho từng dòng trong CV',
        paragraphs: [
          'Mọi dự án và con số đưa vào CV đều có thể trở thành câu hỏi phỏng vấn. Hãy ghi chú nhanh trước 3 ý cho mỗi dự án: thách thức lớn nhất là gì, bạn đã xử lý ra sao và bài học rút ra cho công việc tiếp theo.',
        ],
      },
    ],
    sampleTemplates: ['ky-thuat', 'hanh-trinh'],
  },
  {
    slug: 'viet-muc-tieu-nghe-nghiep-thu-hut',
    category: 'viet-cv',
    categoryLabel: 'Viết CV',
    title: 'Viết phần giới thiệu ngắn thu hút trong 6 giây',
    excerpt:
      'Công thức 3 câu giúp đoạn tóm tắt ở đầu CV truyền tải trọn vẹn chuyên môn, thành tựu nổi bật và định hướng đóng góp.',
    intro:
      'Đoạn giới thiệu ngắn ngay dưới tên và chức danh là "lời mở đầu" quyết định người đọc có hào hứng đọc tiếp phần kinh nghiệm phía dưới hay không. Hãy thay thế các câu sáo rỗng bằng một bản tóm tắt giàu dữ kiện.',
    cardImage: ASSETS.guideCard1,
    heroImage: ASSETS.guideCard1,
    author: {
      name: 'NGA HO',
      role: 'Travel Experience Designer',
      avatar: ASSETS.ngaHoAvatar,
    },
    publishedAt: '2026-10-19',
    readingMinutes: 4,
    highlightSectionTitle: 'Công thức 3 vế cho đoạn giới thiệu 40–55 chữ',
    highlightParagraphs: [
      'Câu 1 nêu vai trò chuyên môn và số năm kinh nghiệm hoặc lĩnh vực thế mạnh. Câu 2 nhắc một kết quả hoặc dự án tiêu biểu nhất. Câu 3 thể hiện giá trị bạn muốn tạo ra cho người dùng và doanh nghiệp.',
    ],
    tipCards: [
      {
        title: 'Cụ thể hóa thế mạnh',
        icon: 'sparkles',
        description:
          'Thay từ "có kinh nghiệm trong lĩnh vực du lịch" bằng "thiết kế và vận hành trải nghiệm du lịch đô thị giàu bản sắc".',
        example:
          'Ví dụ: Chuyên phân tích dữ liệu kinh doanh và xây dựng dashboard Power BI cho đội ngũ vận hành.',
      },
      {
        title: 'Giữ độ dài tối đa 3 dòng',
        icon: 'target',
        description:
          'Đoạn văn quá dài khiến đầu trang nặng nề và chiếm mất diện tích của mục Kinh nghiệm.',
        example:
          'Ví dụ: 2 câu súc tích khoảng 45 từ vừa vặn gọn gàng bên cạnh ảnh chân dung.',
      },
    ],
    extraSections: [
      {
        heading: 'Mẹo đọc lại trước khi chốt',
        paragraphs: [
          'Hãy tự hỏi: nếu xóa tên mình đi, đoạn giới thiệu này có thể dùng cho 100 người khác không? Nếu câu trả lời là "có", hãy thêm ít nhất một chi tiết đặc trưng về ngành, sản phẩm hoặc kết quả của riêng bạn.',
        ],
      },
    ],
    sampleTemplates: ['hanh-trinh', 'phan-tich'],
  },
  {
    slug: 'chuyen-nganh-khong-lo-trong-cv',
    category: 'chuyen-nghe',
    categoryLabel: 'Chuyện nghề',
    title: 'Kể câu chuyện chuyển ngành thuyết phục qua CV',
    excerpt:
      'Cách kết nối kỹ năng chuyển giao (transferable skills) và dự án thực hành để nhà tuyển dụng tin vào bước chuyển nghề của bạn.',
    intro:
      'Chuyển sang một lĩnh vực mới không có nghĩa bạn phải bắt đầu từ con số 0. Chìa khóa nằm ở cách bạn làm nổi bật những kỹ năng có thể chuyển giao cùng các dự án tự triển khai chứng minh sự nghiêm túc.',
    cardImage: ASSETS.guideCard3,
    heroImage: ASSETS.guideCard3,
    author: {
      name: 'PHAM TUAN',
      role: 'Data Analyst',
      avatar: ASSETS.phamTuanAvatar,
    },
    publishedAt: '2026-10-10',
    readingMinutes: 6,
    highlightSectionTitle: 'Làm nổi bật kỹ năng chuyển giao và dự án mới',
    highlightParagraphs: [
      'Nếu bạn chuyển từ kinh doanh sang phân tích dữ liệu hoặc từ kiến trúc sang thiết kế sản phẩm số, hãy đặt mục Kỹ năng mới và Dự án thực hành lên vị trí dễ thấy, đồng thời viết lại kinh nghiệm cũ theo lăng kính của ngành mới (vd: nhấn mạnh khâu phân tích số liệu, phỏng vấn khách hàng, tối ưu quy trình).',
    ],
    tipCards: [
      {
        title: 'Nối cầu giữa cũ và mới',
        icon: 'user',
        description:
          'Chỉ ra điểm giao nhau giữa nền tảng cũ và nhu cầu của vị trí mới ngay trong phần Giới thiệu.',
        example:
          'Ví dụ: Xuất phát từ Cử nhân Tâm lý học, vận dụng tư duy phỏng vấn sâu vào vai trò UX Researcher.',
      },
      {
        title: 'Chứng minh bằng sản phẩm thật',
        icon: 'chart',
        description:
          'Hoàn thiện 1–2 dự án cá nhân hoặc chứng chỉ uy tín (như Coursera) để khẳng định cam kết lâu dài.',
        example:
          'Ví dụ: Tự thu thập bộ dữ liệu bán lẻ và dựng dashboard phân khúc khách hàng trên Power BI.',
      },
    ],
    extraSections: [
      {
        heading: 'Biến sự khác biệt thành lợi thế cạnh tranh',
        paragraphs: [
          'Nhiều nhà tuyển dụng đánh giá rất cao ứng viên chuyển ngành vì họ mang lại góc nhìn đa chiều và hiểu sâu nghiệp vụ thực tế. Hãy trình bày hành trình của bạn một cách tự tin và mạch lạc.',
        ],
      },
    ],
    sampleTemplates: ['nghien-cuu', 'phan-tich'],
  },
];

export function getBlogBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((b) => b.slug === slug);
}
