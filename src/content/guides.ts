import { ASSETS } from '@/assets';
import type { GuideArticle } from '@/types/content';

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: 'viet-phan-kinh-nghiem',
    breadcrumbLabel: 'Kinh nghiệm',
    cardTitle: 'Viết phần kinh nghiệm',
    title: 'Cách viết phần kinh nghiệm',
    summary:
      'Chọn đúng trải nghiệm liên quan, dùng động từ hành động và lượng hóa kết quả để nhà tuyển dụng thấy ngay giá trị của bạn.',
    image: ASSETS.guideCard1,
    featured: false,
    readingMinutes: 6,
    relatedTemplates: ['hanh-trinh', 'phan-tich'],
    sections: [
      {
        id: 'chon-kinh-nghiem-phu-hop',
        number: 1,
        title: 'Chọn kinh nghiệm phù hợp',
        paragraphs: [
          'Ưu tiên những trải nghiệm liên quan trực tiếp đến vị trí ứng tuyển. Không cần liệt kê tất cả, hãy chọn các công việc, dự án hoặc hoạt động thể hiện rõ năng lực và giá trị bạn mang lại.',
        ],
        comparison: {
          caption: 'Ví dụ: Nga chọn kinh nghiệm phù hợp khi ứng tuyển Travel Experience Designer.',
          image: ASSETS.guideExamplePhoto,
          badTitle: 'Chưa phù hợp',
          badPoints: ['Hỗ trợ tổ chức sự kiện của khoa', 'Tham gia câu lạc bộ nhiếp ảnh'],
          goodTitle: 'Phù hợp hơn',
          goodPoints: [
            'Thiết kế và phát triển tuyến tham quan tự túc',
            'Nghiên cứu nhu cầu du lịch của nhóm khách trẻ',
          ],
        },
      },
      {
        id: 'mo-ta-ket-qua',
        number: 2,
        title: 'Mô tả kết quả',
        paragraphs: [
          'Thay vì chỉ nêu nhiệm vụ, hãy cho thấy kết quả cụ thể và tác động bạn tạo ra. Dùng số liệu, phạm vi công việc hoặc thay đổi rõ ràng để làm nổi bật giá trị của bạn.',
        ],
        comparison: {
          caption: 'Ví dụ: Cách Nga mô tả kinh nghiệm với kết quả cụ thể.',
          image: ASSETS.guidePostcard,
          isPostcard: true,
          badTitle: 'Chỉ nêu nhiệm vụ',
          badCompany: 'Harbor Atlas · 2022–2025',
          badRole: 'Travel Experience Designer',
          badPoints: ['Thiết kế các tuyến tham quan tự túc tại TP.HCM.'],
          goodTitle: 'Nêu rõ kết quả',
          goodCompany: 'Harbor Atlas · 2022–2025',
          goodRole: 'Travel Experience Designer',
          goodPoints: [
            'Thiết kế 9 tuyến tham quan tự túc tại TP.HCM.',
            'Phối hợp cùng đối tác địa phương để phát triển nội dung, điểm dừng chân và hoạt động trải nghiệm.',
            'Theo dõi phản hồi người dùng và cải thiện lộ trình.',
          ],
        },
      },
      {
        id: 'cong-thuc-hanh-dong',
        number: 3,
        title: 'Áp dụng công thức Hành động – Bối cảnh – Kết quả',
        paragraphs: [
          'Mỗi gạch đầu dòng trong mục kinh nghiệm nên bắt đầu bằng một động từ chủ động mạnh mẽ như Thiết kế, Xây dựng, Tối ưu, Phối hợp, Phân tích thay vì những cụm từ thụ động như "Chịu trách nhiệm về" hay "Hỗ trợ làm". Điều này giúp câu văn gọn hơn và khẳng định rõ vai trò sở hữu công việc của bạn.',
          'Khi bạn không có con số doanh thu trực tiếp, vẫn có rất nhiều cách định lượng thuyết phục: số lượng tuyến tham quan đã hoàn thành, số phòng ban sử dụng báo cáo của bạn, số buổi phỏng vấn người dùng đã thực hiện, thời gian rút ngắn quy trình hay mức độ cải thiện điểm hài lòng khách hàng qua từng quý.',
        ],
        tips: [
          'Giữ mỗi vị trí từ 3 đến 4 gạch đầu dòng súc tích, mỗi dòng tối đa 2 hàng chữ để nhà tuyển dụng dễ quét mắt trong 6 giây đầu tiên.',
          'Đưa thành tựu nổi bật nhất lên gạch đầu dòng đầu tiên của mỗi công ty thay vì xếp theo thứ tự công việc hằng ngày.',
          'Dùng thì quá khứ cho vị trí cũ và hiện tại cho vị trí đang đảm nhiệm, đồng nhất xuyên suốt cả CV.',
        ],
      },
      {
        id: 'sap-xep-kinh-nghiem',
        number: 4,
        title: 'Sắp xếp thời gian và cắt gọn hợp lý',
        paragraphs: [
          'Luôn trình bày kinh nghiệm theo thứ tự thời gian đảo ngược: công việc gần nhất nằm trên cùng. Với những kinh nghiệm từ hơn 5 năm trước hoặc ít liên quan đến vị trí mục tiêu, bạn chỉ cần ghi gọn 1–2 dòng hoặc lược bỏ để nhường không gian cho dự án trọng tâm.',
          'Nếu bạn có khoảng trống nghề nghiệp để học thêm chứng chỉ, làm dự án tự do hoặc nghiên cứu cá nhân, hãy gom thành một mục rõ ràng theo tên dự án thay vì bỏ trống gây băn khoăn cho người đọc.',
        ],
      },
    ],
  },
  {
    slug: 'trinh-bay-du-an',
    breadcrumbLabel: 'Trình bày dự án',
    cardTitle: 'Trình bày dự án',
    title: 'Cách trình bày dự án nổi bật trong CV',
    summary:
      'Biến đồ án, dự án cá nhân và dự án công việc thành bằng chứng năng lực trực quan, dễ thuyết phục nhà tuyển dụng.',
    image: ASSETS.guideCard2,
    featured: false,
    readingMinutes: 6,
    relatedTemplates: ['hanh-trinh', 'ky-thuat'],
    sections: [
      {
        id: 'chon-du-an-tieu-bieu',
        number: 1,
        title: 'Chọn tối đa 2–3 dự án giá trị nhất',
        paragraphs: [
          'Mục Dự án nổi bật không phải là kho lưu trữ mọi sản phẩm bạn từng chạm tới. Hãy chọn 2 đến 3 dự án phản ánh đúng kỹ năng mà bản mô tả công việc (JD) đang tìm kiếm nhất. Với ngành thiết kế, marketing, trải nghiệm hay kỹ thuật sản phẩm, một hình ảnh thu nhỏ sắc nét kèm mô tả ngắn gọn sẽ tạo ấn tượng vượt trội.',
          'Ưu tiên những dự án có đầu ra rõ ràng: sản phẩm đã ra mắt, chiến dịch đã chạy thực tế, nghiên cứu có dữ liệu người dùng hoặc nguyên mẫu đã thử nghiệm.',
        ],
        comparison: {
          caption: 'Ví dụ: Cách Minh Anh tóm tắt dự án trong CV Product Designer.',
          image: ASSETS.auxWireframe2,
          badTitle: 'Chưa phù hợp',
          badPoints: [
            'Làm ứng dụng đặt lịch du lịch cho bài tập cuối kỳ.',
            'Vẽ giao diện trên Figma cùng nhóm 4 người.',
          ],
          goodTitle: 'Phù hợp hơn',
          goodPoints: [
            'City Walk Chợ Lớn — Thiết kế trải nghiệm tìm hiểu ẩm thực, di sản qua 20+ phỏng vấn người dùng.',
            'Đề xuất lộ trình và bản đồ số giúp rút ngắn 35% thời gian tìm điểm dừng chân.',
          ],
        },
      },
      {
        id: 'cau-truc-mo-ta-du-an',
        number: 2,
        title: 'Cấu trúc 3 phần: Bối cảnh – Vai trò – Kết quả',
        paragraphs: [
          'Khi trình bày một dự án nhóm, nhà tuyển dụng rất cần biết chính xác phần việc nào do BẠN trực tiếp thực hiện. Hãy tách rõ 3 thông tin: Tên dự án & thời gian, Vai trò cùng công cụ bạn sử dụng, và Kết quả đạt được.',
          'Nếu có liên kết portfolio, Behance, GitHub hoặc sản phẩm trực tuyến, hãy đặt URL gọn gàng ở đầu CV hoặc ngay cạnh tên dự án để người tuyển dụng có thể mở xem chi tiết khi cần.',
        ],
        tips: [
          'Đặt tên dự án dễ nhớ và gợi hình thay vì "Dự án tốt nghiệp" hay "Dự án cá nhân 1".',
          'Nhấn mạnh công cụ chuyên môn ngay trong ngữ cảnh dự án (Figma, Power BI, SolidWorks, SQL...).',
          'Nếu dự án vẫn đang phát triển, nêu rõ cột mốc gần nhất như bản thử nghiệm hoặc trưng bày tại showroom.',
        ],
      },
      {
        id: 'chon-hinh-minh-hoa',
        number: 3,
        title: 'Sử dụng hình ảnh minh họa tinh tế',
        paragraphs: [
          'Hình ảnh trong CV chỉ nên đóng vai trò bổ trợ, không lấn át chữ viết. Chọn ảnh có bố cục sáng rõ, cắt gọn tỉ lệ hài hòa như bản đồ tuyến đi bộ, ảnh nguyên mẫu ghế gỗ hay biểu đồ tổng quan dashboard.',
          'Tránh nhồi nhét quá nhiều ảnh nhỏ rối mắt hoặc dùng ảnh chụp màn hình mờ nhòe chữ. Một đến hai khung ảnh có khoảng thở rộng rãi sẽ giúp CV vừa giàu cá tính vừa chuyên nghiệp.',
        ],
      },
    ],
  },
  {
    slug: 'cv-cho-nguoi-moi',
    breadcrumbLabel: 'CV cho người mới',
    cardTitle: 'CV cho người mới',
    title: 'Hướng dẫn viết CV cho người mới và sinh viên',
    summary:
      'Chưa có nhiều năm kinh nghiệm vẫn tạo được CV thuyết phục nhờ sắp xếp học vấn, thực tập, đồ án và kỹ năng thông minh.',
    image: ASSETS.guideCard3,
    featured: false,
    readingMinutes: 7,
    relatedTemplates: ['nghien-cuu', 'toi-gian'],
    sections: [
      {
        id: 'dua-hoc-van-len-dau',
        number: 1,
        title: 'Đặt học vấn và thực tập ở vị trí trung tâm',
        paragraphs: [
          'Khi bạn là sinh viên năm cuối hoặc mới tốt nghiệp, mục Học vấn chính là nền tảng đáng tin cậy nhất. Hãy đặt Học vấn ngay dưới phần giới thiệu ngắn, ghi rõ ngành học, trường, niên khóa và bổ sung 1–2 dòng nổi bật như GPA tốt, học bổng, môn học chuyên ngành hoặc đề tài khóa luận liên quan.',
          'Tiếp nối ngay bên dưới là các kỳ thực tập, dự án môn học hoặc hoạt động câu lạc bộ nơi bạn đảm nhận vai trò thực chất như nghiên cứu người dùng, viết nội dung hay điều phối chương trình.',
        ],
        comparison: {
          caption: 'Ví dụ: Cách Thảo Vũ trình bày kỳ thực tập 3 tháng trong CV UX Researcher.',
          image: ASSETS.thaoVuAvatar,
          badTitle: 'Chưa phù hợp',
          badPoints: [
            'Thực tập tại công ty công nghệ Nova Product.',
            'Học hỏi được nhiều kỹ năng làm việc nhóm và giao tiếp.',
          ],
          goodTitle: 'Phù hợp hơn',
          goodPoints: [
            'Thực tập sinh Nghiên cứu người dùng · Nova Product (06/2023 – 08/2023).',
            'Hỗ trợ thực hiện 15 buổi phỏng vấn người dùng, tổng hợp insight và vẽ bản đồ hành trình khách hàng.',
          ],
        },
      },
      {
        id: 'khai-thac-do-an-va-ky-nang',
        number: 2,
        title: 'Chuyển hóa đồ án môn học thành kinh nghiệm thực hành',
        paragraphs: [
          'Đừng xem nhẹ đồ án học phần hay dự án tự làm. Với nhà tuyển dụng tuyển vị trí fresher hoặc intern, cách bạn đặt vấn đề, phân tích dữ liệu, thiết kế quy trình và hoàn thành sản phẩm trong đồ án chính là thước đo rõ ràng nhất về tư duy nghề nghiệp.',
          'Ở mục Kỹ năng, hãy ưu tiên kỹ năng chuyên môn và công cụ cụ thể (Excel, SQL, Figma, viết nội dung, tiếng Anh) thay vì liệt kê hàng loạt kỹ năng mềm chung chung như "chăm chỉ, chịu được áp lực".',
        ],
        tips: [
          'Giữ độ dài CV gọn trong đúng 1 trang A4 — đây là tiêu chuẩn vàng cho sinh viên và người dưới 3 năm kinh nghiệm.',
          'Sử dụng địa chỉ email chuyên nghiệp theo tên thật (vd: thao.vu@example.com) thay vì biệt danh cũ.',
          'Điều chỉnh từ khóa trong mục Kỹ năng và Giới thiệu ngắn sát với mô tả công việc của từng vị trí ứng tuyển.',
        ],
      },
      {
        id: 'giu-giong-van-tu-tin',
        number: 3,
        title: 'Giữ giọng văn chân thành, tự tin và đúng trọng tâm',
        paragraphs: [
          'Sai lầm phổ biến của người mới là cố phóng đại vai trò hoặc sao chép những câu mục tiêu sáo rỗng trên mạng. Thay vào đó, hãy viết một đoạn tóm tắt 2–3 dòng nêu rõ: bạn học ngành gì, bạn đã thực hành mảng nào tốt nhất, và bạn mong muốn đóng góp điều gì cho đội ngũ mới.',
          'Sự mạch lạc, sạch lỗi chính tả và trình bày chỉn chu luôn giúp CV của người mới nổi bật hơn phần lớn hồ sơ gửi tới nhà tuyển dụng.',
        ],
      },
    ],
  },
  {
    slug: 'soat-loi-truoc-khi-gui',
    breadcrumbLabel: 'Soát lỗi CV',
    cardTitle: 'Soát lỗi trước khi gửi',
    title: 'Checklist soát lỗi CV trước khi gửi nhà tuyển dụng',
    summary:
      '5 phút rà soát chính tả, định dạng, liên kết và tên tệp PDF giúp bạn tránh những điểm trừ đáng tiếc.',
    image: ASSETS.guideCard4,
    featured: false,
    readingMinutes: 5,
    relatedTemplates: ['phan-tich', 'toi-gian'],
    sections: [
      {
        id: 'kiem-tra-thong-tin-lien-he',
        number: 1,
        title: 'Kiểm tra chính xác thông tin liên hệ và dấu tiếng Việt',
        paragraphs: [
          'Rất nhiều ứng viên giàu năng lực bị mất cơ hội chỉ vì gõ sai một chữ cái trong email, thiếu một số trong số điện thoại hoặc quên bật quyền truy cập công khai cho liên kết portfolio. Hãy tự bấm mở mọi đường dẫn trong CV và đọc to từng dòng để phát hiện lỗi lặp từ hay thiếu dấu thanh.',
          'Đặc biệt chú ý sự nhất quán của dấu gạch nối năm (2022–2025), dấu chấm cuối câu và cách viết hoa tên riêng công ty, trường học, công cụ.',
        ],
        comparison: {
          caption: 'Ví dụ: Rà soát cách diễn đạt trong CV Data Analyst của Phạm Tuấn.',
          image: ASSETS.phamTuanAvatar,
          badTitle: 'Chưa phù hợp',
          badPoints: [
            'Xây dựng các báo cáo và biểu đồ trên PowerBI cho các phòng ban.',
            'Lọc dữ liệu và làm sạch file excel hàng tuần.',
          ],
          goodTitle: 'Phù hợp hơn',
          goodPoints: [
            'Xây dựng dashboard trên Power BI phục vụ 5 phòng ban, rút ngắn 40% thời gian tổng hợp báo cáo.',
            'Làm sạch, phân tích dữ liệu và đề xuất giải pháp giúp tăng 18% hiệu quả chuyển đổi.',
          ],
        },
      },
      {
        id: 'kiem-tra-bo-cuc-va-xuat-pdf',
        number: 2,
        title: 'Xem trước khổ giấy A4 và kiểm tra tệp PDF xuất ra',
        paragraphs: [
          'Trước khi gửi, luôn xuất CV sang định dạng PDF thay vì gửi file Word dễ nhảy chữ trên máy khác. Mở tệp PDF vừa tải ở mức thu phóng 100% và 50% để đánh giá tổng thể: các lề có đều nhau không, tiêu đề mục có bị tách khỏi nội dung khi sang trang mới không, phông chữ tiếng Việt có hiển thị rõ nét mọi dấu không.',
          'Đặt tên tệp chuẩn theo cấu trúc Họ-Tên-Vị-Trí-CV.pdf (không dấu, dùng dấu gạch ngang, ví dụ: Nga-Ho-CV-Hanh-trinh.pdf) để bộ phận nhân sự dễ tìm kiếm lại hồ sơ của bạn.',
        ],
        tips: [
          'Nhờ một người bạn đọc lướt CV trong 15 giây rồi hỏi họ nhớ nhất 3 điểm gì về bạn.',
          'Đảm bảo dung lượng tệp PDF nhỏ gọn (dưới 3MB) để gửi qua email và cổng tuyển dụng không bị lỗi.',
          'Kiểm tra lại chức danh trên đầu CV đã khớp với vị trí bạn đang nộp hay chưa.',
        ],
      },
    ],
  },
  {
    slug: 'checklist-hoan-thien-cv',
    breadcrumbLabel: 'Checklist CV',
    cardTitle: 'Checklist hoàn thiện CV chuyên nghiệp',
    title: 'Checklist hoàn thiện CV chuyên nghiệp từ A đến Z',
    summary:
      'Danh sách kiểm tra đầy đủ 6 phần cốt lõi của một bản CV hiện đại: Thông tin cá nhân, Kinh nghiệm, Dự án, Kỹ năng, Học vấn và Trình bày.',
    image: ASSETS.guideFeatured1,
    featured: true,
    readingMinutes: 6,
    relatedTemplates: ['hanh-trinh', 'toi-gian'],
    sections: [
      {
        id: 'sau-hang-muc-cot-loi',
        number: 1,
        title: 'Đủ 6 hạng mục cốt lõi, không thừa thông tin nhạy cảm',
        paragraphs: [
          'Một bản CV chuyên nghiệp cần đầy đủ: Thông tin cá nhân (tên, vị trí ứng tuyển, email, số điện thoại, khu vực sống, portfolio), Giới thiệu ngắn, Kinh nghiệm làm việc, Dự án nổi bật, Kỹ năng và Học vấn. Bạn không cần ghi số CCCD, tình trạng hôn nhân hay địa chỉ chi tiết từng số nhà.',
          'Mỗi mục nên phục vụ một câu hỏi duy nhất của nhà tuyển dụng: "Ứng viên này có thể giải quyết công việc của đội ngũ chúng tôi hiệu quả không?"',
        ],
        comparison: {
          caption: 'So sánh cách tối ưu tiêu đề và thông tin mở đầu CV.',
          image: ASSETS.guideFeatured1,
          badTitle: 'Chưa phù hợp',
          badPoints: [
            'Ghi tiêu đề to "CURRICULUM VITAE", liệt kê cả quê quán, tôn giáo, ngày sinh chi tiết.',
            'Không ghi rõ vị trí đang ứng tuyển dưới họ tên.',
          ],
          goodTitle: 'Phù hợp hơn',
          goodPoints: [
            'Lấy chính Họ và Tên làm tiêu đề lớn, ngay bên dưới là chức danh mục tiêu rõ ràng.',
            'Chỉ giữ email, số điện thoại, thành phố sinh sống và liên kết portfolio/LinkedIn.',
          ],
        },
      },
      {
        id: 'can-bang-khoang-trang-va-diem-nhan',
        number: 2,
        title: 'Cân bằng khoảng trắng và phân cấp chữ dễ đọc',
        paragraphs: [
          'Khoảng trắng chiếm khoảng 30–35% diện tích trang giấy sẽ giúp CV thoáng mắt và sang trọng. Đừng cố thu nhỏ cỡ chữ xuống dưới 9pt chỉ để nhồi thêm thông tin; thay vào đó hãy biên tập câu chữ cô đọng hơn.',
          'Dùng tối đa 1 màu nhấn chính (như cam ấm, xanh cổ vịt hoặc tím lilac) kết hợp chữ nội dung màu mực đậm để tạo độ tương phản tốt cả khi xem trên màn hình lẫn khi in đen trắng.',
        ],
        tips: [
          'Kiểm tra tất cả các tiêu đề mục cùng cỡ chữ, cùng kiểu căn lề và khoảng cách trên/dưới đồng đều.',
          'Ưu tiên 1 trang A4 cho người dưới 5 năm kinh nghiệm, tối đa 2 trang cho vị trí quản lý hoặc chuyên gia nhiều dự án.',
          'Lưu riêng từng phiên bản CV theo từng nhóm vị trí trong mục "CV của tôi" trên CareerID để cập nhật nhanh khi cần.',
        ],
      },
    ],
  },
  {
    slug: 'chon-dinh-dang-cv',
    breadcrumbLabel: 'Chọn định dạng CV',
    cardTitle: 'Chọn định dạng CV phù hợp với ngành nghề',
    title: 'Chọn định dạng CV phù hợp với từng ngành nghề',
    summary:
      'Phân tích ưu nhược điểm của mẫu CV 1 cột, 2 cột, tối giản và giàu hình ảnh để bạn chọn đúng mẫu ngay từ đầu.',
    image: ASSETS.guideFeatured2,
    featured: true,
    readingMinutes: 6,
    relatedTemplates: ['sang-tao', 'phan-tich'],
    sections: [
      {
        id: 'hieu-ba-phong-cach-bo-cuc',
        number: 1,
        title: 'Hiểu 3 phong cách bố cục CV phổ biến nhất',
        paragraphs: [
          'Không có một mẫu CV duy nhất phù hợp cho tất cả mọi ngành. Mẫu 1 cột tối giản (như kiểu Hiện đại hoặc Biên tập) có ưu thế đọc tuyến tính rõ ràng, rất thân thiện với hệ thống lọc hồ sơ tự động (ATS) ở các tập đoàn lớn, ngành tài chính, luật, kế toán và kỹ thuật phần mềm.',
          'Trong khi đó, mẫu 2 cột hiện đại (như Hành trình, Tối giản, Phân tích) giúp tận dụng tối đa không gian 1 trang A4: cột chính kể câu chuyện kinh nghiệm, cột phụ tóm gọn kỹ năng, học vấn, chứng chỉ và dự án nổi bật để người đọc nắm toàn cảnh trong tích tắc.',
        ],
        comparison: {
          caption: 'Chọn mẫu đúng với đặc thù ngành nghề ứng tuyển.',
          image: ASSETS.guideFeatured2,
          badTitle: 'Chưa phù hợp',
          badPoints: [
            'Ứng tuyển Data Analyst / Tài chính nhưng dùng mẫu quá nhiều hình trang trí rối mắt.',
            'Ứng tuyển Thiết kế trải nghiệm / Marketing nhưng gửi văn bản thô thiếu điểm nhấn thị giác.',
          ],
          goodTitle: 'Phù hợp hơn',
          goodPoints: [
            'Ngành Dữ liệu, Kinh doanh, Kỹ thuật: chọn mẫu Phân tích hoặc Kỹ thuật gọn gàng, nổi bật số liệu.',
            'Ngành Du lịch, Marketing, Thiết kế: chọn mẫu Hành trình hoặc Sáng tạo có khung ảnh dự án tinh tế.',
          ],
        },
      },
      {
        id: 'tuy-bien-mau-sac-va-kieu-hien-thi',
        number: 2,
        title: 'Tùy biến màu sắc và kiểu hiển thị theo văn hóa doanh nghiệp',
        paragraphs: [
          'Trên CareerID, bạn có thể đổi ngay giữa 3 bảng màu (Xanh mint, Tím lilac, Kem giấy) và 3 kiểu hiển thị (Hành trình, Hiện đại, Biên tập) mà không cần nhập lại nội dung. Điều này cực kỳ tiện lợi khi bạn nộp hồ sơ vào cả startup sáng tạo lẫn doanh nghiệp truyền thống.',
          'Hãy quan sát màu sắc và giọng điệu trên trang tuyển dụng của công ty mục tiêu: môi trường trẻ trung sẽ đón nhận tông mint/cam năng động, còn môi trường học thuật hoặc tư vấn sẽ đánh giá cao phong cách Biên tập trầm ấm hoặc Hiện đại xanh dương.',
        ],
      },
    ],
  },
  {
    slug: 'mo-ta-du-an-thuc-te',
    breadcrumbLabel: 'Mô tả dự án thực tế',
    cardTitle: 'Cách mô tả dự án thực tế trong CV',
    title: 'Cách mô tả dự án thực tế trong CV thật thuyết phục',
    summary:
      'Kỹ thuật biến trải nghiệm thực địa, nghiên cứu và triển khai dự án thành 3 dòng mô tả sắc bén có vai trò và kết quả.',
    image: ASSETS.guideFeatured3,
    featured: true,
    readingMinutes: 6,
    relatedTemplates: ['hanh-trinh', 'ky-thuat'],
    sections: [
      {
        id: 'dat-ten-va-boi-canh-ngan-gon',
        number: 1,
        title: 'Mở đầu bằng bài toán và đối tượng phục vụ',
        paragraphs: [
          'Một dự án thực tế luôn bắt đầu từ một nhu cầu cụ thể của người dùng hoặc doanh nghiệp. Chỉ cần một câu ngắn gọn nêu bối cảnh — ví dụ "Tuyến đi bộ tự túc khám phá di sản và ẩm thực khu Chợ Lớn cho du khách trẻ" — nhà tuyển dụng đã hình dung ngay quy mô và ý nghĩa công việc của bạn.',
          'Sau đó, nêu rõ 2 ý quan trọng nhất: vai trò trực tiếp bạn đảm nhận và kết quả kiểm chứng được sau khi dự án hoàn thành.',
        ],
        comparison: {
          caption: 'Ví dụ: Cách mô tả dự án City Walk Chợ Lớn.',
          image: ASSETS.guideFeatured3,
          badTitle: 'Chưa phù hợp',
          badPoints: [
            'Tham gia dự án du lịch Chợ Lớn cùng team trong năm 2024.',
            'Đi khảo sát địa điểm và viết bài giới thiệu.',
          ],
          goodTitle: 'Phù hợp hơn',
          goodPoints: [
            'Vai trò: Nghiên cứu điểm đến, thiết kế lộ trình, viết tài liệu hướng dẫn và làm việc với 12 đối tác địa phương.',
            'Kết quả: Hoàn thiện tuyến City Walk Chợ Lớn được đưa vào danh mục sản phẩm chính thức của Harbor Atlas.',
          ],
        },
      },
      {
        id: 'lien-ket-du-an-voi-ky-nang-cv',
        number: 2,
        title: 'Kết nối chặt chẽ giữa mục Dự án và mục Kỹ năng',
        paragraphs: [
          'Nếu bạn ghi trong mục Kỹ năng rằng mình giỏi "Nghiên cứu người dùng" hay "Dựng hình 3D SolidWorks", hãy đảm bảo ít nhất một dự án thực tế trong CV chứng minh bạn đã ứng dụng kỹ năng đó ra sao. Sự nhất quán này tạo độ tin cậy rất cao và cũng là gợi ý tuyệt vời để người phỏng vấn đặt câu hỏi đúng sở trường của bạn.',
          'Đừng quên chuẩn bị thêm 2–3 hình ảnh hậu trường hoặc sản phẩm hoàn thiện trong portfolio để sẵn sàng chia sẻ sâu hơn khi bước vào vòng phỏng vấn.',
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDE_ARTICLES.find((g) => g.slug === slug);
}
